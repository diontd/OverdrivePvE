import { useEffect } from 'react';
import { RotateCcw, Trophy, Users } from 'lucide-react';
import { CHARACTERS } from '../game/data';
import { CHARACTER_STAKES } from '../game/narrative';
import { MatchState } from '../game/types';
import { FighterAvatarSvg } from './FighterSprite';

interface MatchEndModalProps {
  match: MatchState;
  onRematch: () => void;
  onChangeOpponent: () => void;
}

export function MatchEndModal({
  match,
  onRematch,
  onChangeOpponent,
}: MatchEndModalProps) {
  const isWin = match.winner === 'player';
  const isDraw = match.winner === 'draw';
  const durationSec = Math.max(
    1,
    Math.round(((match.stats.endedAt ?? Date.now()) - match.stats.startedAt) / 1000)
  );
  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;
  const blindEff =
    match.stats.playerBlindCallsMade > 0
      ? `${Math.round(
          (match.stats.playerBlindCallsSuccessful / match.stats.playerBlindCallsMade) * 100
        )}%`
      : '—';

  const enemySpec = CHARACTERS[match.enemy.characterId];
  const showcaseCharId = isWin ? match.player.characterId : match.enemy.characterId;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'r' || e.key === 'Enter') {
        e.preventDefault();
        onRematch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onRematch]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C211B]/65 backdrop-blur-sm pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isWin ? 'Kemenangan Duel' : isDraw ? 'Duel Seri' : 'Kekalahan Duel'}
    >
      <div className="w-full max-w-md parchment-card rounded-2xl p-6 text-[#2C211B] text-center">
        {/* Victor Full-Body Watercolor Showcase */}
        <div className="relative flex items-center justify-center mb-2">
          <div
            className={`absolute w-28 h-28 rounded-full opacity-35 blur-xl ${
              isWin ? 'bg-[#3F916C]' : isDraw ? 'bg-[#C9902E]' : 'bg-[#D45B47]'
            }`}
          />
          <FighterAvatarSvg
            characterId={showcaseCharId}
            side={isWin ? 'player' : 'enemy'}
            pose="idle"
            size={128}
            staticPreview
          />
          <div
            className={`absolute -bottom-1 right-[32%] inline-flex items-center justify-center w-8 h-8 rounded-full border-[1.75px] border-[#2C211B] shadow-md ${
              isWin
                ? 'bg-[#E5B24C] text-[#2C211B]'
                : isDraw
                ? 'bg-[#EFE3CC] text-[#7A4B0C]'
                : 'bg-[#D45B47] text-[#FAF5E9]'
            }`}
          >
            <Trophy className="w-4 h-4" aria-hidden="true" />
          </div>
        </div>

        <h2
          className={`font-display font-extrabold text-3xl tracking-[0.04em] ${
            isWin ? 'text-[#226B4A]' : isDraw ? 'text-[#8A560F]' : 'text-[#B53D2E]'
          }`}
        >
          {isWin ? 'KEMENANGAN' : isDraw ? 'SERI' : 'KEKALAHAN'}
        </h2>
        <p className="text-xs text-[#5A463B] font-medium mt-1">
          {isWin
            ? `Kamu menaklukkan ${enemySpec.name} dalam ${match.stats.roundsPlayed} ronde.`
            : isDraw
            ? `Kamu dan ${enemySpec.name} tumbang bersamaan di ronde ${match.stats.roundsPlayed}.`
            : `${enemySpec.name} memenangkan duel di ronde ${match.stats.roundsPlayed}.`}
        </p>

        {/* Stake Epilogue */}
        <div className="mt-3.5 mb-4 px-3.5 py-2.5 rounded-xl bg-[#EFE3CC] border border-[#4A3A31]/35 text-left">
          <div className="text-[10px] font-display font-bold uppercase tracking-[0.12em] text-[#8A560F]">
            {CHARACTER_STAKES[match.player.characterId].stakeTitle} ·{' '}
            {isWin ? 'Terselamatkan' : isDraw ? 'Terhenti' : 'Runtuh'}
          </div>
          <p className="text-xs text-[#3B2D26] leading-relaxed mt-1">
            {isWin
              ? CHARACTER_STAKES[match.player.characterId].victoryEpilogue
              : isDraw
              ? 'Kedua sumpah terhenti bersamaan di atas lantai gua yang retak.'
              : CHARACTER_STAKES[match.player.characterId].defeatEpilogue}
          </p>
        </div>

        {/* Compact Match Stats */}
        <div className="grid grid-cols-2 gap-2.5 mb-5 text-left">
          <div className="p-3 rounded-xl border border-[#4A3A31]/25 bg-[#FAF5E9]">
            <div className="text-[10px] uppercase tracking-wider text-[#6E5B4E] font-bold">
              Durasi & Ronde
            </div>
            <div className="font-mono-num font-bold text-base text-[#2C211B] mt-0.5">
              {mins}:{secs.toString().padStart(2, '0')} · R{match.stats.roundsPlayed}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#4A3A31]/25 bg-[#FAF5E9]">
            <div className="text-[10px] uppercase tracking-wider text-[#6E5B4E] font-bold">
              Total Damage
            </div>
            <div className="font-mono-num font-bold text-base text-[#B53D2E] mt-0.5">
              {match.stats.playerTotalDamage} DMG
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#4A3A31]/25 bg-[#FAF5E9]">
            <div className="text-[10px] uppercase tracking-wider text-[#6E5B4E] font-bold">
              Blind Call
            </div>
            <div className="font-mono-num font-bold text-base text-[#235D87] mt-0.5">
              {blindEff}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#4A3A31]/25 bg-[#FAF5E9]">
            <div className="text-[10px] uppercase tracking-wider text-[#6E5B4E] font-bold">
              Kristal ◆
            </div>
            <div className="font-mono-num font-bold text-base text-[#226B4A] mt-0.5">
              +{match.stats.playerChipsStolen} / -{match.stats.playerChipsSpent}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onRematch}
            className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full border-[2px] border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] font-display font-bold text-sm tracking-wide cursor-pointer whitespace-nowrap seal-shadow"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            ULANG DUEL
          </button>
          <button
            type="button"
            onClick={onChangeOpponent}
            className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full border-[1.75px] border-[#3B2D26] bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] font-display font-bold text-sm tracking-wide cursor-pointer whitespace-nowrap"
          >
            <Users className="w-4 h-4 text-[#8A560F]" aria-hidden="true" />
            GANTI LAWAN
          </button>
        </div>
      </div>
    </div>
  );
}
