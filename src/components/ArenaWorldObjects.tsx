import { CONTINGENCIES } from '../game/data';
import { ActionType, ContingencyId } from '../game/types';

interface ArenaWorldObjectsProps {
  hoveredAction: ActionType | null;
  overheatMatch: boolean;
  playerContingency: ContingencyId;
  playerContingencyUsed: boolean;
  enemyContingency: ContingencyId;
  enemyContingencyRevealed: boolean;
  enemyContingencyUsed: boolean;
  isClashActive: boolean;
  showTrapTablets?: boolean;
  isTitleScreen?: boolean;
  canScanEnemy?: boolean;
  onScanEnemy?: () => void;
  /** Live visual consequence preview values projected along the battlefield arc */
  previewDamage?: number;
  previewFatal?: boolean;
}

function actionInkColor(action: ActionType | null): string {
  if (action === 'ATTACK') return '#D45B47';
  if (action === 'GUARD') return '#4A89B8';
  if (action === 'TRICK') return '#8352B2';
  return '#C9902E';
}

function TrapWaxGlyph({ id, revealed }: { id: ContingencyId; revealed: boolean }) {
  if (!revealed) {
    return (
      <g>
        {/* Sealed arcane eye rune */}
        <path
          d="M11 22 Q22 12 33 22 Q22 32 11 22 Z"
          fill="#EDE0F7"
          stroke="#4A2F63"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="22" r="3.6" fill="#8352B2" stroke="#2C211B" strokeWidth="1.2" />
      </g>
    );
  }
  if (id === 'mirror_trap') {
    return (
      <g>
        <polygon
          points="22,9 33,22 22,35 11,22"
          fill="#F9E4DC"
          stroke="#B53D2E"
          strokeWidth="2"
        />
        <path
          d="M16 22 H28 M23 17 L28 22 L23 27"
          stroke="#2C211B"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (id === 'false_flag') {
    return (
      <g>
        <path
          d="M15 33 V11 L30 16 L15 22"
          fill="#DFF3E9"
          stroke="#2A7552"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  return (
    <g>
      <rect
        x="12"
        y="13"
        width="12"
        height="12"
        rx="2"
        fill="#FAF5E9"
        stroke="#8F5D14"
        strokeWidth="2"
      />
      <rect
        x="20"
        y="19"
        width="12"
        height="12"
        rx="2"
        fill="#F7E3BA"
        stroke="#8F5D14"
        strokeWidth="2"
      />
    </g>
  );
}

/**
 * Diegetic Watercolor & Sepia-Ink Visual Consequence Layer:
 * Projects wordless tactical consequence arcs directly across the sunlit cavern floor when hovering
 * ATTACK (crimson slash trajectory + damage crest), GUARD (cerulean deflection arc + crystal gain),
 * or TRICK (violet crystal-siphon stream + shatter cue), plus hand-inked ground Trap Wax Seals.
 */
export function ArenaWorldObjects({
  hoveredAction,
  playerContingency,
  playerContingencyUsed,
  enemyContingency,
  enemyContingencyRevealed,
  enemyContingencyUsed,
  isClashActive,
  showTrapTablets = true,
  isTitleScreen = false,
  canScanEnemy = false,
  onScanEnemy,
  previewDamage = 2,
  previewFatal = false,
}: ArenaWorldObjectsProps) {
  if (isTitleScreen) return null;

  const inkColor = actionInkColor(hoveredAction);
  const pContShort = CONTINGENCIES[playerContingency].name.split(' ')[0].toUpperCase();
  const eContShort = enemyContingencyRevealed
    ? CONTINGENCIES[enemyContingency].name.split(' ')[0].toUpperCase()
    : 'TERSEGEL';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none z-[6]">
      {/* 1. WORDLESS VISUAL CONSEQUENCE ARCS ON THE STONE ARENA */}
      {(hoveredAction || isClashActive) && (
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wc-arc-grad" x1="25%" y1="68%" x2="72%" y2="28%">
              <stop offset="0%" stopColor={inkColor} stopOpacity="0.22" />
              <stop offset="50%" stopColor={inkColor} stopOpacity="0.88" />
              <stop offset="100%" stopColor={inkColor} stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Ground compass halo */}
          <ellipse
            cx="500"
            cy="286"
            rx="174"
            ry="104"
            fill="none"
            stroke={inkColor}
            strokeWidth={isClashActive ? '3.5' : '2.2'}
            strokeDasharray="14 10"
            opacity={isClashActive ? 0.56 : 0.42}
            className="animate-ring-march"
          />

          {/* ATTACK Visual Consequence: Sweeping Crimson Slash Arc -> Enemy */}
          {hoveredAction === 'ATTACK' && !isClashActive && (
            <g data-testid="visual-cue-attack">
              <path
                d="M 334 346 Q 492 262 652 198"
                fill="none"
                stroke="#D45B47"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.22"
              />
              <path
                d="M 334 346 Q 492 262 652 198"
                fill="none"
                stroke="url(#wc-arc-grad)"
                strokeWidth="4.2"
                strokeDasharray="12 8"
                strokeLinecap="round"
                className="animate-cue-dash-flow"
              />
              {/* Arrowhead slash tip */}
              <polygon
                points="664,192 642,192 650,210"
                fill="#D45B47"
                stroke="#2C211B"
                strokeWidth="1.6"
              />
            </g>
          )}

          {/* GUARD Visual Consequence: Cerulean Deflection Arc + Counter Gain */}
          {hoveredAction === 'GUARD' && !isClashActive && (
            <g data-testid="visual-cue-guard">
              {/* Incoming enemy strike deflected away */}
              <path
                d="M 642 204 Q 515 266 436 304"
                fill="none"
                stroke="#D45B47"
                strokeWidth="3"
                strokeDasharray="6 7"
                opacity="0.65"
              />
              {/* Cerulean shield wall arc */}
              <path
                d="M 412 246 Q 456 310 404 374"
                fill="none"
                stroke="#4A89B8"
                strokeWidth="10"
                strokeLinecap="round"
                opacity="0.28"
              />
              <path
                d="M 412 246 Q 456 310 404 374"
                fill="none"
                stroke="#3572A0"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              {/* Deflected bounce line */}
              <path
                d="M 436 304 Q 478 242 518 192"
                fill="none"
                stroke="#4A89B8"
                strokeWidth="3"
                strokeDasharray="8 6"
                className="animate-cue-dash-flow"
              />
            </g>
          )}

          {/* TRICK Visual Consequence: Violet Crystal-Siphon Stream from Enemy -> Player */}
          {hoveredAction === 'TRICK' && !isClashActive && (
            <g data-testid="visual-cue-trick">
              <path
                d="M 652 202 Q 505 292 346 342"
                fill="none"
                stroke="#8352B2"
                strokeWidth="11"
                strokeLinecap="round"
                opacity="0.22"
              />
              <path
                d="M 652 202 Q 505 292 346 342"
                fill="none"
                stroke="#8352B2"
                strokeWidth="4"
                strokeDasharray="10 9"
                strokeLinecap="round"
                className="animate-cue-dash-flow"
              />
              {/* Siphoned floating crystals along the arc */}
              <polygon
                points="558,242 566,252 558,262 550,252"
                fill="#6EC6D6"
                stroke="#2C211B"
                strokeWidth="1.6"
              />
              <polygon
                points="434,296 442,306 434,316 426,306"
                fill="#3F916C"
                stroke="#2C211B"
                strokeWidth="1.6"
              />
              {/* Siphon arrow pointing back to player */}
              <polygon
                points="334,346 356,348 349,330"
                fill="#8352B2"
                stroke="#2C211B"
                strokeWidth="1.6"
              />
            </g>
          )}
        </svg>
      )}

      {/* Unstretched Aspect-Safe Visual Consequence Callout Crest along the Center Trajectory */}
      {hoveredAction && !isClashActive && (
        <div
          className="pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 z-10"
          aria-hidden="true"
        >
          {hoveredAction === 'ATTACK' && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FAF5E9] border-[2px] border-[#3B2D26] seal-shadow font-display font-extrabold text-sm sm:text-base text-[#B53D2E] whitespace-nowrap">
              <span>{previewFatal ? 'K.O.!' : `-${previewDamage} ♥`}</span>
            </div>
          )}
          {hoveredAction === 'GUARD' && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FAF5E9] border-[2px] border-[#3B2D26] seal-shadow font-mono-num font-bold text-xs sm:text-sm text-[#235D87] whitespace-nowrap">
              <span>0 ♥</span>
              <span className="text-[#3B2D26]/30">·</span>
              <span className="text-[#226B4A]">+2 ◆</span>
            </div>
          )}
          {hoveredAction === 'TRICK' && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FAF5E9] border-[2px] border-[#3B2D26] seal-shadow font-mono-num font-bold text-xs sm:text-sm text-[#663596] whitespace-nowrap">
              <span>SHATTER</span>
              <span className="text-[#3B2D26]/30">·</span>
              <span className="text-[#226B4A]">+2 ◆</span>
            </div>
          )}
        </div>
      )}

      {/* 2. HAND-INKED PARCHMENT & WAX TRAP SEALS ON THE CAVERN FLOOR */}
      {showTrapTablets && (
        <>
          {/* Player Ground Trap Wax Seal */}
          <div
            className={`hidden md:flex flex-col items-center absolute left-[13%] top-[42%] transition-opacity duration-300 ${
              playerContingencyUsed ? 'opacity-35' : 'opacity-95'
            }`}
          >
            <div className="relative flex flex-col items-center">
              <div className="w-10 h-2.5 rounded-full bg-[#3B2D26]/30 blur-[2px] -mb-2 translate-y-9" />
              <svg viewBox="0 0 44 44" className="w-11 h-11 drop-shadow-[0_4px_8px_rgba(44,33,27,0.28)]">
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="#FAF5E9"
                  stroke={playerContingencyUsed ? '#9C8E81' : '#3B2D26'}
                  strokeWidth="2"
                />
                <circle
                  cx="22"
                  cy="22"
                  r="15.5"
                  fill="none"
                  stroke={playerContingencyUsed ? '#C4B7A8' : '#C9902E'}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <TrapWaxGlyph id={playerContingency} revealed={!playerContingencyUsed} />
              </svg>
              <span className="mt-1 px-2 py-0.5 rounded-sm bg-[#FAF5E9]/92 border border-[#3B2D26]/55 text-[9px] font-display font-bold tracking-[0.1em] text-[#2C211B] whitespace-nowrap">
                {playerContingencyUsed ? 'TERPAKAI' : pContShort}
              </span>
            </div>
          </div>

          {/* Enemy Ground Trap Wax Seal — Interactive Scan (1◆) when legal */}
          {canScanEnemy && onScanEnemy ? (
            <button
              type="button"
              onClick={onScanEnemy}
              aria-label="Scan Jebakan Musuh di Arena seharga 1 Tactical Chip"
              title="Klik untuk Scan Jebakan musuh (1◆) [S]"
              className="pointer-events-auto hidden md:flex flex-col items-center absolute right-[13%] top-[40%] group cursor-pointer transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8352B2] rounded-full"
            >
              <div className="relative flex flex-col items-center">
                <div className="w-10 h-2.5 rounded-full bg-[#3B2D26]/30 blur-[2px] -mb-2 translate-y-9" />
                <svg
                  viewBox="0 0 44 44"
                  className="w-11 h-11 drop-shadow-[0_4px_10px_rgba(131,82,178,0.42)] animate-crystal-float"
                >
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    fill="#F3EAFA"
                    stroke="#4A2F63"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="15.5"
                    fill="none"
                    stroke="#8352B2"
                    strokeWidth="1.4"
                    strokeDasharray="4 2"
                  />
                  <TrapWaxGlyph id={enemyContingency} revealed={false} />
                </svg>
                <span className="mt-1 px-2 py-0.5 rounded-sm bg-[#F3EAFA] border border-[#4A2F63] text-[9px] font-display font-bold tracking-[0.1em] text-[#4A2F63] group-hover:bg-[#8352B2] group-hover:text-[#FAF5E9] whitespace-nowrap transition-colors">
                  SCAN · 1◆
                </span>
              </div>
            </button>
          ) : (
            <div
              className={`hidden md:flex flex-col items-center absolute right-[13%] top-[40%] transition-opacity duration-300 ${
                enemyContingencyUsed ? 'opacity-35' : 'opacity-95'
              }`}
            >
              <div className="relative flex flex-col items-center">
                <div className="w-10 h-2.5 rounded-full bg-[#3B2D26]/30 blur-[2px] -mb-2 translate-y-9" />
                <svg viewBox="0 0 44 44" className="w-11 h-11 drop-shadow-[0_4px_8px_rgba(44,33,27,0.28)]">
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    fill={enemyContingencyRevealed ? '#F9E4DC' : '#F3EAFA'}
                    stroke={
                      enemyContingencyUsed
                        ? '#9C8E81'
                        : enemyContingencyRevealed
                        ? '#B53D2E'
                        : '#4A2F63'
                    }
                    strokeWidth="2"
                  />
                  <TrapWaxGlyph id={enemyContingency} revealed={enemyContingencyRevealed} />
                </svg>
                <span
                  className={`mt-1 px-2 py-0.5 rounded-sm bg-[#FAF5E9]/92 border border-[#3B2D26]/50 text-[9px] font-display font-bold tracking-[0.1em] whitespace-nowrap ${
                    enemyContingencyUsed
                      ? 'text-[#7A6A5E]'
                      : enemyContingencyRevealed
                      ? 'text-[#B53D2E]'
                      : 'text-[#59337C]'
                  }`}
                >
                  {enemyContingencyUsed ? 'HANGUS' : eContShort}
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
