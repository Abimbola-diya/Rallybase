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

export type CardLayoutRhythmId =
  | 'baseline'
  | 'ruler_truncate'
  | 'structured_slots'
  | 'pill_bar'
  | 'full_prize_rows';

export interface CardLayoutRhythmOption {
  id: CardLayoutRhythmId;
  label: string;
  shortDesc: string;
}

export const CARD_LAYOUT_RHYTHM_OPTIONS: CardLayoutRhythmOption[] = [
  {
    id: 'baseline',
    label: '0 · Current',
    shortDesc: 'Current card text flow (for before/after comparison)',
  },
  {
    id: 'ruler_truncate',
    label: '1 · Ruler 1-Line',
    shortDesc: 'Fixed 2-line title & summary + strict 1-line organizer & prize',
  },
  {
    id: 'structured_slots',
    label: '2 · Fixed 2-Line Slots',
    shortDesc: 'Reserves 2 lines for organizer & prize so full text stays aligned',
  },
  {
    id: 'pill_bar',
    label: '3 · Surface Pill Bar',
    shortDesc: 'Aligned 1-line meta + summary + crisp #F4F4F6 prize/location bar',
  },
  {
    id: 'full_prize_rows',
    label: '4 · Full-Width Prize',
    shortDesc: 'Prize gets its own full 1-line row; location pairs cleanly with tags',
  },
];

export type CarouselCtaStyleId =
  | 'tight_inline'
  | 'stacked'
  | 'compact_pair'
  | 'pill_chip'
  | 'link_only';

export interface CarouselCtaStyleOption {
  id: CarouselCtaStyleId;
  label: string;
  shortDesc: string;
}

export const CAROUSEL_CTA_STYLE_OPTIONS: CarouselCtaStyleOption[] = [
  {
    id: 'tight_inline',
    label: '0 · Short 1-Liner',
    shortDesc: 'Same inline flow trimmed to ~5 words so it stays compact horizontally',
  },
  {
    id: 'stacked',
    label: '1 · Two-Line Stack',
    shortDesc: 'Cheeky lead above + colored link with small arrow underneath',
  },
  {
    id: 'compact_pair',
    label: '2 · Snappy Pair',
    shortDesc: 'Ultra-tight 2-word hook paired with colored log-in link & arrow',
  },
  {
    id: 'pill_chip',
    label: '3 · White Pill Chip',
    shortDesc: 'Clean white capsule badge balanced opposite the big circular buttons',
  },
  {
    id: 'link_only',
    label: '4 · Link Only',
    shortDesc: 'Minimal single colored link containing the full cheeky hook + arrow',
  },
];

export type AppFontId =
  | 'instrument_sans'
  | 'plus_jakarta'
  | 'pp_neue_montreal'
  | 'satoshi'
  | 'general_sans'
  | 'cabinet_grotesk';
export interface AppFontOption {
  id: AppFontId;
  label: string;
  shortDesc: string;
  cssFamily: string;
}

export const APP_FONT_OPTIONS: AppFontOption[] = [
  {
    id: 'instrument_sans',
    label: '1 · Current (Instrument)',
    shortDesc: 'Instrument Sans — current Rally default',
    cssFamily: '"Instrument Sans"',
  },
  {
    id: 'plus_jakarta',
    label: '2 · Chowdeck (Jakarta)',
    shortDesc: 'Plus Jakarta Sans (Chowdeck’s exact Plus Jakarta Display typeface)',
    cssFamily: '"Plus Jakarta Sans"',
  },
  {
    id: 'pp_neue_montreal',
    label: '3 · PP Neue Montreal',
    shortDesc: 'PP Neue Montreal — crisp Swiss grotesk brand typeface',
    cssFamily: '"PP Neue Montreal"',
  },
  {
    id: 'satoshi',
    label: '4 · Satoshi',
    shortDesc: 'Satoshi — modern geometric grotesk (curated addition)',
    cssFamily: '"Satoshi"',
  },
  {
    id: 'general_sans',
    label: '5 · General Sans',
    shortDesc: 'General Sans — clean humanist grotesk (curated addition)',
    cssFamily: '"General Sans"',
  },
  {
    id: 'cabinet_grotesk',
    label: '6 · Cabinet Grotesk',
    shortDesc: 'Cabinet Grotesk — bold playful editorial grotesk (curated addition)',
    cssFamily: '"Cabinet Grotesk"',
  },
];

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
    cornerVectorColors: ['#F9A8D4', '#FFFFFF', '#7DD3FC'],
    softWash: '#FAF6FF',
    matteBg: '#EFE6FF',
    inkText: '#3B0764',
    stickerText: 'Build Sprint',
    doodleColor: '#8B5CF6',
  },
  event: {
    solid: '#EA580C',
    bentoBg: '#CE4A12',
    cornerVectorColors: ['#FDE68A', '#FFFFFF', '#FBCFE8'],
    softWash: '#FFF9F2',
    matteBg: '#FEF3C7',
    inkText: '#92400E',
    stickerText: 'Live Stage',
    doodleColor: '#F59E0B',
  },
  grant: {
    solid: '#059669',
    bentoBg: '#097456',
    cornerVectorColors: ['#F9A8D4', '#FFFFFF', '#FDE68A'],
    softWash: '#F2FCF7',
    matteBg: '#DCFCE7',
    inkText: '#065F46',
    stickerText: 'Non-Dilutive',
    doodleColor: '#10B981',
  },
  venture_hub: {
    solid: '#4F46E5',
    bentoBg: '#463EB8',
    cornerVectorColors: ['#C4B9FE', '#FFFFFF', '#F9A8D4'],
    softWash: '#F5F6FF',
    matteBg: '#E0E7FF',
    inkText: '#3730A3',
    stickerText: 'Cohort Open',
    doodleColor: '#6366F1',
  },
};
