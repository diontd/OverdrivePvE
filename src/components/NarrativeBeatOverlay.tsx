import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, FastForward, Flame } from 'lucide-react';
import { FIGHTER_ACCENT_META, FIGHTER_PORTRAIT_IMAGES } from '../game/assets';
import { useTransparentCutout } from '../game/cutout';
import { NarrativeBeat } from '../game/narrative';
import { soundEngine } from '../game/sound';
import { CharacterId } from '../game/types';

interface NarrativeBeatOverlayProps {
  beat: NarrativeBeat | null;
  onComplete: () => void;
}

function CutoutSpeakerPortrait({
  characterId,
  flipped,
  speakerName,
}: {
  characterId: CharacterId;
  flipped: boolean;
  speakerName: string;
}) {
  const { cutoutSrc, ready } = useTransparentCutout(FIGHTER_PORTRAIT_IMAGES[characterId]);
  const accent = FIGHTER_ACCENT_META[characterId];
  return (
    <div
      className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-[1.75px] border-[#3B2D26] overflow-hidden shrink-0 self-center sm:self-auto flex items-end justify-center"
      style={{ backgroundColor: accent.washBg }}
    >
      <img
        src={cutoutSrc}
        alt={`Potret ${speakerName}`}
        referrerPolicy="no-referrer"
        className={`w-[106%] h-[106%] object-contain object-bottom ${
          !ready ? 'mix-blend-multiply' : ''
        } ${flipped ? '-scale-x-100' : ''}`}
      />
      <div className="absolute inset-x-0 bottom-0 px-2 py-0.5 bg-[#FAF5E9]/90 border-t border-[#3B2D26]/35 text-center">
        <span className="font-display font-extrabold text-[11px] text-[#2C211B] leading-none">
          {speakerName}
        </span>
      </div>
    </div>
  );
}

/**
 * Player-paced Storybook RPG Narrative & Dialogue Theatre Overlay
 * with dramatic espresso-sepia cinema letterbox bars and warm hand-inked parchment script box.
 */
export function NarrativeBeatOverlay({ beat, onComplete }: NarrativeBeatOverlayProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [revealedChars, setRevealedChars] = useState(0);

  useEffect(() => {
    setLineIndex(0);
    setRevealedChars(0);
  }, [beat?.id]);

  const currentLine = beat ? beat.lines[Math.min(lineIndex, beat.lines.length - 1)] : null;
  const fullTextLength = currentLine
    ? currentLine.narration.length + (currentLine.dialogue?.length ?? 0)
    : 0;
  const isTyping = revealedChars < fullTextLength;

  useEffect(() => {
    if (!beat || !currentLine) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealedChars(fullTextLength);
      return;
    }
    if (revealedChars >= fullTextLength) return;

    const timer = window.setTimeout(() => {
      setRevealedChars((c) => Math.min(fullTextLength, c + 7));
    }, 14);
    return () => window.clearTimeout(timer);
  }, [beat, currentLine, fullTextLength, revealedChars]);

  const handleAdvance = useCallback(() => {
    if (!beat || !currentLine) return;
    if (revealedChars < fullTextLength) {
      setRevealedChars(fullTextLength);
      soundEngine.playClick();
      return;
    }
    soundEngine.playNarrativeBlip();
    if (lineIndex + 1 < beat.lines.length) {
      setLineIndex((i) => i + 1);
      setRevealedChars(0);
    } else {
      onComplete();
    }
  }, [beat, currentLine, fullTextLength, lineIndex, onComplete, revealedChars]);

  const handleSkip = useCallback(() => {
    soundEngine.playClick();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!beat) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleAdvance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [beat, handleAdvance, handleSkip]);

  if (!beat || !currentLine) return null;

  const narrationShown = currentLine.narration.slice(0, revealedChars);
  const dialogueOffset = Math.max(0, revealedChars - currentLine.narration.length);
  const dialogueShown = currentLine.dialogue
    ? currentLine.dialogue.slice(0, dialogueOffset)
    : '';

  const isLastLine = lineIndex + 1 >= beat.lines.length;

  const ctaLabel = isTyping
    ? 'Tampilkan'
    : !isLastLine
    ? 'Lanjutkan'
    : beat.kind === 'prologue'
    ? 'Masuk Arena'
    : beat.kind === 'match_climax'
    ? 'Lihat Hasil'
    : 'Kembali ke Duel';

  return (
    <AnimatePresence>
      <motion.div
        key={beat.id}
        data-testid="narrative-beat-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={`${beat.chapterTag}: ${beat.title}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-45 flex flex-col justify-between pointer-events-auto"
      >
        {/* Top Espresso-Sepia Cinema Letterbox Bar */}
        <motion.div
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-9 sm:h-11 bg-[#231A15] border-b border-[#C9902E]/40 flex items-center justify-between px-4 sm:px-6 shrink-0"
        >
          <div className="flex items-center gap-2 text-[11px] font-display font-bold tracking-[0.14em] uppercase truncate">
            <span className="text-[#F0C873]">{beat.chapterTag}</span>
            <span className="text-[#FAF5E9]/30">·</span>
            <span className="text-[#FAF5E9] truncate">{beat.title}</span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9CEBE] hover:text-[#FAF5E9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
            Lewati
          </button>
        </motion.div>

        {/* Middle Clear Viewing Window onto the Sunlit Cavern & Characters */}
        <div
          onClick={handleAdvance}
          className="flex-1 w-full bg-gradient-to-b from-[#231A15]/15 via-transparent to-[#231A15]/45 cursor-pointer"
        />

        {/* Lower Warm Storybook Parchment Dialogue Box */}
        <motion.div
          initial={{ y: 32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="w-full bg-[#231A15]/95 border-t border-[#C9902E]/35 px-3 sm:px-6 pt-3 pb-4 sm:pb-5 shrink-0"
        >
          <div className="max-w-3xl mx-auto parchment-card rounded-2xl overflow-hidden text-[#2C211B]">
            {/* Emotional Stake Strip */}
            <div className="flex items-center justify-between gap-2 px-4 py-1.5 bg-[#EFE3CC] border-b border-[#4A3A31]/25 text-[11px] font-bold">
              <div className="flex items-center gap-1.5 text-[#7A4B0C] truncate">
                <Flame className="w-3.5 h-3.5 shrink-0 text-[#D45B47]" aria-hidden="true" />
                <span className="truncate">{beat.stakeReminder}</span>
              </div>
              <span className="font-mono-num text-[#5A463B] whitespace-nowrap shrink-0">
                {lineIndex + 1} / {beat.lines.length}
              </span>
            </div>

            {/* Dialogue Content Area */}
            <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {currentLine.characterId && (
                <CutoutSpeakerPortrait
                  characterId={currentLine.characterId}
                  flipped={currentLine.side === 'enemy'}
                  speakerName={currentLine.speakerName}
                />
              )}

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                <div>
                  {!currentLine.characterId && (
                    <div className="font-display font-bold text-xs uppercase tracking-[0.14em] text-[#8A560F] mb-1">
                      {currentLine.speakerName}
                    </div>
                  )}
                  <p className="text-[13px] sm:text-[14px] text-[#3B2D26] font-medium leading-relaxed">
                    {narrationShown}
                  </p>
                  {currentLine.dialogue && dialogueShown.length > 0 && (
                    <p
                      className="mt-2 px-3.5 py-2 rounded-xl bg-[#FAF5E9] border border-[#4A3A31]/30 font-display font-semibold italic text-[13px] sm:text-[14px] leading-snug"
                      style={{
                        color:
                          currentLine.side === 'enemy'
                            ? '#9C2F22'
                            : currentLine.side === 'narrator'
                            ? '#7A4B0C'
                            : '#2C211B',
                      }}
                    >
                      {dialogueShown}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <span className="text-[11px] text-[#6E5B4E] hidden sm:inline">
                    Tekan Space atau klik untuk melanjutkan
                  </span>
                  <button
                    type="button"
                    onClick={handleAdvance}
                    className="ml-auto inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full border-[1.75px] border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] font-display font-bold text-xs sm:text-sm tracking-wide cursor-pointer whitespace-nowrap seal-shadow transition-all"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
