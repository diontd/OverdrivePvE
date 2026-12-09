import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface QuickGuideModalProps {
  onClose: () => void;
  onStartDuel: () => void;
}

const STEPS = [
  {
    kicker: 'Langkah 1 dari 4',
    title: 'Segitiga Aksi & Petunjuk Visual',
    body: 'Arahkan kursor pada 3 segel di bawah untuk melihat langsung dampak serangan di arena: ATTACK mengalahkan TRICK (-2 ♥), GUARD menahan ATTACK (+2 ◆ & +1 Dadu), dan TRICK memecah GUARD dengan status Shattered.',
    callout: 'Perhatikan garis lintasan di lantai gua dan kedipan bar HP musuh sebelum memilih.',
  },
  {
    kicker: 'Langkah 2 dari 4',
    title: 'Kristal Taktis (◆)',
    body: 'Gunakan kristal ◆ untuk 3 langkah penting: Reroll dadu (1◆), Scan segel jebakan musuh (1◆), atau membuka paksa tombol yang terkunci lewat Override (2◆).',
    callout: 'Panen kristal dari Guard yang berhasil, atau sedot langsung dari lawan dengan Trick.',
  },
  {
    kicker: 'Langkah 3 dari 4',
    title: 'Aturan Action Heat',
    body: 'Memakai aksi yang sama 2 ronde berturut-turut memunculkan tanda api lalu mengunci segel tersebut di ronde berikutnya. Ganti aksi untuk mendinginkannya, atau ketuk 2x untuk Override (2◆).',
    callout: 'Aura merah retak di bawah kaki musuh menandakan salah satu aksinya sedang terkunci.',
  },
  {
    kicker: 'Langkah 4 dari 4',
    title: 'Overdrive vs Immune',
    body: 'Saat benturan serangan terjadi, penyerang dapat memanggil Overdrive (-3 ♥, atau langsung K.O. jika target rentan) sementara pihak bertahan bisa memanggil Immune (0 ♥ mutlak).',
    callout: 'Saat HP tersisa ≤ 2, Last Stand otomatis aktif: +1 Dadu permanen & +1 kristal Overdrive.',
  },
];

export function QuickGuideModal({ onClose, onStartDuel }: QuickGuideModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const isLast = stepIdx === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C211B]/65 backdrop-blur-sm pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Bermain"
    >
      <div className="w-full max-w-lg parchment-card rounded-2xl p-6 text-[#2C211B]">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="font-display italic font-bold text-xs text-[#8A560F]">
              {step.kicker}
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-0.5 text-[#2C211B]">
              {step.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panduan"
            className="p-1.5 rounded-full border border-[#3B2D26]/40 bg-[#FAF5E9] hover:bg-[#EFE3CC] text-[#2C211B] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[#3B2D26] leading-relaxed mb-4">{step.body}</p>

        <div className="p-3.5 rounded-xl border border-[#8A560F]/35 bg-[#EFE3CC] text-xs font-bold text-[#6E450B] mb-5 leading-relaxed">
          {step.callout}
        </div>

        <div className="flex items-center gap-1.5 mb-5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors border border-[#3B2D26]/30 ${
                i <= stepIdx ? 'bg-[#D45B47]' : 'bg-[#E3D3B8]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1 px-4 py-2.5 rounded-full border-[1.5px] text-xs font-bold cursor-pointer ${
              stepIdx === 0
                ? 'bg-[#EFE3CC] border-[#4A3A31]/20 text-[#9A8B7E] cursor-not-allowed'
                : 'bg-[#FAF5E9] border-[#3B2D26] text-[#2C211B] hover:bg-[#EFE3CC]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Sebelumnya
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onStartDuel}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border-[1.75px] border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] font-display font-bold text-sm cursor-pointer seal-shadow"
            >
              MULAI DUEL
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-5 py-2.5 rounded-full border-[1.75px] border-[#2C211B] bg-[#D45B47] hover:bg-[#BE4A37] text-[#FAF5E9] font-display font-bold text-sm cursor-pointer seal-shadow"
            >
              Lanjut
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
