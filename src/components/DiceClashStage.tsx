import { motion } from 'motion/react';
import { CHARACTERS, formatDieFace } from '../game/data';
import { ActionType, DieFace, MatchState } from '../game/types';

interface DiceClashStageProps {
  match: MatchState;
  isRollingAnim: boolean;
}

function actionSealClass(action: ActionType | null): string {
  if (action === 'ATTACK') return 'bg-[#D45B47] border-[#2C211B] text-[#FAF5E9]';
  if (action === 'GUARD') return 'bg-[#4A89B8] border-[#2C211B] text-[#FAF5E9]';
  if (action === 'TRICK') return 'bg-[#8352B2] border-[#2C211B] text-[#FAF5E9]';
  return 'bg-[#EFE3CC] border-[#3B2D26] text-[#2C211B]';
}

const PIP_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 25],
    [72, 25],
    [28, 50],
    [72, 50],
    [28, 75],
    [72, 75],
  ],
};

function DieFaceEngraving({
  face,
  isRolling,
  pipColor,
}: {
  face: DieFace | null;
  isRolling: boolean;
  pipColor: string;
}) {
  if (isRolling || face === null) {
    return (
      <span className="font-mono-num font-bold text-2xl sm:text-3xl leading-none">
        {isRolling ? '?' : '-'}
      </span>
    );
  }

  if (face === 'STAR') {
    return (
      <svg viewBox="0 0 100 100" className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden="true">
        <polygon
          points="50,12 61,36 88,38 67,56 73,83 50,69 27,83 33,56 12,38 39,36"
          fill="#FAF5E9"
          stroke="#2C211B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="51" r="8" fill="#C9902E" />
      </svg>
    );
  }

  const pips = PIP_LAYOUTS[face] ?? [];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden="true">
        {pips.map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy + 2} r="8.4" fill="rgba(44,33,27,0.18)" />
            <circle cx={cx} cy={cy} r="8" fill={pipColor} />
            <circle cx={cx - 2.2} cy={cy - 2.2} r="2" fill="rgba(255,255,255,0.45)" />
          </g>
        ))}
      </svg>
      <span className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-md border-[1.5px] border-[#2C211B] bg-[#FAF5E9] text-[#2C211B] font-mono-num font-bold text-[11px] flex items-center justify-center leading-none shadow-sm">
        {face}
      </span>
    </div>
  );
}

/**
 * Diegetic Hand-Inked Carved Ivory & Terracotta Storybook 3D Dice directly over the cavern stone.
 */
export function DiceClashStage({ match, isRollingAnim }: DiceClashStageProps) {
  const { phase, playerRoll, enemyRoll, selectedPlayerAction, selectedEnemyAction } = match;

  if (phase === 'PHASE_1_SELECT' || phase === 'PHASE_3_BLIND_CALL' || phase === 'MATCH_OVER') {
    return null;
  }

  const pSpec = CHARACTERS[match.player.characterId];
  const eSpec = CHARACTERS[match.enemy.characterId];

  const pVal = playerRoll?.numericValue ?? 0;
  const eVal = enemyRoll?.numericValue ?? 0;
  const delta = pVal - eVal;

  const pWin = !isRollingAnim && pVal > eVal;
  const eWin = !isRollingAnim && eVal > pVal;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-none flex items-center justify-center gap-4 sm:gap-7 select-none"
      aria-live="polite"
    >
      {/* PLAYER CARVED IVORY DIE */}
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span
            className={`px-2 py-0.5 rounded-full border-[1.5px] text-[10px] font-display font-bold leading-none tracking-wider shadow-sm ${actionSealClass(
              selectedPlayerAction
            )}`}
          >
            {selectedPlayerAction ?? '-'}
          </span>
          <span className="hidden sm:inline text-[11px] font-display font-bold text-[#2C211B] text-ink-halo">
            {pSpec.name}
          </span>
        </div>

        <div className="relative flex items-center justify-center">
          <motion.div
            animate={
              isRollingAnim
                ? { scaleX: [1, 0.72, 1.05, 0.8, 1], opacity: [0.35, 0.18, 0.38, 0.22, 0.35] }
                : { scaleX: 1, opacity: 0.38 }
            }
            transition={
              isRollingAnim
                ? { type: 'tween', duration: 0.36, ease: 'easeInOut', repeat: Infinity }
                : { duration: 0.2 }
            }
            className="absolute -bottom-2.5 w-15 sm:w-18 h-4 rounded-full bg-[#3B2D26]/50 blur-[2px]"
          />

          <motion.div
            key={`p-die-${isRollingAnim ? 'roll' : playerRoll?.chosenFace}-${match.rerollState.playerRerollsThisRound}`}
            initial={isRollingAnim ? { rotate: 0, y: 0, scale: 1 } : { rotate: -155, y: -22, scale: 0.74 }}
            animate={
              isRollingAnim
                ? {
                    rotate: [0, 90, 180, 270, 360],
                    y: [0, -14, 0, -9, 0],
                    scale: [1, 1.08, 0.96, 1.05, 1],
                  }
                : { rotate: 0, y: 0, scale: pWin ? 1.08 : 1 }
            }
            transition={
              isRollingAnim
                ? { type: 'tween', duration: 0.36, ease: 'easeInOut', repeat: Infinity }
                : { type: 'spring', stiffness: 360, damping: 20 }
            }
            className={`relative w-14 h-14 sm:w-17 sm:h-17 rounded-xl border-2 border-b-[5px] border-[#2C211B] flex items-center justify-center shadow-[0_8px_18px_rgba(44,33,27,0.3),inset_0_2px_0_rgba(255,255,255,0.65)] ${
              playerRoll?.chosenFace === 'STAR'
                ? 'bg-gradient-to-b from-[#6CC49B] to-[#3F916C] text-[#FAF5E9]'
                : pWin
                ? 'bg-gradient-to-b from-[#FCE6A6] to-[#DDA23B] text-[#2C211B]'
                : 'bg-gradient-to-b from-[#FCF8EE] to-[#EAE0CC] text-[#2C211B]'
            }`}
          >
            <DieFaceEngraving
              face={playerRoll?.chosenFace ?? null}
              isRolling={isRollingAnim}
              pipColor={playerRoll?.chosenFace === 1 ? '#B53D2E' : '#2C211B'}
            />
          </motion.div>
        </div>

        {playerRoll && playerRoll.faces.length > 1 && !isRollingAnim && (
          <span className="mt-2.5 text-[10px] font-mono-num font-bold text-[#226B4A] text-ink-halo">
            {playerRoll.faces.map(formatDieFace).join(' / ')}
          </span>
        )}
      </div>

      {/* CENTER PARCHMENT DELTA EMBLEM */}
      <div className="flex flex-col items-center px-3.5 py-1.5 rounded-xl parchment-card">
        <span className="text-[9px] font-display font-bold uppercase tracking-[0.14em] text-[#6E5B4E] leading-none">
          SELISIH
        </span>
        <span
          className={`font-mono-num font-bold text-lg sm:text-2xl leading-tight mt-0.5 ${
            isRollingAnim
              ? 'text-[#856F60]'
              : delta > 0
              ? 'text-[#226B4A]'
              : delta < 0
              ? 'text-[#B53D2E]'
              : 'text-[#8A560F]'
          }`}
        >
          {isRollingAnim ? '...' : delta > 0 ? `+${delta}` : delta === 0 ? 'SERI' : `${delta}`}
        </span>
      </div>

      {/* ENEMY CARVED SEPIA-AMETHYST DIE */}
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="hidden sm:inline text-[11px] font-display font-bold text-[#2C211B] text-ink-halo">
            {eSpec.name}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full border-[1.5px] text-[10px] font-display font-bold leading-none tracking-wider shadow-sm ${actionSealClass(
              selectedEnemyAction
            )}`}
          >
            {selectedEnemyAction ?? '-'}
          </span>
        </div>

        <div className="relative flex items-center justify-center">
          <motion.div
            animate={
              isRollingAnim
                ? { scaleX: [1, 0.72, 1.05, 0.8, 1], opacity: [0.35, 0.18, 0.38, 0.22, 0.35] }
                : { scaleX: 1, opacity: 0.38 }
            }
            transition={
              isRollingAnim
                ? { type: 'tween', duration: 0.36, ease: 'easeInOut', repeat: Infinity }
                : { duration: 0.2 }
            }
            className="absolute -bottom-2.5 w-15 sm:w-18 h-4 rounded-full bg-[#3B2D26]/50 blur-[2px]"
          />

          <motion.div
            key={`e-die-${isRollingAnim ? 'roll' : enemyRoll?.chosenFace}-${match.rerollState.enemyRerollsThisRound}`}
            initial={isRollingAnim ? { rotate: 0, y: 0, scale: 1 } : { rotate: 155, y: -22, scale: 0.74 }}
            animate={
              isRollingAnim
                ? {
                    rotate: [0, -90, -180, -270, -360],
                    y: [0, -14, 0, -9, 0],
                    scale: [1, 1.08, 0.96, 1.05, 1],
                  }
                : { rotate: 0, y: 0, scale: eWin ? 1.08 : 1 }
            }
            transition={
              isRollingAnim
                ? { type: 'tween', duration: 0.36, ease: 'easeInOut', repeat: Infinity }
                : { type: 'spring', stiffness: 360, damping: 20 }
            }
            className={`relative w-14 h-14 sm:w-17 sm:h-17 rounded-xl border-2 border-b-[5px] border-[#2C211B] flex items-center justify-center shadow-[0_8px_18px_rgba(44,33,27,0.32),inset_0_2px_0_rgba(255,255,255,0.3)] ${
              enemyRoll?.chosenFace === 'STAR'
                ? 'bg-gradient-to-b from-[#6CC49B] to-[#3F916C] text-[#FAF5E9]'
                : eWin
                ? 'bg-gradient-to-b from-[#DF6B57] to-[#B53D2E] text-[#FAF5E9]'
                : 'bg-gradient-to-b from-[#5A463B] to-[#3B2D26] text-[#FAF5E9]'
            }`}
          >
            <DieFaceEngraving
              face={enemyRoll?.chosenFace ?? null}
              isRolling={isRollingAnim}
              pipColor={enemyRoll?.chosenFace === 1 ? '#FCE6A6' : '#FAF5E9'}
            />
          </motion.div>
        </div>

        {enemyRoll && enemyRoll.faces.length > 1 && !isRollingAnim && (
          <span className="mt-2.5 text-[10px] font-mono-num font-bold text-[#8A560F] text-ink-halo">
            {enemyRoll.faces.map(formatDieFace).join(' / ')}
          </span>
        )}
      </div>
    </motion.div>
  );
}
