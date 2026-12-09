import { useMemo } from 'react';
import { ArrowRight, Flame, Lock, RefreshCw, Sparkles, Zap } from 'lucide-react';
import { computeExactDieOdds, evaluateActionSynergy } from '../game/analytics';
import { CHARACTERS, CONTINGENCIES } from '../game/data';
import {
  canHeatOverride,
  canPlayActionNormally,
  canReroll,
  canScanContingency,
  canUseActiveSkill,
  isActionBannedByShattered,
  isActionLockedByHeat,
} from '../game/engine';
import { buildRoundRoleplayCaption } from '../game/narrative';
import { ActionType, MatchState } from '../game/types';
import { WatercolorCrystal } from './FighterSprite';
import { RiggedDieStrip } from './RiggedDieStrip';

interface ActionDeckProps {
  match: MatchState;
  disabled: boolean;
  isRollingAnim: boolean;
  isCinematicBusy?: boolean;
  hoveredAction: ActionType | null;
  armedOverride: ActionType | null;
  onHoverAction: (action: ActionType | null) => void;
  onArmOverride: (action: ActionType | null) => void;
  onSelectAction: (action: ActionType, isHeatOverride: boolean) => void;
  onScanEnemy: () => void;
  onToggleUniqueSkill: () => void;
  onPlayerReroll: () => void;
  onPlayerPassReroll: () => void;
  onChooseStarEffect: (choice: 'STEAL_CHIP' | 'INFLICT_EXPOSED') => void;
  onAdvanceAfterResolve: () => void;
}

const ACTIONS: ActionType[] = ['ATTACK', 'GUARD', 'TRICK'];

const SEAL_META: Record<
  ActionType,
  {
    label: string;
    keyHint: string;
    beatsShort: string;
    beatsEmoji: string;
    fillFrom: string;
    fillTo: string;
    ringStroke: string;
    inkText: string;
    hoverRing: string;
  }
> = {
  ATTACK: {
    label: 'ATTACK',
    keyHint: '1',
    beatsShort: 'vs Trick',
    beatsEmoji: '› ✦',
    fillFrom: '#F5B5A4',
    fillTo: '#D96B56',
    ringStroke: '#8F3224',
    inkText: '#7D281C',
    hoverRing: 'rgba(212, 91, 71, 0.36)',
  },
  GUARD: {
    label: 'GUARD',
    keyHint: '2',
    beatsShort: 'vs Attack',
    beatsEmoji: '› ⚔',
    fillFrom: '#B7DCF0',
    fillTo: '#5796C4',
    ringStroke: '#25567A',
    inkText: '#1E4C6E',
    hoverRing: 'rgba(74, 137, 184, 0.36)',
  },
  TRICK: {
    label: 'TRICK',
    keyHint: '3',
    beatsShort: 'vs Guard',
    beatsEmoji: '› 🛡',
    fillFrom: '#D8BFF2',
    fillTo: '#8D5CC0',
    ringStroke: '#4F2B78',
    inkText: '#4A2673',
    hoverRing: 'rgba(131, 82, 178, 0.36)',
  },
};

/** Hand-drawn ink emblems inside each circular watercolor wax-seal medallion */
function MedallionInkEmblem({
  action,
  locked,
  armed,
}: {
  action: ActionType;
  locked: boolean;
  armed: boolean;
}) {
  if (locked) {
    return (
      <g>
        <Lock className="w-6 h-6" />
      </g>
    );
  }
  const stroke = armed ? '#2C211B' : '#2C211B';
  const accent = armed ? '#FFF8E2' : '#FAF5E9';

  if (action === 'ATTACK') {
    // Hand-inked sunburst + crossed strike blade
    return (
      <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true">
        <polygon
          points="24,6 28,17 40,14 31,24 40,34 28,31 24,42 20,31 8,34 17,24 8,14 20,17"
          fill={accent}
          fillOpacity="0.88"
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <line x1="15" y1="33" x2="33" y2="15" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3.4" fill="#D45B47" stroke={stroke} strokeWidth="1.6" />
      </svg>
    );
  }

  if (action === 'GUARD') {
    // Hand-inked faceted hexagonal ward shield
    return (
      <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true">
        <path
          d="M24 7 L38 13 V25 C38 33.5 31.5 39.2 24 42 C16.5 39.2 10 33.5 10 25 V13 Z"
          fill={accent}
          fillOpacity="0.9"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon
          points="24,13 32,17.5 32,26.5 24,33 16,26.5 16,17.5"
          fill="#6FAFD6"
          fillOpacity="0.45"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <line x1="24" y1="13" x2="24" y2="33" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.6" />
      </svg>
    );
  }

  // TRICK: Hand-inked arcane swirl star & crystal siphon
  return (
    <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true">
      <path
        d="M24 9 C32 9 38 15 38 23 C38 31 32 37 24 37 C17.5 37 12.5 32 12.5 25.5 C12.5 20 16.5 16 22 16 C26.5 16 29.5 19 29.5 23 C29.5 26 27 28 24.5 28"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <polygon
        points="24,14 27.5,20.5 34,24 27.5,27.5 24,34 20.5,27.5 14,24 20.5,20.5"
        fill={accent}
        fillOpacity="0.92"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="35" cy="13" r="2.2" fill={accent} stroke={stroke} strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Signature Curved Hand-Crafted Parchment Command Deck:
 * Inspired directly by the hand-painted storybook reference — warm cold-pressed cream parchment
 * with an arched organic horizon, pointed sepia scroll turn-ribbon, visual consequence cue strip,
 * and 3 circular hand-inked watercolor wax-seal medallions for ATTACK, GUARD, and TRICK.
 */
export function ActionDeck({
  match,
  disabled,
  isRollingAnim,
  isCinematicBusy = false,
  hoveredAction,
  armedOverride,
  onHoverAction,
  onArmOverride,
  onSelectAction,
  onScanEnemy,
  onToggleUniqueSkill,
  onPlayerReroll,
  onPlayerPassReroll,
  onChooseStarEffect,
  onAdvanceAfterResolve,
}: ActionDeckProps) {
  const { player, enemy, phase } = match;
  const spec = CHARACTERS[player.characterId];
  const eSpec = CHARACTERS[enemy.characterId];
  const playerCont = CONTINGENCIES[player.contingency];
  const canScan = !disabled && canScanContingency(player, enemy);
  const canSkill = !disabled && canUseActiveSkill(player);

  const odds = useMemo(
    () => computeExactDieOdds(player, enemy, match.playerSkillArmed),
    [player, enemy, match.playerSkillArmed]
  );

  const synergies = useMemo(
    () => ({
      ATTACK: evaluateActionSynergy(match, 'ATTACK'),
      GUARD: evaluateActionSynergy(match, 'GUARD'),
      TRICK: evaluateActionSynergy(match, 'TRICK'),
    }),
    [match]
  );

  const inspectedAction = hoveredAction ?? armedOverride;
  const inspectedSynergy = inspectedAction ? synergies[inspectedAction] : null;

  const pVal = match.playerRoll?.numericValue ?? 0;
  const eVal = match.enemyRoll?.numericValue ?? 0;
  const delta = pVal - eVal;

  const isPlayerRerollTurn =
    phase === 'PHASE_2_DICE' &&
    !isRollingAnim &&
    !match.pendingStarChoiceForPlayer &&
    match.rerollState.currentDecider === 'player';

  const playerCanActuallyReroll = canReroll(
    player,
    match.rerollState.playerRerollsThisRound
  );

  const handleCardPress = (action: ActionType) => {
    if (disabled) return;
    if (isActionBannedByShattered(player, action)) return;

    if (canPlayActionNormally(player, action)) {
      onArmOverride(null);
      onSelectAction(action, false);
      return;
    }

    if (canHeatOverride(player, action)) {
      if (armedOverride === action) {
        onArmOverride(null);
        onSelectAction(action, true);
      } else {
        onArmOverride(action);
      }
    }
  };

  // Top pointed scroll ribbon label
  const ribbonText =
    phase === 'PHASE_1_SELECT'
      ? `GILIRAN ${spec.name.toUpperCase()} · RONDE ${match.round}`
      : phase === 'PHASE_2_DICE'
      ? isRollingAnim
        ? 'DADU BERGULING...'
        : match.pendingStarChoiceForPlayer
        ? 'SISI BINTANG [★] AKTIF'
        : isPlayerRerollTurn
        ? 'KEPUTUSAN REROLL'
        : `GILIRAN ${eSpec.name.toUpperCase()}`
      : phase === 'PHASE_3_BLIND_CALL'
      ? 'TARUHAN BUTA · BLIND CALL'
      : match.lastResolution?.outcomeTitle.toUpperCase() ?? `RONDE ${match.round}`;

  // Visual consequence icon equation when hovering an action (zero prose walls!)
  const enemyMirrorExposed =
    enemy.contingencyRevealed && !enemy.contingencyUsed && enemy.contingency === 'mirror_trap';

  return (
    <div className="relative w-full pointer-events-auto">
      {/* Curved Warm Cold-Pressed Parchment Tray Horizon */}
      <div
        className="relative w-full pt-4 pb-2.5 sm:pb-3.5 px-3 sm:px-5 border-t-[2px] border-[#4A3A31]/60 shadow-[0_-10px_28px_rgba(44,33,27,0.16)]"
        style={{
          background:
            'radial-gradient(ellipse 110% 100% at 50% 0%, #FCF8EE 0%, #F3E8D4 68%, #E9DAC0 100%)',
          borderTopLeftRadius: '50% 20px',
          borderTopRightRadius: '50% 20px',
        }}
      >
        {/* Subtle Inner Sepia Ink Hairline */}
        <div
          className="pointer-events-none absolute inset-x-3 top-[5px] h-px bg-[#4A3A31]/16"
          aria-hidden="true"
        />

        {/* Hand-Inked Double-Pointed Scroll Ribbon Perched on the Arch Crest */}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center">
          <div className="relative flex items-center">
            {/* Left pointed ribbon notch */}
            <svg width="14" height="26" viewBox="0 0 14 26" className="-mr-px" aria-hidden="true">
              <polygon
                points="14,1 2,1 8,13 2,25 14,25"
                fill="#EDE0C6"
                stroke="#4A3A31"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div className="ink-scroll-ribbon px-3.5 sm:px-5 h-[26px] flex items-center justify-center">
              <span className="font-display font-bold text-[10px] sm:text-[11px] tracking-[0.14em] text-[#2C211B] whitespace-nowrap">
                {ribbonText}
              </span>
            </div>
            {/* Right pointed ribbon notch */}
            <svg width="14" height="26" viewBox="0 0 14 26" className="-ml-px" aria-hidden="true">
              <polygon
                points="0,1 12,1 6,13 12,25 0,25"
                fill="#EDE0C6"
                stroke="#4A3A31"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* BAND A: VISUAL CONSEQUENCE & ACTIVE DECISION STRIP */}
          <div className="mb-2 min-h-[28px] flex items-center justify-center">
            {/* PHASE 1: Pure Visual Equation on Hover / Quiet Crystal & Odds Bar on Idle */}
            {phase === 'PHASE_1_SELECT' && (
              <div className="w-full flex flex-wrap items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-[#FAF5E9]/75 border border-[#4A3A31]/22 text-xs">
                {inspectedAction && inspectedSynergy ? (
                  <div className="w-full flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-mono-num font-bold text-[11px] sm:text-xs text-[#2C211B] flex-wrap">
                      {inspectedAction === 'ATTACK' && (
                        <>
                          <span className="text-[#B53D2E]">⚔ ATTACK</span>
                          <span className="text-[#856F60]">›</span>
                          <span className="text-[#663596]">✦ TRICK</span>
                          <span className="text-[#856F60]">→</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#FBE4DF] border border-[#B53D2E]/45 text-[#9C2F22]">
                            {inspectedSynergy.level === 'lethal' ? 'K.O.!' : '-2 ♥'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#FBF0D6] border border-[#C9902E]/45 text-[#8A560F]">
                            +OD
                          </span>
                          {enemyMirrorExposed && (
                            <span className="px-1.5 py-0.5 rounded bg-[#FBE4DF] border border-[#B53D2E] text-[#9C2F22]">
                              ⚠ MIRROR
                            </span>
                          )}
                        </>
                      )}
                      {inspectedAction === 'GUARD' && (
                        <>
                          <span className="text-[#235D87]">🛡 GUARD</span>
                          <span className="text-[#856F60]">›</span>
                          <span className="text-[#B53D2E]">⚔ ATTACK</span>
                          <span className="text-[#856F60]">→</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E1F0FA] border border-[#4A89B8]/45 text-[#1E4F75]">
                            0 ♥
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E4F5EC] border border-[#3F916C]/45 text-[#226B4A]">
                            +2 ◆
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E1F0FA] border border-[#4A89B8]/45 text-[#1E4F75]">
                            +1 🎲
                          </span>
                        </>
                      )}
                      {inspectedAction === 'TRICK' && (
                        <>
                          <span className="text-[#663596]">✦ TRICK</span>
                          <span className="text-[#856F60]">›</span>
                          <span className="text-[#235D87]">🛡 GUARD</span>
                          <span className="text-[#856F60]">→</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#EFE3FA] border border-[#8352B2]/45 text-[#582B85]">
                            🛡💥 SHATTER
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#E4F5EC] border border-[#3F916C]/45 text-[#226B4A]">
                            CURI 2◆
                          </span>
                        </>
                      )}
                    </div>
                    <span className="hidden sm:inline font-mono-num text-[11px] font-bold text-[#226B4A] shrink-0">
                      {odds.winPct}% 🎲
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Left: Exact Die Odds + Player Rigged Die */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-bold text-[#226B4A]">
                        <span>{odds.winPct}%</span>
                        <span className="text-[#5A463B] font-normal">Menang</span>
                      </span>
                      <span className="text-[#4A3A31]/25">·</span>
                      <RiggedDieStrip
                        characterId={player.characterId}
                        activeFace={match.playerRoll?.chosenFace ?? null}
                        compact
                      />
                      <span
                        className="hidden md:inline text-[11px] text-[#5A463B] whitespace-nowrap"
                        title={playerCont.effectSummary}
                      >
                        ·{' '}
                        <strong
                          className={
                            player.contingencyUsed
                              ? 'line-through text-[#9A8B7E]'
                              : 'text-[#8A560F] font-bold'
                          }
                        >
                          {playerCont.name}
                        </strong>
                      </span>
                    </div>

                    {/* Right: On-Demand Scan & Hero Skill Controls */}
                    <div className="flex items-center gap-1.5">
                      {!enemy.contingencyUsed && !enemy.contingencyRevealed && (
                        <button
                          type="button"
                          onClick={onScanEnemy}
                          disabled={!canScan}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            canScan
                              ? 'bg-[#EFE3FA] border-[#4A2F63] text-[#4A2F63] hover:bg-[#8352B2] hover:text-[#FAF5E9]'
                              : 'bg-[#EDE3D2] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                          }`}
                          title="Scan Jebakan musuh seharga 1 Kristal [S]"
                        >
                          <span>Scan 1</span>
                          <WatercolorCrystal color={canScan ? '#8352B2' : '#A6988A'} size={9} />
                        </button>
                      )}

                      {spec.skillType === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={onToggleUniqueSkill}
                          disabled={!canSkill}
                          aria-pressed={match.playerSkillArmed}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            match.playerSkillArmed
                              ? 'bg-[#C9902E] border-[#3B2D26] text-[#FAF5E9] shadow-sm'
                              : canSkill
                              ? 'bg-[#FBF0D6] border-[#8A560F]/60 text-[#7A4B0C] hover:bg-[#F5E0B0]'
                              : 'bg-[#EDE3D2] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                          }`}
                          title={`${spec.skillSummary} [Q]`}
                        >
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          {player.uniqueSkillUsed
                            ? `${spec.skillName} Habis`
                            : match.playerSkillArmed
                            ? `${spec.skillName} Siap`
                            : spec.skillName}
                        </button>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-[#8A560F] whitespace-nowrap"
                          title={spec.skillSummary}
                        >
                          <Zap className="w-3 h-3 text-[#C9902E]" aria-hidden="true" />
                          {spec.skillName}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* PHASE 2: Vex [★] Instant Effect Choice */}
            {phase === 'PHASE_2_DICE' && !isRollingAnim && match.pendingStarChoiceForPlayer && (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#FAF5E9] border border-[#3B2D26]/55">
                <div className="text-xs font-bold text-[#7A4B0C] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#C9902E]" aria-hidden="true" />
                  Pilih efek [★]:
                </div>
                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChooseStarEffect('STEAL_CHIP')}
                    disabled={enemy.chips <= 0}
                    className={`px-3 py-1 rounded-md border text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                      enemy.chips > 0
                        ? 'bg-[#3F916C] border-[#2C211B] text-[#FAF5E9] hover:bg-[#337A5A]'
                        : 'bg-[#E5D9C3] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                    }`}
                  >
                    [1] Curi 1◆
                  </button>
                  <button
                    type="button"
                    onClick={() => onChooseStarEffect('INFLICT_EXPOSED')}
                    className="px-3 py-1 rounded-md border border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] text-[11px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    [2] Exposed
                  </button>
                </div>
              </div>
            )}

            {/* PHASE 2: Loser-First Reroll Decision Tray */}
            {isPlayerRerollTurn && (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#FAF5E9] border border-[#3B2D26]/55">
                <div className="text-xs font-bold text-[#2C211B]">
                  {delta < 0
                    ? 'Dadumu lebih rendah — Reroll (1◆)?'
                    : delta === 0
                    ? 'Angka seri — Reroll (1◆)?'
                    : 'Tahan keunggulan atau Reroll?'}
                </div>
                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onPlayerReroll}
                    disabled={!playerCanActuallyReroll}
                    className={`inline-flex items-center justify-center gap-1 px-3 py-1 rounded-md border text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      playerCanActuallyReroll
                        ? 'bg-[#3F916C] border-[#2C211B] text-[#FAF5E9] hover:bg-[#337A5A]'
                        : 'bg-[#E5D9C3] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    [R] Reroll 1◆
                  </button>
                  <button
                    type="button"
                    onClick={onPlayerPassReroll}
                    className="px-3 py-1 rounded-md border border-[#2C211B] bg-[#C9902E] hover:bg-[#B37D22] text-[#FAF5E9] text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    [Space] TAHAN
                  </button>
                </div>
              </div>
            )}

            {/* PHASE 2: Rolling or AI Thinking */}
            {phase === 'PHASE_2_DICE' &&
              (isRollingAnim ||
                (!match.pendingStarChoiceForPlayer &&
                  match.rerollState.currentDecider !== 'player')) && (
                <div className="w-full flex items-center justify-between gap-2 px-3 py-1 rounded-lg bg-[#FAF5E9]/80 border border-[#4A3A31]/25 text-xs font-bold text-[#5A463B]">
                  <span>
                    {isRollingAnim
                      ? 'Dadu berguling di lantai gua...'
                      : `${eSpec.name} menimbang reroll...`}
                  </span>
                  <span className="font-mono-num text-[10px]">🎲</span>
                </div>
              )}

            {/* PHASE 3: Blind Call status */}
            {phase === 'PHASE_3_BLIND_CALL' && (
              <div className="w-full flex items-center justify-between px-3 py-1 rounded-lg bg-[#FBF0D6] border border-[#8A560F]/50 text-xs font-bold text-[#7A4B0C]">
                <span>Taruhan Buta Overdrive vs Immune</span>
                <span className="font-mono-num text-[10px]">O / I / Space</span>
              </div>
            )}

            {/* PHASE 4: Resolution Chronicle + Next Round CTA */}
            {phase === 'PHASE_4_RESOLVE' && match.lastResolution && (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#FAF5E9] border border-[#3B2D26]/55">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-extrabold text-sm text-[#2C211B] leading-tight">
                      {match.lastResolution.outcomeTitle}
                    </span>
                    {match.lastResolution.events.slice(0, 2).map((ev, i) => (
                      <span key={i} className="text-[11px] font-bold text-[#226B4A]">
                        · {ev}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#5A463B] leading-snug line-clamp-1 mt-0.5">
                    {buildRoundRoleplayCaption(match, match.lastResolution)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isCinematicBusy}
                  onClick={onAdvanceAfterResolve}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border-[1.5px] font-display font-bold text-xs tracking-wide whitespace-nowrap shrink-0 transition-all ${
                    isCinematicBusy
                      ? 'bg-[#E5D9C3] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                      : 'bg-[#D45B47] hover:bg-[#BE4A37] border-[#2C211B] text-[#FAF5E9] cursor-pointer seal-shadow'
                  }`}
                >
                  RONDE BERIKUTNYA
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* BAND B: THE 3 UNIQUE CIRCULAR HAND-INKED WATERCOLOR WAX-SEAL MEDALLIONS */}
          <div
            className="flex items-start justify-around gap-3 sm:gap-8 pt-0.5 pb-0.5"
            role="group"
            aria-label="Tiga Tombol Aksi Utama"
          >
            {ACTIONS.map((action) => {
              const seal = SEAL_META[action];
              const synergy = synergies[action];
              const shatteredBan = isActionBannedByShattered(player, action);
              const heatLocked = isActionLockedByHeat(player, action);
              const heatWarn = player.heat.lastAction === action && player.heat.streak === 1;
              const overrideAvailable = canHeatOverride(player, action);
              const isArmed = armedOverride === action;
              const isSelected = match.selectedPlayerAction === action;
              const isUnavailable =
                disabled || shatteredBan || (heatLocked && !overrideAvailable);
              const isLethalReady = !isUnavailable && synergy.level === 'lethal';

              return (
                <button
                  key={action}
                  type="button"
                  disabled={isUnavailable}
                  onClick={() => handleCardPress(action)}
                  onMouseEnter={() => onHoverAction(action)}
                  onMouseLeave={() => onHoverAction(null)}
                  onFocus={() => onHoverAction(action)}
                  onBlur={() => onHoverAction(null)}
                  aria-label={
                    shatteredBan
                      ? `${seal.label} terkunci karena Shattered`
                      : heatLocked && overrideAvailable
                      ? isArmed
                        ? `Konfirmasi Heat Override ${seal.label} 2 Chip`
                        : `Heat Override ${seal.label} 2 Chip`
                      : heatLocked
                      ? `${seal.label} terkunci Overheat`
                      : `${seal.label} (${seal.beatsShort})`
                  }
                  className={`group relative flex flex-col items-center gap-1 min-w-[82px] sm:min-w-[96px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9902E] rounded-2xl py-0.5 transition-transform duration-150 ${
                    isUnavailable
                      ? 'opacity-55 cursor-not-allowed'
                      : 'cursor-pointer hover:-translate-y-1 active:translate-y-0'
                  }`}
                >
                  {/* Circular Hand-Painted Watercolor Wax Seal */}
                  <div
                    className={`relative w-[64px] h-[64px] sm:w-[74px] sm:h-[74px] rounded-full border-[2.2px] flex items-center justify-center transition-all duration-150 ${
                      shatteredBan || (heatLocked && !overrideAvailable)
                        ? 'bg-[#D7CBB8] border-[#6E5F53] text-[#6E5F53]'
                        : isArmed
                        ? 'border-[#2C211B] scale-105 ring-[3px] ring-[#D45B47]'
                        : isSelected
                        ? 'border-[#2C211B] scale-105 ring-[3px] ring-[#C9902E]'
                        : 'border-[#3B2D26] seal-shadow group-hover:scale-105'
                    }`}
                    style={
                      shatteredBan || (heatLocked && !overrideAvailable)
                        ? undefined
                        : isArmed
                        ? {
                            background: 'radial-gradient(circle at 35% 30%, #FCE6A6 0%, #D99B2E 100%)',
                          }
                        : {
                            background: `radial-gradient(circle at 32% 28%, ${seal.fillFrom} 0%, ${seal.fillTo} 100%)`,
                            boxShadow: isLethalReady
                              ? `0 0 0 3px #C9902E, 0 6px 14px rgba(58,41,30,0.24)`
                              : undefined,
                          }
                    }
                  >
                    {/* Hand-drawn inner dotted ink ring */}
                    <div
                      className="pointer-events-none absolute inset-[4px] rounded-full border border-dashed border-[#2C211B]/35"
                      aria-hidden="true"
                    />

                    {/* Heat 1/2 Visual Cue: Scorching Flame Halo */}
                    {heatWarn && !heatLocked && (
                      <div
                        className="pointer-events-none absolute -top-2 -right-1.5 w-6 h-6 rounded-full bg-[#FBE4DF] border-[1.5px] border-[#3B2D26] flex items-center justify-center shadow-sm animate-hp-preview-pulse"
                        title="Heat 1/2 — Pakai lagi akan mengunci"
                      >
                        <Flame className="w-3.5 h-3.5 text-[#D45B47] fill-[#F4A261]" aria-hidden="true" />
                      </div>
                    )}

                    {/* Heat Locked Visual Cue: Crossed Ink Seal / 2◆ Override Socket */}
                    {heatLocked && (
                      <div className="pointer-events-none absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-[#FAF5E9] border-[1.5px] border-[#3B2D26] flex items-center gap-0.5 text-[9px] font-mono-num font-bold text-[#9C2F22] shadow-sm">
                        {overrideAvailable ? (
                          <>
                            <span>2</span>
                            <WatercolorCrystal color="#3F916C" size={8} />
                          </>
                        ) : (
                          <Lock className="w-3 h-3" aria-hidden="true" />
                        )}
                      </div>
                    )}

                    {/* Lethal K.O. Visual Star Crest */}
                    {isLethalReady && !heatLocked && !heatWarn && (
                      <div className="pointer-events-none absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-[#D45B47] border-[1.5px] border-[#2C211B] text-[9px] font-display font-extrabold text-[#FAF5E9] shadow-sm animate-hp-preview-pulse">
                        K.O.
                      </div>
                    )}

                    {/* Top-Left Numbered Ink Stamp (1, 2, 3 — matching reference video!) */}
                    <span className="pointer-events-none absolute -top-1 -left-1 w-5 h-5 rounded-full bg-[#FAF5E9] border-[1.5px] border-[#3B2D26] font-mono-num text-[10px] font-bold text-[#2C211B] flex items-center justify-center shadow-sm">
                      {seal.keyHint}
                    </span>

                    {/* Center Custom Hand-Inked Emblem */}
                    {shatteredBan || (heatLocked && !overrideAvailable) ? (
                      <Lock className="w-6 h-6 text-[#5A463B]" aria-hidden="true" />
                    ) : (
                      <MedallionInkEmblem action={action} locked={false} armed={isArmed} />
                    )}
                  </div>

                  {/* Hand-Lettered Storybook Action Title + Compact Visual Beats Signifier */}
                  <div className="flex flex-col items-center leading-none">
                    <span
                      className="font-display font-extrabold text-xs sm:text-sm tracking-[0.06em]"
                      style={{
                        color:
                          shatteredBan || (heatLocked && !overrideAvailable)
                            ? '#7D6E62'
                            : isArmed
                            ? '#9C2F22'
                            : seal.inkText,
                      }}
                    >
                      {seal.label}
                    </span>
                    <span className="mt-0.5 text-[10px] sm:text-[11px] font-bold text-[#6E5B4E] whitespace-nowrap">
                      {shatteredBan
                        ? 'Shattered'
                        : heatLocked && overrideAvailable
                        ? isArmed
                          ? 'Tap · 2◆'
                          : 'Override 2◆'
                        : heatLocked
                        ? 'Terkunci'
                        : seal.beatsShort}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
