import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimeCutInPayload } from '../game/narrative';
import { FighterAvatarSvg } from './FighterSprite';

interface AnimeCutInBannerProps {
  cutIn: AnimeCutInPayload | null;
}

/**
 * Dramatic diagonal anime character cut-in banner framed with warm antique gold & deep sepia ink.
 * Appears right after camera zoom-in and immediately before the attack lunge.
 */
export function AnimeCutInBanner({ cutIn }: AnimeCutInBannerProps) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  return (
    <AnimatePresence>
      {cutIn && (
        <motion.div
          key={cutIn.id}
          data-testid="anime-cutin-banner"
          aria-live="assertive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
        >
          {/* Warm espresso-sepia spotlight wash behind the slash ribbon */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 55% at 50% 50%, rgba(35, 26, 21, 0.25), rgba(35, 26, 21, 0.72) 100%)',
            }}
          />

          {/* Slanted horizontal anime cut-in strip */}
          <motion.div
            initial={{
              x: cutIn.side === 'player' ? '-105%' : '105%',
              skewY: cutIn.side === 'player' ? -2.6 : 2.6,
              scaleY: 0.76,
            }}
            animate={{
              x: '0%',
              skewY: cutIn.side === 'player' ? -1.8 : 1.8,
              scaleY: 1,
            }}
            exit={{
              x: cutIn.side === 'player' ? '105%' : '-105%',
              opacity: 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 26,
            }}
            className="relative w-[116vw] -mx-[8vw] h-[200px] sm:h-[268px] border-y-[3px] border-[#FAF5E9] shadow-[0_24px_60px_rgba(35,26,21,0.72)] overflow-hidden"
            style={{
              backgroundColor: '#231A15',
            }}
          >
            {!imgFailed[cutIn.id] ? (
              <motion.img
                src={cutIn.imageUrl}
                alt={`Ilustrasi aksi ${cutIn.characterName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed((prev) => ({ ...prev, [cutIn.id]: true }))}
                initial={{ scale: 1.15, x: cutIn.side === 'player' ? -20 : 20 }}
                animate={{ scale: 1.03, x: 0 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute inset-0 w-full h-full object-cover object-[50%_24%] ${
                  cutIn.side === 'enemy' ? '-scale-x-100' : ''
                }`}
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${cutIn.accentColor}44, #231A15 75%)`,
                }}
              >
                <FighterAvatarSvg
                  characterId={cutIn.characterId}
                  side={cutIn.side}
                  pose="attack"
                  size={190}
                  staticPreview
                />
              </div>
            )}

            {/* Measured warm espresso directional scrim for crisp Fraunces typography */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  cutIn.side === 'player'
                    ? 'linear-gradient(90deg, rgba(35,26,21,0.92) 0%, rgba(35,26,21,0.72) 38%, rgba(35,26,21,0.14) 66%, rgba(35,26,21,0.3) 100%)'
                    : 'linear-gradient(270deg, rgba(35,26,21,0.92) 0%, rgba(35,26,21,0.72) 38%, rgba(35,26,21,0.14) 66%, rgba(35,26,21,0.3) 100%)',
              }}
            />

            {/* Calligraphic kinetic speed lines */}
            <svg
              viewBox="0 0 1200 240"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-50 mix-blend-screen animate-cutin-streaks"
            >
              <line x1="-80" y1="20" x2="1280" y2="10" stroke="#F0C873" strokeWidth="2.8" />
              <line x1="-40" y1="36" x2="1240" y2="26" stroke="#FAF5E9" strokeWidth="1.2" />
              <line x1="-100" y1="210" x2="1260" y2="198" stroke="#F0C873" strokeWidth="3" />
              <line x1="120" y1="226" x2="1300" y2="216" stroke="#FAF5E9" strokeWidth="1.5" />
            </svg>

            {/* Typography Callout Zone */}
            <div
              className={`relative z-10 h-full max-w-5xl mx-auto px-10 sm:px-14 flex flex-col justify-center ${
                cutIn.side === 'player' ? 'items-start text-left' : 'items-end text-right'
              }`}
            >
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-display font-bold tracking-[0.16em] uppercase">
                <span className="text-[#F5D07E]">{cutIn.actionTag}</span>
                <span className="text-[#FAF5E9]/35">·</span>
                <span className="text-[#EAE0CC]">{cutIn.stakeLine}</span>
              </div>

              <motion.div
                initial={{ opacity: 0, x: cutIn.side === 'player' ? -28 : 28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08, duration: 0.22 }}
                className="font-display font-extrabold text-3xl sm:text-5xl text-[#FAF5E9] text-stroke-lg tracking-[0.04em] leading-none mt-1.5"
              >
                {cutIn.characterName.toUpperCase()}
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.24 }}
                className="mt-2 max-w-md sm:max-w-lg font-display font-semibold italic text-sm sm:text-lg leading-snug text-[#F5D07E] text-stroke-sm"
              >
                “{cutIn.cryText}”
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
