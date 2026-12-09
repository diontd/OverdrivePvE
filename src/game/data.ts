import { CharacterId, CharacterSpec, ContingencyId, ContingencySpec, DieFace } from './types';

export const CHARACTERS: Record<CharacterId, CharacterSpec> = {
  kael: {
    id: 'kael',
    name: 'Kael',
    title: 'The Ashen Wolf Vanguard',
    role: 'Serigala Agresor · Risiko Tinggi',
    maxHp: 7,
    maxOd: 2,
    maxImmune: 1,
    startChips: 3,
    maxChipsSoft: 3,
    die: [1, 1, 5, 5, 6, 6],
    avgValue: '4.00',
    accentColor: '#FF2A54',
    secondaryColor: '#FFE600',
    skillName: 'Bloodlust',
    skillType: 'PASSIVE',
    skillSummary: 'Mendaratkan hit Tier 2+ langsung memulihkan +1 Tactical Chip gratis.',
    tacticalNote: '66.7% sisi dadu bernilai 5–6, namun 33.3% bernilai 1. Simpan Chip untuk Reroll angka 1.',
  },
  mira: {
    id: 'mira',
    name: 'Mira',
    title: 'The Iron Bear Bastion',
    role: 'Beruang Paladin · Pertahanan',
    maxHp: 10,
    maxOd: 2,
    maxImmune: 2,
    startChips: 4,
    maxChipsSoft: 4,
    die: [3, 3, 4, 4, 4, 5],
    avgValue: '3.83',
    accentColor: '#00E5FF',
    secondaryColor: '#FBBF24',
    skillName: 'Aegis Surge',
    skillType: 'ACTIVE',
    skillSummary: '1x per duel saat memilih Guard: pulihkan +1 HP dan panen +2 Tactical Chips.',
    tacticalNote: 'Dadu minimal 3 dan 2 slot Immune. Unggul dalam atrisi & panen Chip lewat Guard.',
  },
  vex: {
    id: 'vex',
    name: 'Vex',
    title: 'The Velvet Fox Rogue',
    role: 'Rubah Sabotase · Kontrol Tempo',
    maxHp: 8,
    maxOd: 2,
    maxImmune: 1,
    startChips: 5,
    maxChipsSoft: 5,
    die: [2, 2, 3, 5, 6, 'STAR'],
    avgValue: '3.60★',
    accentColor: '#D500F9',
    secondaryColor: '#B8FF00',
    skillName: 'Fate Rig',
    skillType: 'ACTIVE',
    skillSummary: '1x per duel: paksa sisi [★] aktif & ubah nilai dadu musuh ronde ini jadi 1.',
    tacticalNote: 'Modal 5 Chip untuk Scan & Reroll. Sisi [★] mencuri 1 Chip atau menebar Exposed.',
  },
};

export const CHARACTER_LIST: CharacterSpec[] = [
  CHARACTERS.kael,
  CHARACTERS.mira,
  CHARACTERS.vex,
];

export const CONTINGENCIES: Record<ContingencyId, ContingencySpec> = {
  mirror_trap: {
    id: 'mirror_trap',
    name: 'Mirror Trap',
    triggerLabel: 'Pemicu: Lawan Overdrive',
    effectSummary: 'Batalkan Overdrive lawan seketika dan pantulkan -2 HP langsung ke penyerang.',
    accentColor: '#FF2A54',
  },
  false_flag: {
    id: 'false_flag',
    name: 'False Flag',
    triggerLabel: 'Pemicu: Terkena Shattered',
    effectSummary: 'Abaikan penalti Shattered ronde ini dan langsung rebut Momentum (+1 Dadu).',
    accentColor: '#D500F9',
  },
  double_down: {
    id: 'double_down',
    name: 'Double Down',
    triggerLabel: 'Pemicu: Dadu Seri (Tie)',
    effectSummary: 'Menang adu dadu secara mutlak saat seri dan langsung timpakan Exposed ke musuh.',
    accentColor: '#FFE600',
  },
};

export const CONTINGENCY_LIST: ContingencySpec[] = [
  CONTINGENCIES.mirror_trap,
  CONTINGENCIES.false_flag,
  CONTINGENCIES.double_down,
];

export function formatDieFace(face: DieFace): string {
  return face === 'STAR' ? '★' : String(face);
}

export function dieFaceNumeric(face: DieFace): number {
  return face === 'STAR' ? 0 : face;
}
