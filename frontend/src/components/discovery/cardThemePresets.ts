import { OpportunityType } from '../../types';

export type CardStyleId =
  | 'flat'
  | 'offset_pop'
  | 'grid_ribbon'
  | 'vector_wave'
  | 'poster_matte'
  | 'ink_doodles';

export interface CardStyleOption {
  id: CardStyleId;
  label: string;
  shortDesc: string;
}

export const CARD_STYLE_OPTIONS: CardStyleOption[] = [
  { id: 'flat', label: '0 · Current', shortDesc: 'Clean flat paper card' },
  { id: 'offset_pop', label: '1 · Offset Pop', shortDesc: 'Crisp black hard shadow + corner spark' },
  { id: 'grid_ribbon', label: '2 · Grid Ribbon', shortDesc: 'Clear graph grid + category ribbons' },
  { id: 'vector_wave', label: '3 · Wave Wash', shortDesc: 'Curved vector seam + pastel tint' },
  { id: 'poster_matte', label: '4 · Poster Matte', shortDesc: 'Colored banner frame + sticker stamp' },
  { id: 'ink_doodles', label: '5 · Ink Doodles', shortDesc: 'Crisp hairline + playful vector marks' },
];

export interface CategoryPlayfulPalette {
  solid: string;
  softWash: string;
  matteBg: string;
  inkText: string;
  stickerText: string;
  doodleColor: string;
  gridRgba: string;
}

export const CATEGORY_PLAYFUL_PALETTE: Record<OpportunityType, CategoryPlayfulPalette> = {
  hackathon: {
    solid: '#7C3AED',
    softWash: '#FAF6FF',
    matteBg: '#EFE6FF',
    inkText: '#3B0764',
    stickerText: 'Build Sprint',
    doodleColor: '#8B5CF6',
    gridRgba: 'rgba(124, 58, 237, 0.16)',
  },
  event: {
    solid: '#EA580C',
    softWash: '#FFF9F2',
    matteBg: '#FEF3C7',
    inkText: '#92400E',
    stickerText: 'Live Stage',
    doodleColor: '#F59E0B',
    gridRgba: 'rgba(234, 88, 12, 0.16)',
  },
  grant: {
    solid: '#059669',
    softWash: '#F2FCF7',
    matteBg: '#DCFCE7',
    inkText: '#065F46',
    stickerText: 'Non-Dilutive',
    doodleColor: '#10B981',
    gridRgba: 'rgba(5, 150, 105, 0.16)',
  },
  venture_hub: {
    solid: '#4F46E5',
    softWash: '#F5F6FF',
    matteBg: '#E0E7FF',
    inkText: '#3730A3',
    stickerText: 'Cohort Open',
    doodleColor: '#6366F1',
    gridRgba: 'rgba(79, 70, 229, 0.16)',
  },
};
