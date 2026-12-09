import { useMemo, useState } from 'react';
import { ArrowLeft, Flame, Sparkles, Swords } from 'lucide-react';
import { computeExactDieOdds } from '../game/analytics';
import {
  FIGHTER_ACCENT_META,
  FIGHTER_PORTRAIT_IMAGES,
  RASTER_ASSETS,
} from '../game/assets';
import { useTransparentCutout } from '../game/cutout';
import { CHARACTERS, CHARACTER_LIST, CONTINGENCIES, CONTINGENCY_LIST } from '../game/data';
import { createInitialMatchState } from '../game/engine';
import { CHARACTER_STAKES } from '../game/narrative';
import { CharacterId, ContingencyId, Difficulty } from '../game/types';
import { WatercolorCrystal } from './FighterSprite';
import { RiggedDieStrip } from './RiggedDieStrip';

interface SetupScreenProps {
  playerChar: CharacterId;
  enemyChar: CharacterId;
  playerContingency: ContingencyId;
  difficulty: Difficulty;
  onChangePlayerChar: (id: CharacterId) => void;
  onChangeEnemyChar: (id: CharacterId) => void;
  onChangeContingency: (id: ContingencyId) => void;
  onChangeDifficulty: (d: Difficulty) => void;
  onBack: () => void;
  onStartDuel: () => void;
}

function CutoutHeroMini({
  id,
  flipped = false,
  className,
}: {
  id: CharacterId;
  flipped?: boolean;
  className: string;
}) {
  const { cutoutSrc, ready } = useTransparentCutout(FIGHTER_PORTRAIT_IMAGES[id]);
  return (
    <img
      src={cutoutSrc}
      alt={`Petarung ${CHARACTERS[id].name}`}
      referrerPolicy="no-referrer"
      className={`${className} object-contain object-bottom transition-transform duration-300 ${
        !ready ? 'mix-blend-multiply' : ''
      } ${flipped ? '-scale-x-100' : ''}`}
    />
  );
}

export function SetupScreen({
  playerChar,
  enemyChar,
  playerContingency,
  difficulty,
  onChangePlayerChar,
  onChangeEnemyChar,
  onChangeContingency,
  onChangeDifficulty,
  onBack,
  onStartDuel,
}: SetupScreenProps) {
  const [paperErr, setPaperErr] = useState(false);

  const matchupOdds = useMemo(() => {
    const previewState = createInitialMatchState({
      playerChar,
      enemyChar,
      playerContingency,
      enemyContingency: 'mirror_trap',
      difficulty,
    });
    return computeExactDieOdds(previewState.player, previewState.enemy, false);
  }, [playerChar, enemyChar, playerContingency, difficulty]);

  const activeHero = CHARACTERS[playerChar];
  const activeStake = CHARACTER_STAKES[playerChar];
  const activeTrap = CONTINGENCIES[playerContingency];
  const enemyHero = CHARACTERS[enemyChar];

  return (
    <div className="relative z-20 flex flex-col h-full w-full overflow-y-auto pointer-events-auto bg-[#F4ECDC]">
      {/* Authentic Cold-Pressed Handmade Watercolor Paper Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {!paperErr && (
          <img
            src={RASTER_ASSETS.parchmentPaper}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setPaperErr(true)}
            className="w-full h-full object-cover opacity-92"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 85% at 50% 45%, rgba(252,248,238,0.22) 0%, rgba(226,210,183,0.45) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto flex flex-col gap-3.5 p-4 sm:p-6 my-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-[1.5px] border-[#3B2D26] bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] text-xs font-bold cursor-pointer whitespace-nowrap seal-shadow transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D45B47]" aria-hidden="true" />
            Kembali
          </button>

          <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C211B] tracking-[0.04em] text-center">
            Persiapan Duel
          </h1>

          {/* Difficulty Toggle */}
          <div
            className="flex items-center p-0.5 bg-[#EFE3CC] border-[1.5px] border-[#3B2D26]/65 rounded-full"
            role="group"
            aria-label="Tingkat Kesulitan AI"
          >
            {(['standard', 'brutal'] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                type="button"
                aria-pressed={difficulty === diff}
                onClick={() => onChangeDifficulty(diff)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  difficulty === diff
                    ? diff === 'brutal'
                      ? 'bg-[#D45B47] text-[#FAF5E9]'
                      : 'bg-[#3B2D26] text-[#FAF5E9]'
                    : 'text-[#5A463B] hover:text-[#2C211B]'
                }`}
              >
                {diff === 'standard' ? 'Standard' : 'Brutal'}
              </button>
            ))}
          </div>
        </div>

        {/* 1. HERO FULL-BODY CUTOUT CARDS */}
        <section aria-label="Pilih Petarung Kamu" className="space-y-2">
          <div className="font-display italic font-bold text-xs tracking-wide text-[#6E523F]">
            1 · Pilih Petarungmu
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            {CHARACTER_LIST.map((c) => {
              const selected = playerChar === c.id;
              const accent = FIGHTER_ACCENT_META[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChangePlayerChar(c.id)}
                  aria-pressed={selected}
                  className={`group relative text-left rounded-2xl border-[1.75px] transition-all cursor-pointer p-2.5 sm:p-3 ${
                    selected
                      ? 'border-[#2C211B] bg-[#FCF8EE] -translate-y-0.5 ring-2 ring-[#C9902E]/65 seal-shadow'
                      : 'border-[#4A3A31]/35 bg-[#FAF5E9]/78 hover:border-[#4A3A31]/75 opacity-88 hover:opacity-100'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
                    {/* Watercolor Wash Circle + Full-Body Transparent Cutout */}
                    <div
                      className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-end justify-center shrink-0 border border-[#3B2D26]/25 overflow-visible"
                      style={{ backgroundColor: accent.washBg }}
                    >
                      <CutoutHeroMini
                        id={c.id}
                        className="w-[106%] h-[106%] -mb-1 group-hover:scale-105"
                      />
                    </div>

                    {/* Concise Vital Metadata */}
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <div className="font-display font-extrabold text-base sm:text-lg text-[#2C211B] leading-tight">
                        {c.name}
                      </div>
                      <div
                        className="text-[11px] font-bold mt-0.5 truncate"
                        style={{ color: accent.primary }}
                      >
                        {accent.shortRole}
                      </div>
                      <div className="mt-1.5 flex items-center justify-center sm:justify-start gap-2 font-mono-num text-[11px] font-bold text-[#3B2D26]">
                        <span className="text-[#226B4A]">♥ {c.maxHp}</span>
                        <span className="text-[#3B2D26]/30">·</span>
                        <span className="inline-flex items-center gap-0.5 text-[#8A560F]">
                          <WatercolorCrystal color="#3F916C" size={10} />
                          {c.startChips}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* ON-DEMAND SELECTED HERO INSPECTOR */}
          <div className="parchment-card-soft rounded-xl px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap text-xs text-[#2C211B]">
                <Sparkles className="w-3.5 h-3.5 text-[#C9902E] shrink-0" aria-hidden="true" />
                <span className="font-bold">{activeHero.skillName}:</span>
                <span className="text-[#5A463B]">{activeHero.skillSummary}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#6E523F]">
                <Flame className="w-3.5 h-3.5 text-[#D45B47] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <strong className="text-[#2C211B] font-bold">
                    {activeStake.stakeTitle}
                  </strong>{' '}
                  — {activeStake.stakeShort}
                </span>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-3 md:border-l md:border-[#4A3A31]/22 md:pl-4">
              <RiggedDieStrip characterId={playerChar} label="DADU" compact />
              <span className="font-mono-num text-[11px] font-bold text-[#5A463B] whitespace-nowrap">
                OD {activeHero.maxOd} · IM {activeHero.maxImmune}
              </span>
            </div>
          </div>
        </section>

        {/* 2. ENEMY & 3. CONTINGENCY WAX SEAL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Enemy Selector */}
          <section aria-label="Pilih Lawan AI" className="space-y-2">
            <div className="font-display italic font-bold text-xs tracking-wide text-[#9C2F22]">
              2 · Pilih Lawan
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {CHARACTER_LIST.map((c) => {
                const selected = enemyChar === c.id;
                const accent = FIGHTER_ACCENT_META[c.id];
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChangeEnemyChar(c.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center p-2.5 rounded-2xl border-[1.75px] transition-all cursor-pointer ${
                      selected
                        ? 'border-[#B53D2E] ring-2 ring-[#D45B47]/40 bg-[#FCF4F0] seal-shadow'
                        : 'border-[#4A3A31]/30 bg-[#FAF5E9]/78 hover:border-[#4A3A31]/70 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-end justify-center border border-[#3B2D26]/25 mb-1 overflow-visible"
                      style={{ backgroundColor: accent.washBg }}
                    >
                      <CutoutHeroMini id={c.id} flipped className="w-[106%] h-[106%] -mb-0.5" />
                    </div>
                    <span className="font-display font-extrabold text-xs sm:text-sm text-[#2C211B]">
                      {c.name}
                    </span>
                    <span className="text-[10px] font-mono-num font-bold text-[#5A463B]">
                      ♥ {c.maxHp}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Contingency Seal Selector */}
          <section aria-label="Pasang Kartu Jebakan Rahasia" className="space-y-2">
            <div className="font-display italic font-bold text-xs tracking-wide text-[#5E328C]">
              3 · Segel Jebakan Rahasia
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CONTINGENCY_LIST.map((card) => {
                const selected = playerContingency === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onChangeContingency(card.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start justify-between p-2.5 rounded-2xl border-[1.75px] text-left transition-all cursor-pointer min-h-[70px] ${
                      selected
                        ? 'border-[#5E328C] ring-2 ring-[#8352B2]/35 bg-[#F6EFFC] seal-shadow'
                        : 'border-[#4A3A31]/30 bg-[#FAF5E9]/78 hover:border-[#4A3A31]/70 opacity-88 hover:opacity-100'
                    }`}
                  >
                    <span className="font-display font-extrabold text-xs text-[#2C211B] leading-snug">
                      {card.name}
                    </span>
                    <span className="text-[10px] font-bold text-[#663596] mt-1 leading-tight">
                      {card.triggerLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#5A463B] leading-relaxed px-1">
              <strong className="text-[#2C211B] font-bold">{activeTrap.name}:</strong>{' '}
              {activeTrap.effectSummary}
            </p>
          </section>
        </div>

        {/* Bottom Watercolor Odds Bar + Primary Start CTA */}
        <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex-1 parchment-card-soft rounded-xl px-4 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num font-bold mb-1.5">
              <span className="text-[#226B4A]">
                {activeHero.name} {matchupOdds.winPct}%
              </span>
              <span className="text-[#8A560F]">Seri {matchupOdds.tiePct}%</span>
              <span className="text-[#B53D2E]">
                {enemyHero.name} {matchupOdds.lossPct}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-[#E3D3B8] border border-[#3B2D26]/45">
              <div
                className="h-full bg-[#3F916C] transition-all duration-300"
                style={{ width: `${matchupOdds.winPct}%` }}
              />
              <div
                className="h-full bg-[#D9A13B] transition-all duration-300"
                style={{ width: `${matchupOdds.tiePct}%` }}
              />
              <div
                className="h-full bg-[#D45B47] transition-all duration-300"
                style={{ width: `${matchupOdds.lossPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            data-start="true"
            onClick={onStartDuel}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full border-[2px] border-[#2C211B] bg-gradient-to-b from-[#DF6B57] to-[#C24B38] hover:from-[#E87865] hover:to-[#CF533F] text-[#FAF5E9] font-display font-bold text-base tracking-[0.06em] seal-shadow transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Swords className="w-4 h-4 text-[#FCE6A6]" aria-hidden="true" />
            MULAI PERTARUNGAN
          </button>
        </div>
      </div>
    </div>
  );
}
