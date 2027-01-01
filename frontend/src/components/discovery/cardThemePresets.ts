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
  | 'none'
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
  { id: 'none', label: '0 · None', shortDesc: 'No corner vector mark' },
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

export type CardHeroStyleId =
  | 'current'
  | 'photo_bento_band'
  | 'scrim_cover'
  | 'editorial_clean'
  | 'framed_banner'
  | 'notch_cutout'
  | 'duotone_grid'
  | 'rounded_inset';

export interface CardHeroStyleOption {
  id: CardHeroStyleId;
  label: string;
  shortDesc: string;
}

export const CARD_HERO_STYLE_OPTIONS: CardHeroStyleOption[] = [
  {
    id: 'current',
    label: '0 · Current (64px)',
    shortDesc: 'Small 64×64 thumbnail inside the colored bento grid flap',
  },
  {
    id: 'photo_bento_band',
    label: '1 · Photo + Bento Band',
    shortDesc: 'Full-width top photo above a crisp colored bento grid title band & vector',
  },
  {
    id: 'scrim_cover',
    label: '2 · Color Scrim Cover',
    shortDesc: 'Full-width photo with directional bento color scrim, grid lines & floating vector',
  },
  {
    id: 'editorial_clean',
    label: '3 · Editorial Clean',
    shortDesc: 'Pure untinted top photo + pastel grid title strip & corner vector watermark',
  },
  {
    id: 'framed_banner',
    label: '4 · Framed Bento Banner',
    shortDesc: 'Colored bento grid frame holding a full-width rounded 16:9 cover banner',
  },
  {
    id: 'notch_cutout',
    label: '5 · Bento Folder Notch',
    shortDesc: 'Full-width photo with a colored bento folder tab tucked bottom-left for the title',
  },
  {
    id: 'duotone_grid',
    label: '6 · Duotone Poster',
    shortDesc: 'Bento-colored duotone blend photography + architectural grid & vector mark',
  },
  {
    id: 'rounded_inset',
    label: '7 · Full Top + Accent Bar',
    shortDesc: 'Full-width top photo over white card + crisp accented title bar',
  },
];

export type CardBorderStyleId = 'thick_2px' | 'hairline_1px' | 'borderless';

export interface CardBorderStyleOption {
  id: CardBorderStyleId;
  label: string;
}

export const CARD_BORDER_STYLE_OPTIONS: CardBorderStyleOption[] = [
  { id: 'thick_2px', label: '2px Current' },
  { id: 'hairline_1px', label: '1px Hairline' },
  { id: 'borderless', label: 'Borderless' },
];

export type CardCornerStyleId = 'square' | 'rounded';

export interface CardCornerStyleOption {
  id: CardCornerStyleId;
  label: string;
  shortDesc: string;
}

export const CARD_CORNER_STYLE_OPTIONS: CardCornerStyleOption[] = [
  {
    id: 'square',
    label: 'Square',
    shortDesc: 'Crisp 90° square card corners',
  },
  {
    id: 'rounded',
    label: 'Round',
    shortDesc: 'Soft rounded card corners',
  },
];

export type BentoCardVariantId =
  | 'flush_photo'
  | 'color_flap'
  | 'photo_bento_band'
  | 'split_bento_2col'
  | 'left_spine_rail'
  | 'title_first_grid'
  | 'asymmetric_5_7'
  | 'split_flip_bottom'
  | 'framed_bento_mat'
  | 'folder_notch'
  | 'swiss_4cell'
  | 'duotone_poster'
  | 'prize_hero_cell'
  | 'offset_hard_shadow'
  | 'notebook_grid'
  | 'editorial_twotone'
  | 'compact_strip'
  | 'index_ledger'
  | 'obsidian_header'
  | 'full_bleed_scrim';

export interface BentoCardVariantMeta {
  id: BentoCardVariantId;
  num: string;
  label: string;
  hint: string;
}

export const BENTO_CARD_VARIANTS: ReadonlyArray<BentoCardVariantMeta> = [
  {
    id: 'flush_photo',
    num: '01',
    label: 'Flush Photo',
    hint: 'Top full-bleed cover + middle accent-bar title strip + white details body',
  },
  {
    id: 'color_flap',
    num: '02',
    label: 'Color Flap',
    hint: 'Grid-textured colored bento header with 64px corner thumbnail + white ticket body',
  },
  {
    id: 'photo_bento_band',
    num: '03',
    label: 'Photo + Band',
    hint: 'Full-width top photo seated above a colored grid title band & vector mark',
  },
  {
    id: 'split_bento_2col',
    num: '04',
    label: 'Split 8/4',
    hint: 'Asymmetric 8-column photo left + 4-column colored bento prize & vector tile right',
  },
  {
    id: 'left_spine_rail',
    num: '05',
    label: 'Side Spine',
    hint: 'Vertical colored bento spine on the left edge beside stacked photo & details',
  },
  {
    id: 'title_first_grid',
    num: '06',
    label: 'Title First',
    hint: 'Title & corner vector pinned in top bento cell, photo in the middle, prize below',
  },
  {
    id: 'asymmetric_5_7',
    num: '07',
    label: 'Asym 5/7',
    hint: 'Compact 5-col photo tile paired beside a 7-col title & deadline cell on top',
  },
  {
    id: 'split_flip_bottom',
    num: '08',
    label: 'Split Flip',
    hint: 'Inverted bento ticket: white editorial body on top + colored grid flap at bottom',
  },
  {
    id: 'framed_bento_mat',
    num: '09',
    label: 'Framed Mat',
    hint: 'Colored grid bento frame mat holding an inset cover banner above white details',
  },
  {
    id: 'folder_notch',
    num: '10',
    label: 'Folder Notch',
    hint: 'Tall cover photo with a colored bento grid folder tab tucked bottom-left',
  },
  {
    id: 'swiss_4cell',
    num: '11',
    label: 'Swiss 4-Cell',
    hint: 'Architectural 1px black-divided 4-cell bento grid splitting photo, prize, & meta',
  },
  {
    id: 'duotone_poster',
    num: '12',
    label: 'Duotone Grid',
    hint: 'Bento-tinted duotone photography with grid overlay & white title inside the frame',
  },
  {
    id: 'prize_hero_cell',
    num: '13',
    label: 'Prize Tile',
    hint: 'Top bento row pairing a soft-tinted prize hero tile left with photo tile right',
  },
  {
    id: 'offset_hard_shadow',
    num: '14',
    label: 'Offset Pop',
    hint: 'Crisp 4px hard black offset shadow + yellow corner asterisk stamp & 2-col meta',
  },
  {
    id: 'notebook_grid',
    num: '15',
    label: 'Notebook Grid',
    hint: 'Subtle congruent graph-paper grid across the entire card + tinted prize tray',
  },
  {
    id: 'editorial_twotone',
    num: '16',
    label: 'Two-Tone',
    hint: 'Soft pastel wash header cell on top, mid cover band, crisp white action footer',
  },
  {
    id: 'compact_strip',
    num: '17',
    label: 'Slim Strip',
    hint: 'Slim 96px panoramic top strip + bold typography + 2-column Deadline/Location cells',
  },
  {
    id: 'index_ledger',
    num: '18',
    label: 'Index Ledger',
    hint: 'Editorial numbered bento index cell (01/02/03) + top-right photo + ledger rows',
  },
  {
    id: 'obsidian_header',
    num: '19',
    label: 'Black Slab',
    hint: 'High-contrast solid #09090B black top title & prize slab above photo & details',
  },
  {
    id: 'full_bleed_scrim',
    num: '20',
    label: 'Full Bleed',
    hint: 'Tall immersive photo with dark scrim holding title & prize + compact bottom bar',
  },
];

export type MetaRowVariantId =
  | 'square_pip'
  | 'clean_text'
  | 'clock_icon'
  | 'soft_tag'
  | 'bordered_stamp'
  | 'split_2cell'
  | 'stacked_2line'
  | 'dark_chip'
  | 'accent_rule'
  | 'slash_ledger';

export interface MetaRowVariantMeta {
  id: MetaRowVariantId;
  num: string;
  label: string;
  hint: string;
}

export const META_ROW_VARIANTS: ReadonlyArray<MetaRowVariantMeta> = [
  {
    id: 'square_pip',
    num: '01',
    label: 'Square Pip',
    hint: 'Sharp 8px square urgency pip without the thick round ring',
  },
  {
    id: 'clean_text',
    num: '02',
    label: 'Clean Text',
    hint: 'Zero icon noise — pure typography for format, organizer, and deadline',
  },
  {
    id: 'clock_icon',
    num: '03',
    label: 'Clock Icon',
    hint: 'Minimal outline clock icon matching the black location pin below',
  },
  {
    id: 'soft_tag',
    num: '04',
    label: 'Soft Tag',
    hint: 'Subtle square-cornered tinted urgency badge around the deadline',
  },
  {
    id: 'bordered_stamp',
    num: '05',
    label: '1px Stamp',
    hint: 'Crisp 1px black rectangular deadline stamp matching the bento grid',
  },
  {
    id: 'split_2cell',
    num: '06',
    label: 'Split Cell',
    hint: '1px bordered 2-cell strip dividing Organizer left from Deadline right',
  },
  {
    id: 'stacked_2line',
    num: '07',
    label: '2-Line Stack',
    hint: 'Full organizer name on its own line so nothing gets cut off',
  },
  {
    id: 'dark_chip',
    num: '08',
    label: 'Black Chip',
    hint: 'High-contrast solid #09090B square deadline badge on the right',
  },
  {
    id: 'accent_rule',
    num: '09',
    label: 'Side Rule',
    hint: 'Thin 3px vertical urgency bar beside the deadline text',
  },
  {
    id: 'slash_ledger',
    num: '10',
    label: 'Slash Ledger',
    hint: 'Uppercase monospace editorial ledger: FORMAT / ORGANIZER + DUE',
  },
];

export type VectorRenderMode = 'outline' | 'black' | 'colored';

export interface VectorRenderModeOption {
  id: VectorRenderMode;
  label: string;
  shortDesc: string;
}

export const VECTOR_RENDER_MODE_OPTIONS: ReadonlyArray<VectorRenderModeOption> = [
  {
    id: 'outline',
    label: 'Outline',
    shortDesc: 'Black & white drawn vector outline with no color fill',
  },
  {
    id: 'black',
    label: 'Black',
    shortDesc: 'Solid plain #09090B black vector fill',
  },
  {
    id: 'colored',
    label: 'Color',
    shortDesc: 'Solid colored vector marks',
  },
];

export type CardFooterStyleId =
  | 'current'
  | 'match_solid'
  | 'soft_airy'
  | 'neutral_mono'
  | 'tint_saved';

export interface CardFooterStyleOption {
  id: CardFooterStyleId;
  label: string;
  shortDesc: string;
}

export const CARD_FOOTER_STYLE_OPTIONS: CardFooterStyleOption[] = [
  {
    id: 'current',
    label: '0 · Current (Purple/Black)',
    shortDesc: 'Lavender Saved + solid black Open Workspace',
  },
  {
    id: 'match_solid',
    label: '1 · Match Bento Color',
    shortDesc: 'Pastel Saved + solid category-colored Open Workspace button',
  },
  {
    id: 'soft_airy',
    label: '2 · Soft Tint Airy',
    shortDesc: 'Neutral Saved pill + soft category-tinted Open Workspace CTA',
  },
  {
    id: 'neutral_mono',
    label: '3 · Pure Neutral',
    shortDesc: 'Neutral grey Saved + crisp outlined Open Workspace (zero color clash)',
  },
  {
    id: 'tint_saved',
    label: '4 · Tint Saved + Clean CTA',
    shortDesc: 'Category-tinted Saved badge + light #F4F4F6 Open Workspace button',
  },
];

export interface Card1VectorColorOption {
  hex: string;
  label: string;
}

export const CARD1_VECTOR_COLOR_OPTIONS: Card1VectorColorOption[] = [
  { hex: '#0F766E', label: 'Deep Teal' },
  { hex: '#09090B', label: 'Ink Black' },
  { hex: '#1E3A8A', label: 'Cobalt Navy' },
  { hex: '#4338CA', label: 'Deep Indigo' },
  { hex: '#047857', label: 'Emerald' },
  { hex: '#B45309', label: 'Burnt Amber' },
  { hex: '#C2410C', label: 'Rust Orange' },
  { hex: '#581C87', label: 'Royal Plum' },
  { hex: '#D97706', label: 'Ochre Gold' },
];

export type CardAccentBarColorMode = 'category_theme' | 'match_vector';

export interface CardAccentBarColorOption {
  id: CardAccentBarColorMode;
  label: string;
}

export const CARD_ACCENT_BAR_COLOR_OPTIONS: CardAccentBarColorOption[] = [
  { id: 'category_theme', label: 'Category Theme' },
  { id: 'match_vector', label: 'Match Vector Shape' },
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
  ctaSolidBg: string;
  ctaTintBg: string;
  ctaTintInk: string;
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
    cornerVectorColors: ['#D97706', '#7DD3FC', '#FFFFFF'],
    ctaSolidBg: '#7C3AED',
    ctaTintBg: '#DECAFF',
    ctaTintInk: '#18181B',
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
    ctaSolidBg: '#CE4A12',
    ctaTintBg: '#DECAFF',
    ctaTintInk: '#18181B',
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
    ctaSolidBg: '#097456',
    ctaTintBg: '#DECAFF',
    ctaTintInk: '#18181B',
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
    ctaSolidBg: '#463EB8',
    ctaTintBg: '#DECAFF',
    ctaTintInk: '#18181B',
    softWash: '#F5F6FF',
    matteBg: '#E0E7FF',
    inkText: '#3730A3',
    stickerText: 'Cohort Open',
    doodleColor: '#6366F1',
  },
};
