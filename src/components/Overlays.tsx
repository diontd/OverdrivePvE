import { Home, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { Difficulty, GameSettings } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onUpdateSettings,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C211B]/65 backdrop-blur-sm pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Game"
    >
      <div className="w-full max-w-sm parchment-card rounded-2xl p-5 text-[#2C211B]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-extrabold text-xl tracking-wide">Pengaturan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pengaturan"
            className="p-1.5 rounded-full border border-[#3B2D26]/40 bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Audio SFX */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">Efek Suara</div>
              <div className="text-xs text-[#6E5B4E]">Dadu, serangan & efek sinematik</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[1.5px] text-xs font-bold cursor-pointer whitespace-nowrap ${
                settings.soundEnabled
                  ? 'bg-[#3F916C] border-[#2C211B] text-[#FAF5E9]'
                  : 'bg-[#EFE3CC] border-[#4A3A31]/40 text-[#6E5B4E]'
              }`}
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Aktif
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Bisu
                </>
              )}
            </button>
          </div>

          {/* Blind Call Timer */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">Timer Blind Call</div>
              <div className="text-xs text-[#6E5B4E]">5 detik atau mode santai</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.blindCallTimerEnabled}
              onClick={() =>
                onUpdateSettings({ blindCallTimerEnabled: !settings.blindCallTimerEnabled })
              }
              className={`px-3 py-1.5 rounded-full border-[1.5px] text-xs font-bold cursor-pointer whitespace-nowrap ${
                settings.blindCallTimerEnabled
                  ? 'bg-[#C9902E] border-[#2C211B] text-[#FAF5E9]'
                  : 'bg-[#EFE3CC] border-[#4A3A31]/40 text-[#5A463B]'
              }`}
            >
              {settings.blindCallTimerEnabled ? '5 Detik' : 'Santai'}
            </button>
          </div>

          {/* Cinematic Roleplay Pace */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">Tempo Narasi</div>
              <div className="text-xs text-[#6E5B4E]">Zoom, cut-in & dialog cerita</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.cinematicPace === 'dramatic'}
              onClick={() =>
                onUpdateSettings({
                  cinematicPace: settings.cinematicPace === 'dramatic' ? 'fast' : 'dramatic',
                })
              }
              className={`px-3 py-1.5 rounded-full border-[1.5px] text-xs font-bold cursor-pointer whitespace-nowrap ${
                settings.cinematicPace === 'dramatic'
                  ? 'bg-[#D45B47] border-[#2C211B] text-[#FAF5E9]'
                  : 'bg-[#EFE3CC] border-[#4A3A31]/40 text-[#5A463B]'
              }`}
            >
              {settings.cinematicPace === 'dramatic' ? 'Sinematik' : 'Cepat'}
            </button>
          </div>

          {/* Difficulty */}
          <div>
            <div className="text-sm font-bold mb-1.5">Kesulitan AI</div>
            <div className="grid grid-cols-2 gap-2">
              {(['standard', 'brutal'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={settings.difficulty === d}
                  onClick={() => onUpdateSettings({ difficulty: d })}
                  className={`py-2 px-3 rounded-full border-[1.5px] text-xs font-bold cursor-pointer ${
                    settings.difficulty === d
                      ? d === 'brutal'
                        ? 'bg-[#D45B47] border-[#2C211B] text-[#FAF5E9]'
                        : 'bg-[#4A89B8] border-[#2C211B] text-[#FAF5E9]'
                      : 'bg-[#EFE3CC] border-[#4A3A31]/35 text-[#5A463B]'
                  }`}
                >
                  {d === 'standard' ? 'Standard' : 'Brutal AI'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-full border-[1.75px] border-[#2C211B] bg-[#3B2D26] hover:bg-[#2C211B] text-[#FAF5E9] font-display font-bold text-sm cursor-pointer seal-shadow"
        >
          SIMPAN
        </button>
      </div>
    </div>
  );
}

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onGoTitle: () => void;
}

export function PauseModal({
  onResume,
  onRestart,
  onOpenSettings,
  onGoTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C211B]/65 backdrop-blur-sm pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Game Dijeda"
    >
      <div className="w-full max-w-xs parchment-card rounded-2xl p-6 text-[#2C211B] text-center">
        <h2 className="font-display font-extrabold text-2xl tracking-wide mb-1">DIJEDA</h2>
        <p className="text-xs text-[#6E5B4E] mb-5">Tekan Esc untuk kembali</p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 py-3 rounded-full border-[1.75px] border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] font-display font-bold text-sm cursor-pointer seal-shadow"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            LANJUTKAN
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full border-[1.5px] border-[#3B2D26] bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#8A560F]" aria-hidden="true" />
            Ulang Duel
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="py-2.5 rounded-full border-[1.5px] border-[#4A3A31]/45 bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#3B2D26] font-bold text-sm cursor-pointer"
          >
            Pengaturan
          </button>
          <button
            type="button"
            onClick={onGoTitle}
            className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#4A3A31]/30 bg-[#EFE3CC] hover:bg-[#E3D3B8] text-[#5A463B] hover:text-[#2C211B] font-bold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}
