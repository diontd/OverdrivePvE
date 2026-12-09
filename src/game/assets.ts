import { CharacterId } from './types';

/**
 * Centralized registry of hand-painted watercolor & fine sepia-ink storybook artworks.
 * All paths resolve both in Vite dev and production builds via copy-unbundled-src-assets.
 */
export const RASTER_ASSETS = {
  titleKeyArt: '/src/assets/images/wc_title_storybook_1796839948093.jpg',
  arenaBattleground: '/src/assets/images/wc_arena_sanctuary_1796839947598.jpg',
  parchmentPaper: '/src/assets/images/wc_parchment_paper_1796839955447.jpg',
  // Legacy alias kept for safe imports
  obsidianTabletop: '/src/assets/images/wc_parchment_paper_1796839955447.jpg',
} as const;

export const FIGHTER_PORTRAIT_IMAGES: Record<CharacterId, string> = {
  kael: '/src/assets/images/wc_kael_fullbody_1796839953275.jpg',
  mira: '/src/assets/images/wc_mira_fullbody_1796839953559.jpg',
  vex: '/src/assets/images/wc_vex_fullbody_1796839953161.jpg',
};

export const FIGHTER_ACCENT_META: Record<
  CharacterId,
  {
    primary: string;
    washBg: string;
    ring: string;
    emblemBg: string;
    shortRole: string;
  }
> = {
  kael: {
    primary: '#C95240',
    washBg: '#F9E4DC',
    ring: 'rgba(201, 82, 64, 0.78)',
    emblemBg: '#4A241E',
    shortRole: 'Penyerang',
  },
  mira: {
    primary: '#3F7FA8',
    washBg: '#DCEBF5',
    ring: 'rgba(63, 127, 168, 0.78)',
    emblemBg: '#1D394D',
    shortRole: 'Benteng',
  },
  vex: {
    primary: '#7D4EA8',
    washBg: '#ECE0F7',
    ring: 'rgba(125, 78, 168, 0.78)',
    emblemBg: '#342048',
    shortRole: 'Taktisi',
  },
};
