import { CHARACTERS, formatDieFace } from '../game/data';
import { CharacterId, DieFace } from '../game/types';

interface RiggedDieStripProps {
  characterId: CharacterId;
  activeFace?: DieFace | null;
  label?: string;
  compact?: boolean;
}

export function RiggedDieStrip({
  characterId,
  activeFace = null,
  label,
  compact = false,
}: RiggedDieStripProps) {
  const spec = CHARACTERS[characterId];
  let highlightedOnce = false;

  return (
    <div
      className="flex items-center gap-1.5 min-w-0"
      title={`Dadu ${spec.name} (Rata-rata ${spec.avgValue}): ${spec.tacticalNote}`}
    >
      {label && (
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#5A463B] whitespace-nowrap">
          {label}
        </span>
      )}
      <div className="flex items-center gap-0.5 sm:gap-1">
        {spec.die.map((face, idx) => {
          const isMatch = activeFace !== null && face === activeFace && !highlightedOnce;
          if (isMatch) highlightedOnce = true;
          const isStar = face === 'STAR';
          const isHigh = typeof face === 'number' && face >= 5;
          const isLow = typeof face === 'number' && face <= 1;

          return (
            <span
              key={idx}
              className={`inline-flex items-center justify-center font-mono-num font-bold border-[1.25px] rounded-[4px] transition-transform ${
                compact
                  ? 'w-[18px] h-[18px] sm:w-5 sm:h-5 text-[10px] sm:text-[11px]'
                  : 'w-6 h-6 text-xs'
              } ${
                isMatch
                  ? 'bg-[#D45B47] border-[#2C211B] text-[#FAF5E9] scale-110 shadow-sm'
                  : isStar
                  ? 'bg-[#E4F5EC] border-[#226B4A] text-[#1D5E41]'
                  : isHigh
                  ? 'bg-[#FBF0D6] border-[#8A560F]/70 text-[#2C211B]'
                  : isLow
                  ? 'bg-[#FBE4DF] border-[#B53D2E]/55 text-[#9C2F22]'
                  : 'bg-[#FAF5E9] border-[#4A3A31]/40 text-[#3B2D26]'
              }`}
            >
              {formatDieFace(face)}
            </span>
          );
        })}
      </div>
    </div>
  );
}
