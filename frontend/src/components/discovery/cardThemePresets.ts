import { OpportunityType } from '../../types';

export type CardStyleId =
  | 'flat'
  | 'split_flip'
  | 'bento_ticket'
  | 'hero_highlight'
  | 'canvas_swarm'
  | 'contrast_band'
  | 'poster_clean'
  | 'offset_pop'
  | 'grid_surface'
  | 'vector_wave'
  | 'poster_matte'
  | 'ink_doodles'
  | 'split_flip_bleed'
  | 'grid_surface_compact';

export interface CardStyleOption {
  id: CardStyleId;
  label: string;
  shortDesc: string;
}

export const CARD_STYLE_OPTIONS: CardStyleOption[] = [
  { id: 'flat', label: '0 · Current', shortDesc: 'Clean flat baseline card' },
  { id: 'split_flip', label: '1 · Split Flip', shortDesc: 'Literal inverted Bento Ticket (white top + color grid bottom)' },
  { id: 'bento_ticket', label: '2 · Bento Ticket', shortDesc: 'Bento grid header + scratchpad badge' },
  { id: 'hero_highlight', label: '3 · Highlights', shortDesc: 'Marker-swiped prize + vector underline' },
  { id: 'canvas_swarm', label: '4 · Swarm Canvas', shortDesc: 'Tilted pastel stack + live cursor host badge' },
  { id: 'contrast_band', label: '5 · Contrast Band', shortDesc: 'Crisp white card + solid black Moove footer' },
  { id: 'poster_clean', label: '6 · Poster Clean', shortDesc: 'Decluttered hierarchy + bold color callout' },
  { id: 'offset_pop', label: '7 · Offset Pop', shortDesc: 'Crisp black hard shadow + corner spark' },
  { id: 'grid_surface', label: '8 · Grid Surface', shortDesc: 'Congruent faint black notebook grid surface' },
  { id: 'vector_wave', label: '9 · Wave Wash', shortDesc: 'Curved vector wave seam + crisp white card' },
  { id: 'poster_matte', label: '10 · Poster Matte', shortDesc: 'Colored banner frame + tilted sticker stamp' },
  { id: 'ink_doodles', label: '11 · Ink Doodles', shortDesc: 'Crisp dark hairline + playful vector marks' },
  { id: 'split_flip_bleed', label: '12 · Split Full', shortDesc: 'Bento Ticket inverted + full-bleed photo bottom' },
  { id: 'grid_surface_compact', label: '13 · Grid Compact', shortDesc: 'Grid Surface sized to Bento Ticket height' },
];

export type HackathonColorSyncMode = 'match_underline' | 'match_bento' | 'swapped' | 'original';

export const PLANAR_CATEGORY_COLORS: Record<
  'hackathon' | 'event' | 'grant',
  { vectorColor: string; bentoColor: string }
> = {
  hackathon: { vectorColor: '#7C3AED', bentoColor: '#A31558' },
  event: { vectorColor: '#F59E0B', bentoColor: '#CE4A12' },
  grant: { vectorColor: '#10B981', bentoColor: '#097456' },
};

export interface HackathonColorSyncOption {
  id: HackathonColorSyncMode;
  label: string;
}

export const HACKATHON_COLOR_SYNC_OPTIONS: HackathonColorSyncOption[] = [
  { id: 'match_underline', label: 'Bento → Vector' },
  { id: 'match_bento', label: 'Vector → Bento' },
  { id: 'swapped', label: 'Swapped' },
  { id: 'original', label: 'Original' },
];

export function resolvePlanarColors(
  type: OpportunityType,
  mode: HackathonColorSyncMode
): { vectorColor: string; bentoColor: string } {
  const pair =
    type === 'hackathon' || type === 'event' || type === 'grant'
      ? PLANAR_CATEGORY_COLORS[type]
      : {
          vectorColor: CATEGORY_PLAYFUL_PALETTE[type].solid,
          bentoColor: CATEGORY_PLAYFUL_PALETTE[type].bentoBg,
        };

  if (mode === 'match_underline') {
    return { vectorColor: pair.vectorColor, bentoColor: pair.vectorColor };
  }
  if (mode === 'match_bento') {
    return { vectorColor: pair.bentoColor, bentoColor: pair.bentoColor };
  }
  if (mode === 'swapped') {
    return { vectorColor: pair.bentoColor, bentoColor: pair.vectorColor };
  }
  return pair;
}

export type BentoVectorStyleId =
  | 'claude_burst'
  | 'hand_star'
  | 'half_sunburst'
  | 'mix_alternating';

export interface BentoVectorOption {
  id: BentoVectorStyleId;
  label: string;
  shortDesc: string;
}

export const BENTO_VECTOR_OPTIONS: BentoVectorOption[] = [
  { id: 'hand_star', label: '1 · Star', shortDesc: 'Irregular 5-point hand-cut star' },
  { id: 'claude_burst', label: '2 · Burst', shortDesc: 'Organic multi-ray starburst' },
  { id: 'half_sunburst', label: '3 · Sunburst', shortDesc: 'Rising Chowdeck fan sunburst' },
  { id: 'mix_alternating', label: '4 · Mix (Alt)', shortDesc: 'Star → Burst → Sunburst across cards' },
];

export type BentoVectorColorPresetId =
  | 'current'
  | 'current_white_mid'
  | 'white_center'
  | 'pure_white'
  | 'high_contrast_pop'
  | 'lime_white_pop'
  | 'frosted_ice';

export interface BentoVectorColorOption {
  id: BentoVectorColorPresetId;
  label: string;
  shortDesc: string;
  perCategory: Partial<Record<OpportunityType, [string, string, string]>>;
  fallback: [string, string, string];
}

export const BENTO_VECTOR_COLOR_OPTIONS: BentoVectorColorOption[] = [
  {
    id: 'current',
    label: '1 · Current',
    shortDesc: 'Maintained pastel trio (Pink · Lavender · Sky)',
    perCategory: {},
    fallback: ['#F9A8D4', '#C4B9FE', '#7DD3FC'],
  },
  {
    id: 'current_white_mid',
    label: '2 · Current + White',
    shortDesc: 'Current trio with 2nd color on 1st shape and crisp white on 2nd (Lavender · White · Sky)',
    perCategory: {
      hackathon: ['#C4B9FE', '#FFFFFF', '#7DD3FC'],
      event: ['#A7F3D0', '#FFFFFF', '#FBCFE8'],
      grant: ['#A7F3D0', '#FFFFFF', '#FDE68A'],
      venture_hub: ['#A7F3D0', '#FFFFFF', '#F9A8D4'],
    },
    fallback: ['#C4B9FE', '#FFFFFF', '#7DD3FC'],
  },
  {
    id: 'white_center',
    label: '3 · White Center',
    shortDesc: 'Crisp white middle card flanked by high-contrast accents',
    perCategory: {
      hackathon: ['#FFC501', '#FFFFFF', '#A7F3D0'],
      event: ['#FEF08A', '#FFFFFF', '#E0F2FE'],
      grant: ['#FDE047', '#FFFFFF', '#FBCFE8'],
      venture_hub: ['#FFC501', '#FFFFFF', '#6EE7B7'],
    },
    fallback: ['#FFC501', '#FFFFFF', '#A7F3D0'],
  },
  {
    id: 'pure_white',
    label: '4 · Crisp White',
    shortDesc: 'Pure #FFFFFF across all cards for maximum editorial contrast',
    perCategory: {
      hackathon: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
      event: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
      grant: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
      venture_hub: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
    },
    fallback: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
  },
  {
    id: 'high_contrast_pop',
    label: '5 · Bright Pop',
    shortDesc: 'White + Canary + Electric Cyan tuned against dark card flaps',
    perCategory: {
      hackathon: ['#FFFFFF', '#FDE047', '#67E8F9'],
      event: ['#FFFFFF', '#FEF08A', '#A5F3FC'],
      grant: ['#FFFFFF', '#FDE047', '#F9A8D4'],
      venture_hub: ['#FFFFFF', '#FFC501', '#67E8F9'],
    },
    fallback: ['#FFFFFF', '#FDE047', '#67E8F9'],
  },
  {
    id: 'lime_white_pop',
    label: '6 · Lime & White',
    shortDesc: 'Electric lime + crisp white + gold for punchy contrast on plum & purple',
    perCategory: {
      hackathon: ['#D9F99D', '#FFFFFF', '#FDE047'],
      event: ['#FEF9C3', '#FFFFFF', '#D9F99D'],
      grant: ['#D9F99D', '#FFFFFF', '#FDE68A'],
      venture_hub: ['#BEF264', '#FFFFFF', '#A5F3FC'],
    },
    fallback: ['#D9F99D', '#FFFFFF', '#FDE047'],
  },
  {
    id: 'frosted_ice',
    label: '7 · Frosted White',
    shortDesc: 'Soft near-white tints (Ice · White · Cream) with high readability',
    perCategory: {
      hackathon: ['#E0F2FE', '#FFFFFF', '#FCE7F3'],
      event: ['#FEF9C3', '#FFFFFF', '#ECFDF5'],
      grant: ['#DCFCE7', '#FFFFFF', '#FEF9C3'],
      venture_hub: ['#E0E7FF', '#FFFFFF', '#D1FAE5'],
    },
    fallback: ['#E0F2FE', '#FFFFFF', '#FCE7F3'],
  },
];

export function resolveBentoVectorColors(
  type: OpportunityType,
  presetId: BentoVectorColorPresetId = 'current'
): [string, string, string] {
  if (presetId === 'current') {
    return (CATEGORY_PLAYFUL_PALETTE[type] || CATEGORY_PLAYFUL_PALETTE.hackathon).cornerVectorColors;
  }
  const preset = BENTO_VECTOR_COLOR_OPTIONS.find((opt) => opt.id === presetId);
  if (!preset) {
    return (CATEGORY_PLAYFUL_PALETTE[type] || CATEGORY_PLAYFUL_PALETTE.hackathon).cornerVectorColors;
  }
  return preset.perCategory[type] ?? preset.fallback;
}

export interface CategoryPlayfulPalette {
  solid: string;
  bentoBg: string;
  cornerVectorColors: [string, string, string];
  softWash: string;
  matteBg: string;
  inkText: string;
  stickerText: string;
  doodleColor: string;
}

export const CATEGORY_PLAYFUL_PALETTE: Record<OpportunityType, CategoryPlayfulPalette> = {
  hackathon: {
    solid: '#7C3AED',
    bentoBg: '#A31558',
    cornerVectorColors: ['#F9A8D4', '#C4B9FE', '#7DD3FC'],
    softWash: '#FAF6FF',
    matteBg: '#EFE6FF',
    inkText: '#3B0764',
    stickerText: 'Build Sprint',
    doodleColor: '#8B5CF6',
  },
  event: {
    solid: '#EA580C',
    bentoBg: '#CE4A12',
    cornerVectorColors: ['#FDE68A', '#A7F3D0', '#FBCFE8'],
    softWash: '#FFF9F2',
    matteBg: '#FEF3C7',
    inkText: '#92400E',
    stickerText: 'Live Stage',
    doodleColor: '#F59E0B',
  },
  grant: {
    solid: '#059669',
    bentoBg: '#097456',
    cornerVectorColors: ['#F9A8D4', '#A7F3D0', '#FDE68A'],
    softWash: '#F2FCF7',
    matteBg: '#DCFCE7',
    inkText: '#065F46',
    stickerText: 'Non-Dilutive',
    doodleColor: '#10B981',
  },
  venture_hub: {
    solid: '#4F46E5',
    bentoBg: '#463EB8',
    cornerVectorColors: ['#C4B9FE', '#A7F3D0', '#F9A8D4'],
    softWash: '#F5F6FF',
    matteBg: '#E0E7FF',
    inkText: '#3730A3',
    stickerText: 'Cohort Open',
    doodleColor: '#6366F1',
  },
};
