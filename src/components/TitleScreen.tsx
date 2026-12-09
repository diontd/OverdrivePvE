import { useState } from 'react';
import { BookOpen, Play, Settings } from 'lucide-react';
import { RASTER_ASSETS } from '../game/assets';
import { PlayerRecord } from '../game/types';

interface TitleScreenProps {
  record: PlayerRecord;
  onPlay: () => void;
  onQuickPlay: () => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
}

export function TitleScreen({
  record,
  onPlay,
  onOpenGuide,
  onOpenSettings,
}: TitleScreenProps) {
  const [bgFailed, setBgFailed] = useState(false);
  const totalMatches = record.wins + record.losses;

  return (
    <div className="relative z-20 flex flex-col justify-between h-full w-full p-6 sm:p-10 md:p-14 pointer-events-auto overflow-hidden bg-[#F4ECDC]">
      {/* Full-Bleed Hand-Painted Watercolor Crystal Sanctuary Key Art */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!bgFailed && (
          <img
            src={RASTER_ASSETS.titleKeyArt}
            alt="Gerbang batu pasir dan kristal bercat air Overdrive"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-[68%_50%] animate-sanctuary-drift"
          />
        )}
        {/* Soft warm cold-pressed cream wash on left 45% for crisp espresso-sepia ink legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(250,245,233,0.94) 0%, rgba(250,245,233,0.82) 38%, rgba(250,245,233,0.16) 66%, rgba(250,245,233,0) 100%), linear-gradient(180deg, rgba(250,245,233,0.35) 0%, rgba(250,245,233,0) 20%, rgba(250,245,233,0) 80%, rgba(242,232,213,0.55) 100%)',
          }}
        />
      </div>

      {/* Top Row: Quiet sepia ink record only when player has match history */}
      <div className="relative z-10 flex items-center justify-between min-h-[24px]">
        {totalMatches > 0 && (
          <div className="font-mono-num text-xs font-bold tracking-wide text-[#5A463B] text-ink-halo">
            {record.wins} Menang · {record.losses} Kalah
          </div>
        )}
      </div>

      {/* Main Left-Third Storybook Ink Title Lockup */}
      <div className="relative z-10 max-w-md my-auto">
        {/* Hand-Inked Botanical Kicker Flourish */}
        <div className="flex items-center gap-2.5 mb-2">
          <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true">
            <polygon points="7,1 13,7 7,13 1,7" fill="#B484DE" stroke="#3B2D26" strokeWidth="1.4" />
            <line x1="13" y1="7" x2="22" y2="7" stroke="#3B2D26" strokeWidth="1.4" />
          </svg>
          <span className="font-display italic font-semibold text-xs sm:text-sm tracking-[0.12em] text-[#6B4A38]">
            Kisah Duel Kristal
          </span>
        </div>

        {/* Custom Hand-Lettered Storybook Fraunces Wordmark */}
        <svg
          viewBox="0 0 430 96"
          className="w-full max-w-[390px] h-auto mb-2 overflow-visible"
          role="img"
          aria-label="OVERDRIVE"
        >
          {/* Warm terracotta watercolor ink offset shadow */}
          <text
            x="3"
            y="66"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="60"
            letterSpacing="2"
            fill="#D45B47"
            fillOpacity="0.24"
          >
            OVERDRIVE
          </text>
          <text
            x="0"
            y="63"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="800"
            fontSize="60"
            letterSpacing="2"
            fill="#2C211B"
          >
            OVERDRIVE
          </text>
          {/* Organic hand-drawn sepia underline flourish + pastel faceted crystal */}
          <path
            d="M 4 78 Q 130 73 266 79"
            fill="none"
            stroke="#3B2D26"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon
            points="282,71 290,79 282,87 274,79"
            fill="#6EC6D6"
            stroke="#3B2D26"
            strokeWidth="1.8"
          />
          <polygon
            points="300,74 305,79 300,84 295,79"
            fill="#D45B47"
            stroke="#3B2D26"
            strokeWidth="1.4"
          />
        </svg>

        <p className="text-sm sm:text-base font-semibold text-[#5A463B] tracking-wide mb-8 text-ink-halo">
          Duel Dadu & Strategi 1v1
        </p>

        {/* Clean 3-Action Hand-Crafted Storybook Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPlay}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full border-[2px] border-[#2C211B] bg-gradient-to-b from-[#DF6B57] to-[#C24B38] hover:from-[#E87865] hover:to-[#CF533F] text-[#FAF5E9] font-display font-bold text-base sm:text-lg tracking-[0.06em] seal-shadow transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current text-[#FCE6A6]" aria-hidden="true" />
            MULAI DUEL
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border-[1.75px] border-[#3B2D26] bg-[#FAF5E9]/92 hover:bg-[#F3E8D4] text-[#2C211B] font-bold text-sm tracking-wide seal-shadow transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#8352B2]" aria-hidden="true" />
            Panduan
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Pengaturan"
            title="Pengaturan"
            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full border-[1.75px] border-[#3B2D26]/70 bg-[#FAF5E9]/88 hover:bg-[#F3E8D4] text-[#4A3A31] hover:text-[#2C211B] font-semibold text-sm seal-shadow transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span className="sm:hidden">Pengaturan</span>
          </button>
        </div>
      </div>

      {/* Bottom Whisper */}
      <div className="relative z-10 text-xs font-semibold text-[#6E5B4E] tracking-wide">
        Tekan Enter untuk memulai
      </div>
    </div>
  );
}
