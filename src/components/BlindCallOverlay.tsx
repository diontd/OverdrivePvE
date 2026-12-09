import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, ShieldCheck, Timer } from 'lucide-react';
import { CHARACTERS, formatDieFace } from '../game/data';
import { getBlindCallOptions } from '../game/engine';
import { MatchState } from '../game/types';

interface BlindCallOverlayProps {
  match: MatchState;
  timerEnabled: boolean;
  onSubmitBlindCall: (choice: { playerOverdrive: boolean; playerImmune: boolean }) => void;
}

export function BlindCallOverlay({
  match,
  timerEnabled,
  onSubmitBlindCall,
}: BlindCallOverlayProps) {
  const options = getBlindCallOptions(match);
  const [wantOverdrive, setWantOverdrive] = useState(false);
  const [wantImmune, setWantImmune] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(5);

  const isDualChoice = options.playerCanOverdrive && options.playerCanImmune;

  useEffect(() => {
    setWantOverdrive(false);
    setWantImmune(false);
    setSecondsLeft(5);
  }, [match.round]);

  useEffect(() => {
    if (!timerEnabled) return;
    if (secondsLeft <= 0) {
      onSubmitBlindCall({ playerOverdrive: wantOverdrive, playerImmune: wantImmune });
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timerEnabled, secondsLeft, wantOverdrive, wantImmune, onSubmitBlindCall]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (isDualChoice) {
        if (key === 'o') {
          e.preventDefault();
          setWantOverdrive((v) => !v);
        } else if (key === 'i') {
          e.preventDefault();
          setWantImmune((v) => !v);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onSubmitBlindCall({ playerOverdrive: wantOverdrive, playerImmune: wantImmune });
        }
        return;
      }

      if (options.playerCanOverdrive) {
        if (key === 'o') {
          e.preventDefault();
          onSubmitBlindCall({ playerOverdrive: true, playerImmune: false });
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onSubmitBlindCall({ playerOverdrive: false, playerImmune: false });
        }
        return;
      }

      if (options.playerCanImmune) {
        if (key === 'i') {
          e.preventDefault();
          onSubmitBlindCall({ playerOverdrive: false, playerImmune: true });
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onSubmitBlindCall({ playerOverdrive: false, playerImmune: false });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isDualChoice,
    onSubmitBlindCall,
    options.playerCanImmune,
    options.playerCanOverdrive,
    wantImmune,
    wantOverdrive,
  ]);

  const enemySpec = CHARACTERS[match.enemy.characterId];
  const playerVal = match.playerRoll ? formatDieFace(match.playerRoll.chosenFace) : '-';
  const enemyVal = match.enemyRoll ? formatDieFace(match.enemyRoll.chosenFace) : '-';

  const enemyThreatensCatastrophe =
    match.player.statuses.exposed || match.player.statuses.shattered;
  const playerThreatensCatastrophe =
    match.enemy.statuses.exposed || match.enemy.statuses.shattered;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C211B]/65 backdrop-blur-sm pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Fase 3 Blind Call"
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="relative w-full max-w-md parchment-card rounded-2xl p-5 text-[#2C211B]"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <div className="font-display italic font-bold text-xs text-[#9C2F22]">
              Taruhan Rahasia
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
              Blind Call
            </h2>
          </div>

          {timerEnabled && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#D45B47] border-[1.5px] border-[#2C211B] rounded-full font-mono-num font-bold text-sm text-[#FAF5E9]">
              <Timer className="w-3.5 h-3.5 text-[#FCE6A6]" aria-hidden="true" />
              {secondsLeft}s
            </div>
          )}
        </div>

        {/* Context Summary Strip */}
        <div className="flex items-center justify-between px-3 py-2 mb-4 bg-[#EFE3CC] border border-[#4A3A31]/35 rounded-xl text-xs text-[#3B2D26]">
          <span>
            Kamu: <strong className="text-[#2C211B]">{match.selectedPlayerAction}</strong> [{playerVal}]
          </span>
          <span className="text-[#B53D2E] font-display font-extrabold">VS</span>
          <span>
            {enemySpec.name}: <strong className="text-[#2C211B]">{match.selectedEnemyAction}</strong> [{enemyVal}]
          </span>
        </div>

        {/* Attacker Only: OVERDRIVE vs SIMPAN */}
        {!isDualChoice && options.playerCanOverdrive && (
          <div className="space-y-3">
            <p className="text-xs text-[#5A463B] leading-relaxed font-medium">
              {playerThreatensCatastrophe
                ? `${enemySpec.name} sedang rentan. Overdrive akan memicu Catastrophe (K.O.) bila tak ditahan Immune.`
                : `Pakai 1 kristal Overdrive (${match.player.od}/${match.player.maxOd}) untuk meningkatkan serangan ke -3 HP?`}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSubmitBlindCall({ playerOverdrive: true, playerImmune: false })}
                className="relative flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-2xl border-[2px] border-[#2C211B] bg-gradient-to-b from-[#DF6B57] to-[#BE4432] hover:from-[#EA7965] hover:to-[#CD4F3C] text-[#FAF5E9] cursor-pointer transition-all hover:-translate-y-0.5 seal-shadow"
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-[#2C211B]/25 text-[10px] font-mono-num font-bold">
                  O
                </span>
                <Flame className="w-6 h-6 text-[#FCE6A6]" aria-hidden="true" />
                <span className="font-display font-extrabold text-base tracking-wide">OVERDRIVE</span>
                <span className="text-[11px] text-[#FFF4E0] text-center font-semibold">
                  {playerThreatensCatastrophe ? 'Catastrophe K.O.' : 'Serangan -3 ♥'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSubmitBlindCall({ playerOverdrive: false, playerImmune: false })}
                className="relative flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-2xl border-[1.75px] border-[#4A3A31]/55 bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] cursor-pointer transition-all hover:-translate-y-0.5"
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-[#4A3A31]/12 text-[10px] font-mono-num font-bold text-[#5A463B]">
                  Space
                </span>
                <span className="font-display font-extrabold text-base tracking-wide">SIMPAN</span>
                <span className="text-[11px] text-[#5A463B] text-center font-medium">
                  Serangan Normal
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Defender Only: IMMUNE vs TERIMA */}
        {!isDualChoice && options.playerCanImmune && (
          <div className="space-y-3">
            <p className="text-xs text-[#5A463B] leading-relaxed font-medium">
              {enemyThreatensCatastrophe
                ? `Waspada — kamu sedang rentan. Jika ${enemySpec.name} memanggil Overdrive, kamu bisa langsung K.O.`
                : `Pakai 1 kristal Immune (${match.player.immune}/${match.player.maxImmune}) untuk menahan total damage menjadi 0 ♥?`}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSubmitBlindCall({ playerOverdrive: false, playerImmune: true })}
                className="relative flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-2xl border-[2px] border-[#2C211B] bg-gradient-to-b from-[#63A2CE] to-[#3B77A3] hover:from-[#72B0DB] hover:to-[#4584B3] text-[#FAF5E9] cursor-pointer transition-all hover:-translate-y-0.5 seal-shadow"
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-[#2C211B]/25 text-[10px] font-mono-num font-bold">
                  I
                </span>
                <ShieldCheck className="w-6 h-6 text-[#E2F3FF]" aria-hidden="true" />
                <span className="font-display font-extrabold text-base tracking-wide">IMMUNE</span>
                <span className="text-[11px] text-[#E8F6FF] text-center font-semibold">
                  Blok Total (0 ♥)
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSubmitBlindCall({ playerOverdrive: false, playerImmune: false })}
                className="relative flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-2xl border-[1.75px] border-[#4A3A31]/55 bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] cursor-pointer transition-all hover:-translate-y-0.5"
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-[#4A3A31]/12 text-[10px] font-mono-num font-bold text-[#5A463B]">
                  Space
                </span>
                <span className="font-display font-extrabold text-base tracking-wide">TERIMA</span>
                <span className="text-[11px] text-[#5A463B] text-center font-medium">
                  Simpan Immune
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Dual Choice: Attack vs Attack */}
        {isDualChoice && (
          <div className="space-y-3">
            <p className="text-xs text-[#5A463B] leading-relaxed font-medium">
              Benturan Attack! Aktifkan Overdrive dan/atau Immune secara rahasia, lalu kunci keputusan.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={wantOverdrive}
                onClick={() => setWantOverdrive((v) => !v)}
                className={`relative flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-2xl border-[1.75px] transition-all cursor-pointer ${
                  wantOverdrive
                    ? 'bg-gradient-to-b from-[#DF6B57] to-[#BE4432] border-[#2C211B] text-[#FAF5E9] ring-2 ring-[#C9902E]'
                    : 'bg-[#FAF5E9] border-[#4A3A31]/40 text-[#2C211B] hover:bg-[#EFE3CC]'
                }`}
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-black/15 text-[10px] font-mono-num font-bold">
                  O
                </span>
                <Flame
                  className={`w-5 h-5 ${wantOverdrive ? 'text-[#FCE6A6]' : 'text-[#D45B47]'}`}
                  aria-hidden="true"
                />
                <span className="font-display font-extrabold text-sm">OVERDRIVE</span>
                <span className="text-[11px] opacity-85 font-semibold">
                  {wantOverdrive ? 'Aktif (-1 OD)' : `Simpan (${match.player.od})`}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={wantImmune}
                onClick={() => setWantImmune((v) => !v)}
                className={`relative flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-2xl border-[1.75px] transition-all cursor-pointer ${
                  wantImmune
                    ? 'bg-gradient-to-b from-[#63A2CE] to-[#3B77A3] border-[#2C211B] text-[#FAF5E9] ring-2 ring-[#C9902E]'
                    : 'bg-[#FAF5E9] border-[#4A3A31]/40 text-[#2C211B] hover:bg-[#EFE3CC]'
                }`}
              >
                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-black/15 text-[10px] font-mono-num font-bold">
                  I
                </span>
                <ShieldCheck
                  className={`w-5 h-5 ${wantImmune ? 'text-[#E2F3FF]' : 'text-[#4A89B8]'}`}
                  aria-hidden="true"
                />
                <span className="font-display font-extrabold text-sm">IMMUNE</span>
                <span className="text-[11px] opacity-85 font-semibold">
                  {wantImmune ? 'Aktif (-1 IM)' : `Simpan (${match.player.immune})`}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onSubmitBlindCall({
                  playerOverdrive: wantOverdrive,
                  playerImmune: wantImmune,
                })
              }
              className="w-full py-3 rounded-full border-[2px] border-[#2C211B] bg-[#C9902E] hover:bg-[#B88022] text-[#FAF5E9] font-display font-bold text-sm tracking-wide cursor-pointer seal-shadow"
            >
              [Space] KUNCI KEPUTUSAN
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
