import { useState } from 'react';
import { motion } from 'motion/react';
import { FIGHTER_ACCENT_META, FIGHTER_PORTRAIT_IMAGES } from '../game/assets';
import { useTransparentCutout } from '../game/cutout';
import { CHARACTERS } from '../game/data';
import { ActionType, CharacterId, FighterPose, FighterState, FloatingPopup } from '../game/types';

/** Hand-inked faceted watercolor crystal gem icon (echoes the floating pastel crystals in the reference). */
export function WatercolorCrystal({
  color,
  filled = true,
  size = 14,
  pulse = false,
}: {
  color: string;
  filled?: boolean;
  size?: number;
  pulse?: boolean;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.22)}
      viewBox="0 0 16 20"
      className={`shrink-0 ${pulse ? 'animate-hp-preview-pulse' : ''}`}
      aria-hidden="true"
    >
      <polygon
        points="8,1 14.5,6.5 12.2,17 8,19 3.8,17 1.5,6.5"
        fill={filled ? color : '#E8DBC2'}
        fillOpacity={filled ? 0.9 : 0.45}
        stroke="#3B2D26"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {filled && (
        <>
          <polygon points="8,1 11.2,6.8 8,11.5 4.8,6.8" fill="#FFFDF8" fillOpacity="0.48" />
          <line x1="8" y1="11.5" x2="8" y2="19" stroke="#3B2D26" strokeOpacity="0.35" strokeWidth="1" />
        </>
      )}
    </svg>
  );
}

interface FighterAvatarSvgProps {
  characterId: CharacterId;
  side: 'player' | 'enemy';
  pose: FighterPose;
  shattered?: boolean;
  lastStand?: boolean;
  hitFlash?: boolean;
  size?: number;
  staticPreview?: boolean;
  /** Visual consequence & enemy telegraph cues directly around the character */
  previewShield?: boolean;
  previewShatter?: boolean;
  previewMirrorWarn?: boolean;
  heatLockedAction?: ActionType | null;
  hasHiddenTrap?: boolean;
}

/**
 * Full-Body Cutout Hand-Painted Watercolor Character standing directly on the stone floor
 * with multi-layer living idle animation, character-specific ambient aura FX, and visual combat cues.
 */
export function FighterAvatarSvg({
  characterId,
  side,
  pose,
  shattered = false,
  lastStand = false,
  hitFlash = false,
  size = 186,
  staticPreview = false,
  previewShield = false,
  previewShatter = false,
  previewMirrorWarn = false,
  heatLockedAction = null,
  hasHiddenTrap = false,
}: FighterAvatarSvgProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { cutoutSrc, ready } = useTransparentCutout(FIGHTER_PORTRAIT_IMAGES[characterId]);
  const isEnemy = side === 'enemy';
  const accent = FIGHTER_ACCENT_META[characterId];
  const spec = CHARACTERS[characterId];

  const animPose =
    pose === 'windup'
      ? { x: isEnemy ? 18 : -18, y: 4, rotate: isEnemy ? 5 : -5, scale: 1.1 }
      : pose === 'attack'
      ? { x: isEnemy ? -70 : 70, y: isEnemy ? 22 : -22, rotate: isEnemy ? -8 : 8, scale: 1.14 }
      : pose === 'guard'
      ? { x: isEnemy ? 12 : -12, y: 2, rotate: 0, scale: 1.03 }
      : pose === 'trick'
      ? { x: isEnemy ? -38 : 38, y: -14, rotate: isEnemy ? 7 : -7, scale: 1.08 }
      : pose === 'hit'
      ? { x: isEnemy ? 28 : -28, y: -5, rotate: isEnemy ? 11 : -11, scale: 0.91 }
      : pose === 'ko'
      ? { x: isEnemy ? 18 : -18, y: 22, rotate: isEnemy ? 48 : -48, opacity: 0.48, scale: 0.84 }
      : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 };

  // Floor rune telegraph color
  const floorRuneColor =
    pose === 'windup'
      ? '#C9902E'
      : lastStand
      ? '#D45B47'
      : isEnemy && heatLockedAction
      ? '#D45B47'
      : isEnemy && hasHiddenTrap
      ? '#8352B2'
      : accent.primary;

  return (
    <motion.div
      animate={staticPreview ? undefined : animPose}
      transition={{ type: 'spring', stiffness: 360, damping: 23 }}
      className="relative flex items-end justify-center select-none pointer-events-none"
      style={{ width: size, height: size }}
    >
      {/* 1. Grounded Watercolor Floor Contact Shadow + Hand-Inked Telegraph Floor Rune */}
      <svg
        viewBox="0 0 200 72"
        className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-[108%] h-[34%] pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        {/* Soft warm sepia contact shadow */}
        <ellipse cx="100" cy="40" rx="68" ry="18" fill="#3B2D26" fillOpacity="0.24" />
        <ellipse cx="100" cy="40" rx="46" ry="11" fill="#2C211B" fillOpacity="0.28" />

        {/* Living Magic / Stance Floor Rune Ring (telegraphs state visually!) */}
        {!staticPreview && (
          <g className={lastStand || pose === 'windup' ? 'animate-last-stand' : 'animate-aura-pulse'}>
            <ellipse
              cx="100"
              cy="40"
              rx="78"
              ry="22"
              fill={floorRuneColor}
              fillOpacity={pose === 'windup' || lastStand ? 0.2 : 0.1}
              stroke={floorRuneColor}
              strokeWidth={pose === 'windup' || lastStand ? '2.4' : '1.6'}
              strokeDasharray={isEnemy && heatLockedAction ? '10 6' : '16 8'}
            />
            <ellipse
              cx="100"
              cy="40"
              rx="60"
              ry="16"
              fill="none"
              stroke="#3B2D26"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
          </g>
        )}
      </svg>

      {/* 2. Character-Specific Ambient Living Idle Motes (Embers / Astrolabe / Arcane Crystals) */}
      {!staticPreview && pose === 'idle' && (
        <svg
          viewBox="0 0 180 180"
          className="absolute inset-0 w-full h-full z-[6] pointer-events-none overflow-visible"
          aria-hidden="true"
        >
          {characterId === 'kael' && (
            <g>
              <circle cx="38" cy="136" r="3.2" fill="#D45B47" className="animate-ember-rise" />
              <circle
                cx="144"
                cy="128"
                r="2.6"
                fill="#E09D3E"
                className="animate-ember-rise"
                style={{ animationDelay: '0.7s' }}
              />
              <circle
                cx="64"
                cy="148"
                r="2.2"
                fill="#F08B6C"
                className="animate-ember-rise"
                style={{ animationDelay: '1.35s' }}
              />
            </g>
          )}
          {characterId === 'mira' && (
            <g className="animate-orbit-gentle" opacity="0.62">
              <circle
                cx="90"
                cy="86"
                r="72"
                fill="none"
                stroke="#C9902E"
                strokeWidth="1.2"
                strokeDasharray="6 14"
              />
              <polygon points="90,10 94,16 90,22 86,16" fill="#4A89B8" stroke="#3B2D26" strokeWidth="1" />
              <polygon points="162,86 168,90 162,94 156,90" fill="#E0A944" stroke="#3B2D26" strokeWidth="1" />
            </g>
          )}
          {characterId === 'vex' && (
            <g>
              <g className="animate-crystal-float">
                <polygon
                  points="32,58 37,65 32,74 27,65"
                  fill="#6EC6D6"
                  fillOpacity="0.85"
                  stroke="#3B2D26"
                  strokeWidth="1.2"
                />
              </g>
              <g className="animate-crystal-float" style={{ animationDelay: '1.1s' }}>
                <polygon
                  points="148,50 154,58 148,68 142,58"
                  fill="#B484DE"
                  fillOpacity="0.85"
                  stroke="#3B2D26"
                  strokeWidth="1.2"
                />
              </g>
            </g>
          )}
        </svg>
      )}

      {/* 3. Dramatic Pre-Attack Charge Windup Halo */}
      {pose === 'windup' && (
        <div
          className={`absolute inset-2 rounded-full pointer-events-none ${
            staticPreview ? '' : 'animate-last-stand'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(224,169,68,0.42) 0%, rgba(212,91,71,0.12) 55%, rgba(224,169,68,0) 74%)',
          }}
        />
      )}

      {/* 4. Full-Body Transparent Cutout Watercolor Fighter (Zero Rectangular Card Box!) */}
      <div
        className={`relative z-10 w-full h-full flex items-end justify-center ${
          !staticPreview && pose === 'idle'
            ? isEnemy
              ? 'animate-hero-idle-enemy'
              : 'animate-hero-idle-player'
            : ''
        }`}
        style={{
          filter: hitFlash
            ? 'brightness(2.2) contrast(1.2) drop-shadow(0 0 18px rgba(255,255,255,0.95))'
            : lastStand
            ? 'drop-shadow(0 0 10px rgba(212, 91, 71, 0.55)) drop-shadow(0 8px 10px rgba(44,33,27,0.22))'
            : 'drop-shadow(0 8px 10px rgba(44,33,27,0.2))',
        }}
      >
        {!imgFailed ? (
          <img
            src={cutoutSrc}
            alt={`Petarung ${spec.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-contain object-bottom transition-opacity duration-150 ${
              !ready ? 'mix-blend-multiply' : ''
            } ${isEnemy ? '-scale-x-100' : ''}`}
          />
        ) : (
          <div className="w-24 h-24 rounded-full parchment-card flex items-center justify-center font-display font-bold text-3xl text-[#2C211B]">
            {spec.name[0]}
          </div>
        )}
      </div>

      {/* 5. Active Guard OR Hover GUARD Visual Consequence: Translucent Watercolor Cerulean Barrier */}
      {(pose === 'guard' || previewShield) && (
        <svg
          viewBox="0 0 180 180"
          className={`absolute inset-[-8%] w-[116%] h-[116%] z-20 pointer-events-none ${
            previewShield && pose !== 'guard' ? 'animate-aura-pulse' : ''
          }`}
          aria-hidden="true"
        >
          <polygon
            points="90,14 156,50 156,130 90,166 24,130 24,50"
            fill="#4A89B8"
            fillOpacity={pose === 'guard' ? '0.24' : '0.16'}
            stroke="#3B79A8"
            strokeWidth={pose === 'guard' ? '3.8' : '2.8'}
            strokeDasharray={previewShield && pose !== 'guard' ? '10 6' : undefined}
            strokeLinejoin="round"
          />
          <polygon
            points="90,26 144,58 144,122 90,154 36,122 36,58"
            fill="none"
            stroke="#FAF5E9"
            strokeWidth="1.8"
            strokeDasharray="6 5"
            opacity="0.9"
          />
        </svg>
      )}

      {/* 6. Hover TRICK Visual Consequence: Cracking Shield Sigil over Enemy */}
      {previewShatter && (
        <svg
          viewBox="0 0 120 120"
          className="absolute -top-3 right-0 w-16 h-16 sm:w-20 sm:h-20 z-30 pointer-events-none animate-hp-preview-pulse drop-shadow-[0_4px_8px_rgba(44,33,27,0.3)]"
          aria-hidden="true"
        >
          {/* Left cracking half of blue shield */}
          <path
            d="M 56 18 L 22 30 L 22 60 C 22 82 38 96 54 104 L 48 70 L 58 50 Z"
            fill="#4A89B8"
            fillOpacity="0.88"
            stroke="#2C211B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            transform="translate(-4 -2) rotate(-6 56 60)"
          />
          {/* Right cracking half of blue shield */}
          <path
            d="M 64 18 L 98 30 L 98 60 C 98 82 82 96 66 104 L 72 70 L 62 50 Z"
            fill="#4A89B8"
            fillOpacity="0.88"
            stroke="#2C211B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            transform="translate(4 2) rotate(6 64 60)"
          />
          {/* Violet lightning fracture bolt */}
          <path
            d="M 64 12 L 50 52 L 68 62 L 54 108"
            fill="none"
            stroke="#9B5DE5"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 64 12 L 50 52 L 68 62 L 54 108"
            fill="none"
            stroke="#FAF5E9"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* 7. Hover ATTACK + Revealed Mirror Trap Warning: Cracked Reflection Mirror Sigil */}
      {previewMirrorWarn && (
        <svg
          viewBox="0 0 120 120"
          className="absolute top-3 -left-4 w-16 h-16 sm:w-20 sm:h-20 z-30 pointer-events-none animate-last-stand drop-shadow-[0_4px_10px_rgba(212,91,71,0.45)]"
          aria-hidden="true"
        >
          <polygon
            points="60,12 104,60 60,108 16,60"
            fill="#F9E4DC"
            fillOpacity="0.92"
            stroke="#D45B47"
            strokeWidth="3.2"
          />
          <path
            d="M 76 46 L 40 60 L 76 74"
            fill="none"
            stroke="#2C211B"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 48 52 L 38 60 L 48 68"
            fill="none"
            stroke="#D45B47"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* 8. Active Shattered Status Crystalline Cracks */}
      {shattered && (
        <svg
          viewBox="0 0 160 160"
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          aria-hidden="true"
        >
          <g stroke="#FAF5E9" strokeWidth="2.4" strokeLinecap="round" opacity="0.94">
            <path d="M 38 36 L 78 78 L 52 134" fill="none" stroke="#8352B2" strokeWidth="5.5" />
            <path d="M 122 44 L 78 78 L 114 126" fill="none" stroke="#8352B2" strokeWidth="5.5" />
            <path d="M 38 36 L 78 78 L 52 134" fill="none" />
            <path d="M 122 44 L 78 78 L 114 126" fill="none" />
          </g>
        </svg>
      )}

      {/* 9. Active Attack Kinetic Watercolor Crescent Slash */}
      {pose === 'attack' && (
        <svg
          viewBox="0 0 180 180"
          className={`absolute inset-[-12%] w-[124%] h-[124%] z-20 pointer-events-none ${
            isEnemy ? '-scale-x-100' : ''
          }`}
          aria-hidden="true"
        >
          <path
            d="M 112 22 Q 178 88 122 158"
            fill="none"
            stroke="#D45B47"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M 114 26 Q 170 88 122 152"
            fill="none"
            stroke="#FFF4D6"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* 10. Active Trick Watercolor Ink Vortex */}
      {pose === 'trick' && (
        <svg
          viewBox="0 0 180 180"
          className={`absolute inset-[-8%] w-[116%] h-[116%] z-20 pointer-events-none ${
            isEnemy ? '-scale-x-100' : ''
          }`}
          aria-hidden="true"
        >
          <circle
            cx="134"
            cy="64"
            r="18"
            fill="#8352B2"
            fillOpacity="0.34"
            stroke="#3B2D26"
            strokeWidth="2.4"
          />
          <polygon points="134,50 143,64 134,78 125,64" fill="#6EC6D6" stroke="#3B2D26" strokeWidth="1.5" />
        </svg>
      )}
    </motion.div>
  );
}

interface FighterInWorldUnitProps {
  fighter: FighterState;
  side: 'player' | 'enemy';
  pose: FighterPose;
  hitFlash: boolean;
  popups: FloatingPopup[];
  size?: number;
  /** Visual Consequence Preview Props (hover action telegraphs!) */
  previewDamage?: number;
  previewFatal?: boolean;
  previewShield?: boolean;
  previewShatter?: boolean;
  previewChipDelta?: number;
  previewDieBonus?: boolean;
  previewMirrorWarn?: boolean;
  previewOdCharge?: boolean;
  hasHiddenTrap?: boolean;
}

export function FighterInWorldUnit({
  fighter,
  side,
  pose,
  hitFlash,
  popups,
  size = 186,
  previewDamage = 0,
  previewFatal = false,
  previewShield = false,
  previewShatter = false,
  previewChipDelta = 0,
  previewDieBonus = false,
  previewMirrorWarn = false,
  previewOdCharge = false,
  hasHiddenTrap = false,
}: FighterInWorldUnitProps) {
  const spec = CHARACTERS[fighter.characterId];
  const hpPct = Math.max(0, Math.min(100, (fighter.hp / fighter.maxHp) * 100));
  const clampedPreviewDmg = Math.max(0, Math.min(fighter.hp, previewDamage));
  const afterPreviewPct = Math.max(0, ((fighter.hp - clampedPreviewDmg) / fighter.maxHp) * 100);
  const previewLossPct = Math.max(0, hpPct - afterPreviewPct);
  const isEnemy = side === 'enemy';
  const heatLockedAction =
    fighter.heat.lastAction && fighter.heat.streak >= 2 ? fighter.heat.lastAction : null;

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Floating Hand-Lettered Damage & Combat Popups */}
      <div className="pointer-events-none absolute -top-6 left-1/2 z-40 w-52">
        {popups.map((p, idx) => (
          <div
            key={p.id}
            style={{ top: `${idx * -28}px` }}
            className={`absolute left-0 animate-float-damage font-display font-extrabold text-center whitespace-nowrap ${
              p.tone === 'critical'
                ? 'text-3xl sm:text-4xl text-[#E5A93B] text-stroke-lg'
                : p.tone === 'damage'
                ? 'text-2xl sm:text-3xl text-[#D45B47] text-stroke-lg'
                : p.tone === 'guard'
                ? 'text-xl sm:text-2xl text-[#4A89B8] text-stroke-sm'
                : p.tone === 'chip'
                ? 'text-lg sm:text-xl text-[#3F916C] text-stroke-sm'
                : p.tone === 'heal'
                ? 'text-xl sm:text-2xl text-[#3F916C] text-stroke-sm'
                : p.tone === 'trap'
                ? 'text-xl sm:text-2xl text-[#C9443A] text-stroke-lg'
                : 'text-lg sm:text-xl text-[#8352B2] text-stroke-sm'
            }`}
          >
            {p.text}
          </div>
        ))}
      </div>

      {/* Floating Wordless Hover Reward/Drain Preview Badges beside Fighter */}
      {(previewChipDelta !== 0 || previewDieBonus) && (
        <div
          className={`pointer-events-none absolute top-4 z-30 flex flex-col gap-1 animate-crystal-float ${
            isEnemy ? '-left-7 sm:-left-10' : '-right-7 sm:-right-10'
          }`}
          aria-hidden="true"
        >
          {previewChipDelta !== 0 && (
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full border-[1.5px] border-[#3B2D26] font-mono-num text-xs font-bold shadow-md ${
                previewChipDelta > 0
                  ? 'bg-[#E5F6EC] text-[#226B4A]'
                  : 'bg-[#FBE4DF] text-[#A83828]'
              }`}
            >
              <span>{previewChipDelta > 0 ? `+${previewChipDelta}` : previewChipDelta}</span>
              <WatercolorCrystal
                color={previewChipDelta > 0 ? '#3F916C' : '#D45B47'}
                size={11}
              />
            </div>
          )}
          {previewDieBonus && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E1F0FA] border-[1.5px] border-[#3B2D26] font-mono-num text-xs font-bold text-[#235D87] shadow-md">
              <span>+1</span>
              <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                <rect
                  x="1.5"
                  y="1.5"
                  width="13"
                  height="13"
                  rx="2.5"
                  fill="#FAF5E9"
                  stroke="#3B2D26"
                  strokeWidth="1.6"
                />
                <circle cx="5.5" cy="5.5" r="1.4" fill="#3B2D26" />
                <circle cx="10.5" cy="10.5" r="1.4" fill="#3B2D26" />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Full-Body Cutout Watercolor Character */}
      <FighterAvatarSvg
        characterId={fighter.characterId}
        side={side}
        pose={pose}
        shattered={fighter.statuses.shattered}
        lastStand={fighter.statuses.lastStand}
        hitFlash={hitFlash}
        size={size}
        previewShield={previewShield}
        previewShatter={previewShatter}
        previewMirrorWarn={previewMirrorWarn}
        heatLockedAction={heatLockedAction}
        hasHiddenTrap={hasHiddenTrap}
      />

      {/* Hand-Inked Parchment Nameplate + Painted Watercolor HP Bar */}
      <div className="mt-0.5 flex flex-col items-center z-20">
        <div className="flex items-baseline gap-1.5 mb-0.5">
          <span className="font-display font-bold text-sm sm:text-[15px] leading-none text-[#2C211B] tracking-tight text-ink-halo">
            {spec.name}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A463B] text-ink-halo">
            {isEnemy ? 'Lawan' : 'Kamu'}
          </span>
          {previewFatal && (
            <span
              className="px-1.5 py-0.5 rounded-sm bg-[#D45B47] border border-[#3B2D26] font-display font-extrabold text-[10px] text-[#FAF5E9] leading-none animate-hp-preview-pulse"
              title="Berpotensi K.O."
            >
              K.O.!
            </span>
          )}
        </div>

        {/* Sepia-Inked HP Bar with Pulsing Predicted Damage Preview Overlay */}
        <div
          className="relative flex items-center w-36 sm:w-44 h-[19px] bg-[#EFE3CC] border-[1.75px] border-[#3B2D26] rounded-[6px] shadow-[0_4px_10px_rgba(44,33,27,0.22)] overflow-hidden"
          aria-label={`${spec.name} HP ${fighter.hp} dari ${fighter.maxHp}`}
        >
          <div className="relative flex-1 h-full bg-[#E3D3B8]">
            {/* Delayed pale parchment drain trail */}
            <div
              className="absolute inset-y-0 left-0 bg-[#FAF5E9]/80 transition-all duration-700 ease-out"
              style={{ width: `${hpPct}%` }}
            />
            {/* Actual watercolor HP wash */}
            <div
              className="absolute inset-y-0 left-0 transition-all duration-300 ease-out"
              style={{
                width: `${hpPct}%`,
                background: isEnemy
                  ? fighter.hp <= 2
                    ? 'linear-gradient(90deg, #B83A2F 0%, #E06B58 100%)'
                    : 'linear-gradient(90deg, #C75A44 0%, #E58867 100%)'
                  : fighter.hp <= 2
                  ? 'linear-gradient(90deg, #C98A2B 0%, #E6B95A 100%)'
                  : 'linear-gradient(90deg, #35835E 0%, #5EB485 100%)',
              }}
            />
            {/* VISUAL CONSEQUENCE: Predicted Damage Flashing Overlay inside HP Bar! */}
            {previewLossPct > 0 && (
              <div
                data-testid={isEnemy ? 'enemy-hp-damage-preview' : 'player-hp-damage-preview'}
                className="absolute inset-y-0 animate-hp-preview-pulse pointer-events-none"
                style={{
                  left: `${afterPreviewPct}%`,
                  width: `${previewLossPct}%`,
                  background:
                    'repeating-linear-gradient(-45deg, rgba(250,245,233,0.92), rgba(250,245,233,0.92) 4px, rgba(190,42,36,0.92) 4px, rgba(190,42,36,0.92) 8px)',
                  boxShadow: 'inset 0 0 0 1px rgba(44,33,27,0.5)',
                }}
              />
            )}
            {/* Subtle top paper sheen */}
            <div className="absolute inset-x-0 top-0 h-[34%] bg-white/22 pointer-events-none" />
            {/* Hand-inked HP notches */}
            <div className="absolute inset-0 flex pointer-events-none">
              {Array.from({ length: fighter.maxHp }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 border-r border-[#3B2D26]/32 last:border-r-0"
                />
              ))}
            </div>
            <span className="absolute inset-0 flex items-center justify-end pr-1 font-mono-num text-[10px] font-bold text-[#FAF5E9] leading-none">
              <span
                className={
                  clampedPreviewDmg > 0
                    ? 'px-1.5 py-[1px] rounded-sm bg-[#2C211B]/90 text-[#FCE6A6]'
                    : 'text-stroke-sm pr-0.5'
                }
              >
                {clampedPreviewDmg > 0
                  ? `${fighter.hp}→${Math.max(0, fighter.hp - clampedPreviewDmg)}`
                  : `${fighter.hp}/${fighter.maxHp}`}
              </span>
            </span>
          </div>
        </div>

        {/* Faceted Watercolor Crystal Gauge (OD · IM · Chips) + Active Visual Status Marks */}
        <div className="mt-1 flex items-center gap-1.5 flex-wrap justify-center">
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 parchment-card-soft rounded-md text-[10px] font-mono-num font-bold text-[#2C211B]"
            title={`Overdrive ${fighter.od}/${fighter.maxOd} · Immune ${fighter.immune}/${fighter.maxImmune} · ${fighter.chips} Kristal`}
          >
            <span className="flex items-center gap-0.5" aria-label={`Overdrive ${fighter.od}`}>
              <span className="text-[#B53D2E] text-[9px]">OD</span>
              {Array.from({ length: fighter.maxOd }).map((_, i) => (
                <WatercolorCrystal
                  key={i}
                  color="#D45B47"
                  filled={i < fighter.od}
                  size={10}
                  pulse={previewOdCharge && i === fighter.od}
                />
              ))}
            </span>
            <span className="text-[#3B2D26]/25">·</span>
            <span className="flex items-center gap-0.5" aria-label={`Immune ${fighter.immune}`}>
              <span className="text-[#2D6994] text-[9px]">IM</span>
              {Array.from({ length: fighter.maxImmune }).map((_, i) => (
                <WatercolorCrystal
                  key={i}
                  color="#4A89B8"
                  filled={i < fighter.immune}
                  size={10}
                />
              ))}
            </span>
            <span className="text-[#3B2D26]/25">·</span>
            <span className="flex items-center gap-0.5 text-[#2E6F50]">
              <WatercolorCrystal color="#3F916C" filled size={10} />
              <span>{fighter.chips}</span>
            </span>
          </div>

          {fighter.statuses.momentum && (
            <span
              title="Momentum: +1 Dadu di ronde ini"
              className="px-1.5 py-0.5 bg-[#E4F5EC] text-[#226B4A] border border-[#3B2D26]/55 rounded-sm text-[10px] font-bold leading-none"
            >
              +1 🎲
            </span>
          )}
          {fighter.statuses.exposed && (
            <span
              title="Exposed: Damage +1 Tier"
              className="px-1.5 py-0.5 bg-[#FBF0D6] text-[#945D14] border border-[#3B2D26]/55 rounded-sm text-[10px] font-bold leading-none"
            >
              Exposed
            </span>
          )}
          {fighter.statuses.shattered && (
            <span
              title="Shattered: Guard & Chip diblokir"
              className="px-1.5 py-0.5 bg-[#EFE3FA] text-[#60308C] border border-[#3B2D26]/55 rounded-sm text-[10px] font-bold leading-none"
            >
              Shattered
            </span>
          )}
          {fighter.statuses.lastStand && (
            <span
              title="Last Stand: +1 Dadu permanen"
              className="px-1.5 py-0.5 bg-[#FBE4DF] text-[#A83828] border border-[#3B2D26]/55 rounded-sm text-[10px] font-bold leading-none"
            >
              Last Stand
            </span>
          )}
          {isEnemy && heatLockedAction && (
            <span
              title={`${spec.name} terkunci Heat pada ${heatLockedAction}`}
              className="px-1.5 py-0.5 bg-[#FBE4DF] text-[#A83828] border border-[#3B2D26]/55 rounded-sm text-[10px] font-mono-num font-bold leading-none whitespace-nowrap"
            >
              🔒 {heatLockedAction.slice(0, 3)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
