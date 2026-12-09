import { AnimatePresence, motion } from 'motion/react';

export interface ClashVfxEvent {
  id: string;
  kind:
    | 'slash-enemy'
    | 'slash-player'
    | 'guard-enemy'
    | 'guard-player'
    | 'shatter-enemy'
    | 'shatter-player'
    | 'overdrive';
}

interface ClashVfxLayerProps {
  vfx: ClashVfxEvent | null;
}

/**
 * Hand-Painted Watercolor Ink Burst & Calligraphic Combat VFX Overlay:
 * Inspired by dramatic storybook brush strokes, deep violet watercolor splashes,
 * terracotta ink slashes, and glacier-cerulean runic barriers.
 */
export function ClashVfxLayer({ vfx }: ClashVfxLayerProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {vfx && (
          <motion.div
            key={vfx.id}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1.06 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            {vfx.kind === 'overdrive' && (
              <svg viewBox="0 0 1000 560" preserveAspectRatio="none" className="w-full h-full">
                {/* Dramatic watercolor flame-gold brush arc */}
                <path
                  d="M 170 462 Q 490 250 826 84"
                  fill="none"
                  stroke="#D45B47"
                  strokeWidth="26"
                  strokeLinecap="round"
                  opacity="0.52"
                />
                <path
                  d="M 175 458 Q 490 250 822 86"
                  fill="none"
                  stroke="#E8B243"
                  strokeWidth="13"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                <path
                  d="M 180 456 Q 490 250 818 88"
                  fill="none"
                  stroke="#FFFDF5"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="812" cy="96" r="28" fill="#D45B47" fillOpacity="0.45" />
                <polygon points="750,104 834,76 778,158" fill="#E8B243" stroke="#2C211B" strokeWidth="2.5" />
              </svg>
            )}

            {(vfx.kind === 'slash-enemy' || vfx.kind === 'slash-player') && (
              <svg
                viewBox="0 0 180 180"
                className={`absolute w-44 h-44 sm:w-56 sm:h-56 ${
                  vfx.kind === 'slash-enemy'
                    ? 'right-[10%] sm:right-[18%] top-[2%] sm:top-[6%]'
                    : 'left-[10%] sm:left-[18%] bottom-[4%] sm:bottom-[8%]'
                }`}
              >
                {/* Ink splatter droplets */}
                <circle cx="42" cy="118" r="7" fill="#D45B47" opacity="0.72" />
                <circle cx="144" cy="48" r="9" fill="#2C211B" opacity="0.58" />
                <circle cx="118" cy="128" r="5" fill="#E8B243" opacity="0.85" />
                {/* Calligraphic brush slash */}
                <path
                  d="M 20 148 Q 82 66 158 24"
                  fill="none"
                  stroke="#2C211B"
                  strokeWidth="20"
                  strokeLinecap="round"
                  opacity="0.48"
                />
                <path
                  d="M 22 146 Q 82 68 156 26"
                  fill="none"
                  stroke="#D45B47"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                <path
                  d="M 26 142 Q 84 70 152 30"
                  fill="none"
                  stroke="#F7D57E"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 48 158 Q 100 94 166 56"
                  fill="none"
                  stroke="#FAF5E9"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </svg>
            )}

            {(vfx.kind === 'guard-enemy' || vfx.kind === 'guard-player') && (
              <svg
                viewBox="0 0 180 180"
                className={`absolute w-44 h-44 sm:w-52 sm:h-52 ${
                  vfx.kind === 'guard-enemy'
                    ? 'right-[11%] sm:right-[19%] top-[3%] sm:top-[7%]'
                    : 'left-[11%] sm:left-[19%] bottom-[4%] sm:bottom-[8%]'
                }`}
              >
                <polygon
                  points="90,14 156,52 156,128 90,166 24,128 24,52"
                  fill="#4A89B8"
                  fillOpacity="0.28"
                  stroke="#2C5E85"
                  strokeWidth="5.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="90,34 138,62 138,118 90,146 42,118 42,62"
                  fill="none"
                  stroke="#FAF5E9"
                  strokeWidth="3"
                  opacity="0.9"
                />
                <polygon
                  points="90,52 122,70 122,110 90,128 58,110 58,70"
                  fill="none"
                  stroke="#E8B243"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
              </svg>
            )}

            {/* Deep Violet Watercolor Ink Explosion (homage to reference video's Trick impact!) */}
            {(vfx.kind === 'shatter-enemy' || vfx.kind === 'shatter-player') && (
              <svg
                viewBox="0 0 180 180"
                className={`absolute w-48 h-48 sm:w-60 sm:h-60 ${
                  vfx.kind === 'shatter-enemy'
                    ? 'right-[9%] sm:right-[17%] top-[1%] sm:top-[5%]'
                    : 'left-[9%] sm:left-[17%] bottom-[3%] sm:bottom-[7%]'
                }`}
              >
                {/* Watercolor violet-ink bloom cloud */}
                <circle cx="90" cy="90" r="46" fill="#462266" fillOpacity="0.58" />
                <circle cx="66" cy="72" r="26" fill="#8352B2" fillOpacity="0.55" />
                <circle cx="116" cy="108" r="24" fill="#2C1B3D" fillOpacity="0.5" />
                <circle cx="122" cy="60" r="14" fill="#9B67CC" fillOpacity="0.6" />
                <circle cx="50" cy="118" r="12" fill="#462266" fillOpacity="0.65" />
                {/* Faceted flying crystal shards */}
                <polygon points="56,34 86,24 76,68" fill="#B484DE" stroke="#2C211B" strokeWidth="2.4" />
                <polygon points="110,28 144,54 104,76" fill="#6EC6D6" stroke="#2C211B" strokeWidth="2.4" />
                <polygon points="34,94 74,84 62,132" fill="#C9A2EB" stroke="#2C211B" strokeWidth="2.4" />
                <polygon points="116,96 154,116 112,148" fill="#8352B2" stroke="#2C211B" strokeWidth="2.4" />
                {/* White-hot crack flash */}
                <path
                  d="M 90 18 L 78 76 L 106 102 L 86 164"
                  fill="none"
                  stroke="#FAF5E9"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
