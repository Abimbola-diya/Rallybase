
import type React from 'react';
import { useSyncExternalStore } from 'react';

export type RecContainerFamily = 'modal' | 'drawer' | 'inline' | 'page';

export type RecContainerId =
  // Modals & Dialogs (7)
  | 'modal-split-12'
  | 'modal-panoramic'
  | 'modal-compact'
  | 'modal-command'
  | 'modal-wizard'
  | 'modal-tabbed'
  | 'modal-gallery-cards'
  // Drawers & Floating Sheets (6)
  | 'drawer-right'
  | 'drawer-left'
  | 'drawer-bottom'
  | 'drawer-top'
  | 'drawer-corner-pip'
  | 'drawer-split-live'
  // Inline In-Context on Discover (2)
  | 'inline-banner'
  | 'inline-ribbon'
  // Dedicated Full Pages (/discover/recommendations) (6)
  | 'page-two-col'
  | 'page-sticky-rail'
  | 'page-focused-column'
  | 'page-bento-grid'
  | 'page-top-ribbon-grid'
  | 'page-swiss-ledger';

export interface RecContainerSpec {
  id: RecContainerId;
  num: string;
  family: RecContainerFamily;
  familyLabel: string;
  label: string;
  hint: string;
  maxWidthClass?: string;
}

export const REC_CONTAINER_SPECS: ReadonlyArray<RecContainerSpec> = [
  {
    id: 'modal-split-12',
    num: '01',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Split Workbench',
    hint: 'Balanced 7/5 centered dialog pairing controls left with live Top-3 Picks right',
    maxWidthClass: 'max-w-4xl',
  },
  {
    id: 'modal-panoramic',
    num: '02',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Panoramic 3-Col',
    hint: 'Extra-wide studio dialog spreading Tracks, Format & Lens, and Top Picks across 3 columns',
    maxWidthClass: 'max-w-6xl',
  },
  {
    id: 'modal-compact',
    num: '03',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Compact Quick-Tune',
    hint: 'Tight max-w-lg high-velocity dialog for 5-second track & format selection',
    maxWidthClass: 'max-w-lg',
  },
  {
    id: 'modal-command',
    num: '04',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Command Palette',
    hint: 'Search-first keyboard palette with live track filter input and ranking rows',
    maxWidthClass: 'max-w-2xl',
  },
  {
    id: 'modal-wizard',
    num: '05',
    family: 'modal',
    familyLabel: 'Modal',
    label: '3-Step Guided Wizard',
    hint: 'Progressive disclosure stepper: Step 1 Tracks -> Step 2 Format & Lens -> Step 3 Review',
    maxWidthClass: 'max-w-3xl',
  },
  {
    id: 'modal-tabbed',
    num: '06',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Tabbed Matrix',
    hint: 'Zero-scroll dialog organized into switchable tabs with live match badge',
    maxWidthClass: 'max-w-3xl',
  },
  {
    id: 'modal-gallery-cards',
    num: '07',
    family: 'modal',
    familyLabel: 'Modal',
    label: 'Visual Track Grid',
    hint: 'Expressive 4-col track grid stacked cleanly over a 3-column live preview footer',
    maxWidthClass: 'max-w-5xl',
  },
  {
    id: 'drawer-right',
    num: '08',
    family: 'drawer',
    familyLabel: 'Drawer',
    label: 'Right Inspector Rail',
    hint: 'Full-height right slide-over inspector keeping Discover context partially visible',
  },
  {
    id: 'drawer-left',
    num: '09',
    family: 'drawer',
    familyLabel: 'Drawer',
    label: 'Left Calibration Rail',
    hint: 'IDE-style left-docked drawer mirroring navigation rails',
  },
  {
    id: 'drawer-bottom',
    num: '10',
    family: 'drawer',
    familyLabel: 'Drawer',
    label: 'Bottom Wide Tray',
    hint: 'Half-screen bottom action sheet spreading tracks, format, and Top Picks side-by-side',
  },
  {
    id: 'drawer-top',
    num: '11',
    family: 'drawer',
    familyLabel: 'Drawer',
    label: 'Top Mega Curtain',
    hint: 'Editorial top-anchored curtain dropping smoothly beneath the browser top bar',
  },
  {
    id: 'drawer-corner-pip',
    num: '12',
    family: 'drawer',
    familyLabel: 'Floating',
    label: 'Corner Floating Tuner',
    hint: 'Bottom-right picture-in-picture card with no scrim so Discover remains uncovered',
  },
  {
    id: 'drawer-split-live',
    num: '13',
    family: 'drawer',
    familyLabel: 'Floating',
    label: 'Live Unblocked Dock',
    hint: 'Full-height non-dimmed right dock letting you read Discover cards right alongside it',
  },
  {
    id: 'inline-banner',
    num: '14',
    family: 'inline',
    familyLabel: 'Inline',
    label: 'Inline Expander',
    hint: 'Opens directly in-place under Picks for you without hiding the feed behind a modal',
  },
  {
    id: 'inline-ribbon',
    num: '15',
    family: 'inline',
    familyLabel: 'Inline',
    label: 'Inline Control Strip',
    hint: 'Low-profile horizontal toolbar strip embedded right above the Picks carousel',
  },
  {
    id: 'page-two-col',
    num: '16',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Two-Column Studio',
    hint: 'Dedicated full-page 7/5 workbench on /discover/recommendations',
  },
  {
    id: 'page-sticky-rail',
    num: '17',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Sticky Top-5 Rail',
    hint: 'Full-page calibration left column paired with sticky Top-5 Picks preview right',
  },
  {
    id: 'page-focused-column',
    num: '18',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Centered Focus Column',
    hint: 'Quiet single-column editorial reading & calibration flow',
  },
  {
    id: 'page-bento-grid',
    num: '19',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Modular Bento Matrix',
    hint: 'Structured bento cards separating Tracks, Format, Lens telemetry, and Top Picks',
  },
  {
    id: 'page-top-ribbon-grid',
    num: '20',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Top Ribbon + 6-Card Grid',
    hint: 'Compact control ribbon across top feeding a wide 3-column Top-6 preview grid below',
  },
  {
    id: 'page-swiss-ledger',
    num: '21',
    family: 'page',
    familyLabel: 'Full Page',
    label: 'Swiss Index Ledger',
    hint: 'Numbered 01-08 architectural ledger rows paired with flat chronological Top-5 matches',
  },
];

// Genuine structural/morphological visual axes (not just colors)
export type TrackMorphology =
  | 'tile-check'
  | 'pill-cloud'
  | 'hardware-switch'
  | 'ledger-bar'
  | 'sticker-board'
  | 'retro-bevel'
  | 'scientific-reticle'
  | 'clay-squircle'
  | 'editorial-list'
  | 'bauhaus-block'
  | 'hud-bracket';

export type FormatMorphology =
  | 'segmented-bar'
  | 'pill-cluster'
  | 'underline-tabs'
  | 'hardware-rocker'
  | 'retro-buttons'
  | 'radio-strip';

export type PriorityMorphology =
  | 'detail-cards'
  | 'tab-pills'
  | 'ledger-rows'
  | 'radio-rows'
  | 'hardware-knobs'
  | 'serif-quotes';

export type PreviewMorphology =
  | 'standard-card'
  | 'ticket-stub'
  | 'ledger-table'
  | 'poster-watermark'
  | 'hud-lcd'
  | 'newspaper-column'
  | 'retro-listbox';

export type HeaderVariant =
  | 'standard'
  | 'masthead'
  | 'os-window'
  | 'ticket'
  | 'hud'
  | 'duotone-banner'
  | 'quiet-minimal';

export type RecVisualDirectionId =
  | 'editorial-paper'
  | 'drafting-play'
  | 'obsidian-hardware'
  | 'warm-pill-cloud'
  | 'broadsheet-press'
  | 'retro-os-98'
  | 'neo-sticker-comic'
  | 'terminal-phosphor'
  | 'boarding-pass'
  | 'swiss-proportion-ledger'
  | 'bauhaus-construct'
  | 'bio-lab-reticle'
  | 'claymorphic-ceramic'
  | 'cyberpunk-hud'
  | 'monochrome-swiss'
  | 'frosted-aurora'
  | 'split-duotone-ink'
  | 'forest-field-notes'
  | 'cobalt-blueprint'
  | 'terracotta-craft'
  | 'high-contrast-civic'
  | 'espresso-lounge';

export interface RecVisualThemeTokens {
  isDark: boolean;
  fontClass: string;
  headingFontClass: string;
  radiusClass: string;
  headerVariant: HeaderVariant;
  trackMorphology: TrackMorphology;
  formatMorphology: FormatMorphology;
  priorityMorphology: PriorityMorphology;
  previewMorphology: PreviewMorphology;
  perforatedDivider?: boolean;
  shellClass: string;
  shellStyle?: React.CSSProperties;
  headerBgClass: string;
  dividerClass: string;
  subTextClass: string;
  sectionCodeClass: string;
  iconBoxClass: string;
  countPillClass: string;
  previewPaneClass: string;
  cardClass: string;
  tileIdleClass: string;
  tileActiveClass: string;
  useTagPaletteOnActive?: boolean;
  categoryActiveClass: string;
  controlIdleClass: string;
  controlActiveClass: string;
  matchPillClass: string;
  topRankBadgeClass: string;
  otherRankBadgeClass: string;
  footerClass: string;
  primaryBtnClass: string;
  secondaryBtnClass: string;
  checkIdleClass: string;
  checkActiveClass: string;
  accentHex: string;
}

export interface RecVisualDirectionSpec {
  id: RecVisualDirectionId;
  num: string;
  label: string;
  craftTag: string;
  hint: string;
  swatch: string;
  tokens: RecVisualThemeTokens;
}

const GRID_LIGHT_24: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(9, 9, 11, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(9, 9, 11, 0.045) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
  backgroundPosition: '-1px -1px',
};

const DOTS_20: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(9, 9, 11, 0.14) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
};

const GRID_BLUEPRINT_20: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(30, 58, 138, 0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 58, 138, 0.075) 1px, transparent 1px)',
  backgroundSize: '20px 20px',
};

const GRID_RETICLE_24: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(6, 95, 70, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 95, 70, 0.06) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
};

const SCANLINES_DARK: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
};

const GRID_TERMINAL_24: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(16, 185, 129, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.08) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
};

const AURORA_MESH: React.CSSProperties = {
  backgroundImage:
    'radial-gradient(circle at 12% 8%, rgba(56, 189, 248, 0.22), transparent 44%), radial-gradient(circle at 90% 85%, rgba(16, 185, 129, 0.16), transparent 46%), radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.08), transparent 55%)',
};

const LIGHT_BASE: RecVisualThemeTokens = {
  isDark: false,
  fontClass: 'font-sans',
  headingFontClass: 'font-extrabold tracking-tight',
  radiusClass: 'rounded-none',
  headerVariant: 'standard',
  trackMorphology: 'tile-check',
  formatMorphology: 'segmented-bar',
  priorityMorphology: 'detail-cards',
  previewMorphology: 'standard-card',
  shellClass: 'bg-white text-[#09090B] border border-[#09090B]',
  headerBgClass: 'bg-white',
  dividerClass: 'border-[#09090B]/12',
  subTextClass: 'text-[#52525B]',
  sectionCodeClass: 'font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]',
  iconBoxClass: 'bg-[#09090B] border-[#09090B] text-white',
  countPillClass: 'bg-[#F4F4F5] border-[#09090B]/15 text-[#09090B]',
  previewPaneClass: 'bg-[#FAFAFB] border-[#09090B]/15',
  cardClass: 'bg-white border-[#09090B]/15 hover:border-[#09090B]',
  tileIdleClass: 'bg-white border-[#E4E4E7] text-[#09090B] hover:border-[#09090B]',
  tileActiveClass: 'bg-[#09090B] border-[#09090B] text-white',
  categoryActiveClass: 'bg-[#09090B] border-[#09090B] text-white',
  controlIdleClass: 'bg-white text-[#3F3F46] border-[#09090B]/15 hover:border-[#09090B] hover:text-[#09090B]',
  controlActiveClass: 'bg-[#09090B] text-white border-[#09090B]',
  matchPillClass: 'bg-[#10B981]/10 border-[#10B981]/35 text-[#065F46]',
  topRankBadgeClass: 'bg-[#09090B] border-[#09090B] text-white',
  otherRankBadgeClass: 'bg-[#F4F4F5] border-[#09090B]/15 text-[#09090B]',
  footerClass: 'bg-[#FAFAFB]',
  primaryBtnClass: 'bg-[#09090B] text-white border-[#09090B] hover:bg-[#27272A]',
  secondaryBtnClass: 'border-[#09090B]/20 bg-white text-[#09090B] hover:border-[#09090B]',
  checkIdleClass: 'border-[#09090B]/25 bg-white',
  checkActiveClass: 'bg-white text-[#09090B] border-white',
  accentHex: '#09090B',
};

const DARK_BASE: RecVisualThemeTokens = {
  isDark: true,
  fontClass: 'font-sans',
  headingFontClass: 'font-extrabold tracking-tight',
  radiusClass: 'rounded-none',
  headerVariant: 'standard',
  trackMorphology: 'tile-check',
  formatMorphology: 'segmented-bar',
  priorityMorphology: 'detail-cards',
  previewMorphology: 'standard-card',
  shellClass: 'bg-[#09090B] text-white border border-white/15',
  headerBgClass: 'bg-[#09090B]',
  dividerClass: 'border-white/12',
  subTextClass: 'text-white/65',
  sectionCodeClass: 'font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/55',
  iconBoxClass: 'bg-[#1D4ED8] border-white/20 text-white',
  countPillClass: 'bg-white/10 border-white/15 text-emerald-400',
  previewPaneClass: 'bg-[#111115] border-white/12',
  cardClass: 'bg-[#09090B] border-white/12 hover:border-white/35',
  tileIdleClass: 'bg-[#141418] border-white/15 text-white/85 hover:border-white/35',
  tileActiveClass: 'bg-[#1D4ED8] border-[#3B82F6] text-white',
  categoryActiveClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300',
  controlIdleClass: 'bg-[#141418] text-white/75 border-white/15 hover:border-white/35 hover:text-white',
  controlActiveClass: 'bg-white text-[#09090B] border-white',
  matchPillClass: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
  topRankBadgeClass: 'bg-[#1D4ED8] border-[#3B82F6] text-white',
  otherRankBadgeClass: 'bg-white/5 border-white/15 text-white/75',
  footerClass: 'bg-[#09090B]',
  primaryBtnClass: 'bg-white text-[#09090B] border-white hover:bg-white/90',
  secondaryBtnClass: 'border-white/20 bg-transparent text-white/80 hover:bg-white/10',
  checkIdleClass: 'border-white/25 bg-transparent',
  checkActiveClass: 'bg-white text-[#09090B] border-white',
  accentHex: '#3B82F6',
};

function mergeTokens(
  base: RecVisualThemeTokens,
  overrides: Partial<RecVisualThemeTokens>
): RecVisualThemeTokens {
  return { ...base, ...overrides };
}

export const REC_VISUAL_DIRECTIONS: ReadonlyArray<RecVisualDirectionSpec> = [
  {
    id: 'editorial-paper',
    num: '01',
    label: 'Editorial Paper',
    craftTag: 'Sharp Ink',
    hint: 'Stark gallery white, 1px ink borders, watermark preview ranks',
    swatch: 'linear-gradient(135deg, #FFFFFF 55%, #09090B 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      previewMorphology: 'poster-watermark',
    }),
  },
  {
    id: 'drafting-play',
    num: '02',
    label: 'Drafting Play',
    craftTag: 'Grid + Color',
    hint: '24px drafting graph paper with vivid domain color tiles & hard ink shadows',
    swatch: 'linear-gradient(135deg, #FAFAFB 40%, #8A0B48 40%, #065F46 72%, #C2410C 72%)',
    tokens: mergeTokens(LIGHT_BASE, {
      shellClass: 'bg-[#FAFAFB] text-[#09090B] border border-[#09090B]',
      shellStyle: GRID_LIGHT_24,
      headerBgClass: 'bg-[#FAFAFB]/95',
      iconBoxClass: 'bg-[#8A0B48] border-[#09090B] text-white',
      countPillClass: 'bg-white border-[#09090B] text-[#09090B]',
      previewPaneClass: 'bg-white border-[#09090B]',
      tileIdleClass: 'bg-white border-[#09090B]/20 text-[#09090B] hover:border-[#09090B]',
      tileActiveClass: 'shadow-[3px_3px_0_#09090B]',
      useTagPaletteOnActive: true,
      categoryActiveClass: 'bg-[#065F46] border-[#09090B] text-white',
      primaryBtnClass: 'bg-[#8A0B48] text-white border-[#09090B] hover:brightness-110',
      accentHex: '#8A0B48',
    }),
  },
  {
    id: 'obsidian-hardware',
    num: '03',
    label: 'Anodized Synthesizer',
    craftTag: 'Hardware LED',
    hint: 'Physical dark hardware rack with glowing LED rocker switches & LCD telemetry preview',
    swatch: 'linear-gradient(135deg, #111113 55%, #F97316 55%)',
    tokens: mergeTokens(DARK_BASE, {
      fontClass: 'font-mono',
      headingFontClass: 'font-bold tracking-tight uppercase',
      radiusClass: 'rounded-sm',
      headerVariant: 'hud',
      trackMorphology: 'hardware-switch',
      formatMorphology: 'hardware-rocker',
      priorityMorphology: 'hardware-knobs',
      previewMorphology: 'hud-lcd',
      shellClass: 'bg-[#121215] text-[#F4F4F5] border-2 border-[#2A2A32] shadow-2xl',
      headerBgClass: 'bg-[#18181D]',
      dividerClass: 'border-[#2E2E38]',
      iconBoxClass: 'bg-[#F97316] border-[#EA580C] text-[#09090B]',
      countPillClass: 'bg-[#09090B] border-[#F97316]/50 text-[#FB923C]',
      previewPaneClass: 'bg-[#0A0C0E] border-[#2E2E38]',
      cardClass: 'bg-[#111518] border-[#27323F] hover:border-[#F97316]',
      topRankBadgeClass: 'bg-[#F97316] border-[#F97316] text-[#09090B]',
      primaryBtnClass: 'bg-[#F97316] border-[#EA580C] text-[#09090B] hover:bg-[#FB923C]',
      accentHex: '#F97316',
    }),
  },
  {
    id: 'warm-pill-cloud',
    num: '04',
    label: 'Soft Pill Cloud',
    craftTag: 'Organic Flow',
    hint: 'Fluid capsule cloud layout replacing rigid boxes with rounded pills & mint accents',
    swatch: 'linear-gradient(135deg, #F3F4F6 50%, #10B981 50%)',
    tokens: mergeTokens(LIGHT_BASE, {
      radiusClass: 'rounded-full',
      headerVariant: 'quiet-minimal',
      trackMorphology: 'pill-cloud',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'tab-pills',
      shellClass: 'bg-[#F4F5F7] text-[#111827] border border-[#E5E7EB] rounded-3xl shadow-xl',
      headerBgClass: 'bg-[#F4F5F7]',
      dividerClass: 'border-[#E5E7EB]',
      iconBoxClass: 'bg-[#10B981]/15 border-[#10B981]/40 text-[#047857]',
      countPillClass: 'bg-white border-[#D1D5DB] text-[#047857]',
      previewPaneClass: 'bg-white border-[#E5E7EB]',
      cardClass: 'bg-[#F9FAFB] border-[#E5E7EB] hover:border-[#10B981] rounded-2xl',
      tileIdleClass: 'bg-white border-[#D1D5DB] text-[#1F2937] hover:border-[#047857]',
      tileActiveClass: 'bg-[#047857] border-[#047857] text-white shadow-sm',
      controlIdleClass: 'bg-white border-[#D1D5DB] text-[#374151] hover:border-[#047857]',
      controlActiveClass: 'bg-[#111827] border-[#111827] text-white',
      categoryActiveClass: 'bg-[#047857] border-[#047857] text-white',
      topRankBadgeClass: 'bg-[#047857] border-[#047857] text-white',
      footerClass: 'bg-white',
      primaryBtnClass: 'bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]',
      accentHex: '#047857',
    }),
  },
  {
    id: 'broadsheet-press',
    num: '05',
    label: 'Broadsheet Press',
    craftTag: 'Editorial Serif',
    hint: 'Newspaper masthead header, serif checklists with dotted leaders, broadsheet columns',
    swatch: 'linear-gradient(135deg, #FBF9F4 55%, #B91C1C 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-serif',
      headingFontClass: 'font-serif font-bold tracking-tight',
      headerVariant: 'masthead',
      trackMorphology: 'editorial-list',
      formatMorphology: 'underline-tabs',
      priorityMorphology: 'serif-quotes',
      previewMorphology: 'newspaper-column',
      shellClass: 'bg-[#FAF8F2] text-[#141413] border-y-4 border-x border-[#141413]',
      headerBgClass: 'bg-[#FAF8F2]',
      dividerClass: 'border-[#141413]/25',
      subTextClass: 'text-[#57534E]',
      sectionCodeClass: 'font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#991B1B]',
      iconBoxClass: 'bg-[#991B1B] border-[#141413] text-[#FAF8F2]',
      countPillClass: 'bg-[#FAF8F2] border-[#141413] text-[#991B1B]',
      previewPaneClass: 'bg-[#F3EFE4] border-[#141413]/30',
      cardClass: 'bg-[#FAF8F2] border-[#141413]/30 hover:border-[#141413]',
      tileIdleClass: 'text-[#141413] border-[#141413]/20 hover:bg-[#F0ECE1]',
      tileActiveClass: 'bg-[#141413] text-[#FAF8F2] border-[#141413]',
      controlActiveClass: 'border-[#991B1B] text-[#991B1B]',
      topRankBadgeClass: 'bg-[#991B1B] border-[#141413] text-white',
      footerClass: 'bg-[#F3EFE4]',
      primaryBtnClass: 'bg-[#991B1B] border-[#141413] text-white hover:bg-[#7F1D1D]',
      accentHex: '#991B1B',
    }),
  },
  {
    id: 'retro-os-98',
    num: '06',
    label: 'Classic OS ’98 Window',
    craftTag: 'Bevel 3D OS',
    hint: 'Chunky royal-blue titlebar, 3D outset/inset bevel buttons & sunken white list view',
    swatch: 'linear-gradient(135deg, #D4D0C8 50%, #0A246A 50%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-mono',
      headingFontClass: 'font-bold tracking-normal',
      headerVariant: 'os-window',
      trackMorphology: 'retro-bevel',
      formatMorphology: 'retro-buttons',
      priorityMorphology: 'ledger-rows',
      previewMorphology: 'retro-listbox',
      shellClass: 'bg-[#D4D0C8] text-black border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-[4px_4px_0_rgba(0,0,0,0.45)]',
      headerBgClass: 'bg-[#0A246A] text-white',
      dividerClass: 'border-[#808080]',
      subTextClass: 'text-[#222222]',
      sectionCodeClass: 'font-mono text-[11px] font-bold uppercase text-black',
      iconBoxClass: 'bg-[#D4D0C8] border border-t-white border-l-white border-r-black border-b-black text-black',
      countPillClass: 'bg-[#FFFFCC] border border-black text-black',
      previewPaneClass: 'bg-[#D4D0C8] border-t-2 border-l-2 border-[#808080]',
      cardClass: 'bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white hover:bg-[#0A246A] hover:text-white',
      tileIdleClass: 'bg-[#D4D0C8] text-black border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] hover:bg-[#DFDCD5]',
      tileActiveClass: 'bg-[#B8B4AC] text-black border-2 border-t-[#404040] border-l-[#404040] border-r-white border-b-white font-extrabold',
      controlIdleClass: 'bg-[#D4D0C8] text-black border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]',
      controlActiveClass: 'bg-[#0A246A] text-white border-2 border-black',
      categoryActiveClass: 'bg-[#0A246A] text-white border-2 border-black',
      topRankBadgeClass: 'bg-[#0A246A] text-white border-[#0A246A]',
      footerClass: 'bg-[#D4D0C8]',
      primaryBtnClass: 'bg-[#D4D0C8] text-black border-2 border-t-white border-l-white border-r-black border-b-black active:border-t-black',
      secondaryBtnClass: 'bg-[#D4D0C8] text-black border-2 border-t-white border-l-white border-r-black border-b-black',
      accentHex: '#0A246A',
    }),
  },
  {
    id: 'neo-sticker-comic',
    num: '07',
    label: 'Sticker Magnet Board',
    craftTag: 'Playful Pop',
    hint: 'Slightly tilted tactile die-cut stickers on a dotted pinboard with bold comic shadows',
    swatch: 'linear-gradient(135deg, #FEF08A 50%, #EC4899 50%)',
    tokens: mergeTokens(LIGHT_BASE, {
      radiusClass: 'rounded-xl',
      headerVariant: 'duotone-banner',
      trackMorphology: 'sticker-board',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'detail-cards',
      previewMorphology: 'poster-watermark',
      shellClass: 'bg-[#FFFBEB] text-[#09090B] border-2 border-[#09090B] shadow-[6px_6px_0_#09090B] rounded-2xl',
      shellStyle: DOTS_20,
      headerBgClass: 'bg-[#FACC15] text-[#09090B]',
      dividerClass: 'border-[#09090B]',
      iconBoxClass: 'bg-[#EC4899] border-2 border-[#09090B] text-white shadow-[2px_2px_0_#09090B]',
      countPillClass: 'bg-white border-2 border-[#09090B] text-[#09090B] shadow-[2px_2px_0_#09090B]',
      previewPaneClass: 'bg-[#FEF3C7]/70 border-[#09090B]',
      cardClass: 'bg-white border-2 border-[#09090B] shadow-[4px_4px_0_#09090B] rounded-xl hover:-translate-y-0.5',
      tileIdleClass: 'bg-white border-2 border-[#09090B] text-[#09090B] shadow-[2px_2px_0_#09090B]',
      tileActiveClass: 'bg-[#FACC15] border-2 border-[#09090B] text-[#09090B] shadow-[4px_4px_0_#09090B]',
      useTagPaletteOnActive: true,
      controlIdleClass: 'bg-white border-2 border-[#09090B] text-[#09090B] shadow-[2px_2px_0_#09090B]',
      controlActiveClass: 'bg-[#09090B] border-2 border-[#09090B] text-[#FACC15]',
      categoryActiveClass: 'bg-[#EC4899] border-2 border-[#09090B] text-white shadow-[2px_2px_0_#09090B]',
      topRankBadgeClass: 'bg-[#EC4899] border-2 border-[#09090B] text-white',
      footerClass: 'bg-white',
      primaryBtnClass: 'bg-[#FACC15] text-[#09090B] border-2 border-[#09090B] shadow-[3px_3px_0_#09090B] hover:bg-[#EAB308]',
      secondaryBtnClass: 'bg-white text-[#09090B] border-2 border-[#09090B]',
      accentHex: '#EC4899',
    }),
  },
  {
    id: 'terminal-phosphor',
    num: '08',
    label: 'Phosphor CRT Matrix',
    craftTag: 'CLI Console',
    hint: 'Green phosphor CRT terminal with coordinate bracket tiles & command-line match rows',
    swatch: 'linear-gradient(135deg, #040B07 55%, #10B981 55%)',
    tokens: mergeTokens(DARK_BASE, {
      fontClass: 'font-mono',
      headingFontClass: 'font-mono font-bold tracking-tight',
      headerVariant: 'hud',
      trackMorphology: 'hud-bracket',
      formatMorphology: 'underline-tabs',
      priorityMorphology: 'ledger-rows',
      previewMorphology: 'hud-lcd',
      shellClass: 'bg-[#040B07] text-[#D1FAE5] border border-[#10B981]/50',
      shellStyle: GRID_TERMINAL_24,
      headerBgClass: 'bg-[#040B07]',
      dividerClass: 'border-[#10B981]/25',
      subTextClass: 'text-[#6EE7B7]/75',
      sectionCodeClass: 'font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#34D399]',
      iconBoxClass: 'bg-[#10B981] border-[#34D399] text-[#040B07]',
      countPillClass: 'bg-[#064E3B] border-[#10B981]/50 text-[#6EE7B7]',
      previewPaneClass: 'bg-[#07150D] border-[#10B981]/30',
      cardClass: 'bg-[#040B07] border-[#10B981]/30 hover:border-[#34D399]',
      tileIdleClass: 'bg-[#08170F] border-[#10B981]/30 text-[#A7F3D0] hover:border-[#34D399]',
      tileActiveClass: 'bg-[#10B981] border-[#34D399] text-[#040B07]',
      controlActiveClass: 'border-[#34D399] text-[#34D399]',
      categoryActiveClass: 'bg-[#10B981] border-[#34D399] text-[#040B07]',
      topRankBadgeClass: 'bg-[#10B981] border-[#34D399] text-[#040B07]',
      footerClass: 'bg-[#040B07]',
      primaryBtnClass: 'bg-[#10B981] border-[#34D399] text-[#040B07] hover:bg-[#34D399]',
      accentHex: '#10B981',
    }),
  },
  {
    id: 'boarding-pass',
    num: '09',
    label: 'Boarding Pass Ticket',
    craftTag: 'Perforated Pass',
    hint: 'Warm airline ticket stock with dashed perforation seams & tear-off preview stubs',
    swatch: 'linear-gradient(135deg, #FAF5EB 55%, #0F766E 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-mono',
      headingFontClass: 'font-sans font-black tracking-tight uppercase',
      radiusClass: 'rounded-md',
      headerVariant: 'ticket',
      trackMorphology: 'tile-check',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'tab-pills',
      previewMorphology: 'ticket-stub',
      perforatedDivider: true,
      shellClass: 'bg-[#FAF5EB] text-[#1C1917] border-2 border-dashed border-[#1C1917]/40 rounded-lg',
      headerBgClass: 'bg-[#F3EBD8]',
      dividerClass: 'border-dashed border-[#1C1917]/30',
      subTextClass: 'text-[#57534E]',
      sectionCodeClass: 'font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F766E]',
      iconBoxClass: 'bg-[#0F766E] border-[#115E59] text-white',
      countPillClass: 'bg-white border-dashed border-[#0F766E] text-[#0F766E]',
      previewPaneClass: 'bg-[#F3EBD8]/70 border-dashed border-[#1C1917]/30',
      cardClass: 'bg-white border border-dashed border-[#1C1917]/35 hover:border-[#0F766E]',
      tileIdleClass: 'bg-white border-[#D6CEBC] text-[#1C1917] hover:border-[#0F766E]',
      tileActiveClass: 'bg-[#0F766E] border-[#0F766E] text-white',
      controlActiveClass: 'bg-[#0F766E] border-[#0F766E] text-white',
      categoryActiveClass: 'bg-[#B45309] border-[#92400E] text-white',
      topRankBadgeClass: 'bg-[#0F766E] border-[#0F766E] text-white',
      footerClass: 'bg-[#F3EBD8]',
      primaryBtnClass: 'bg-[#0F766E] border-[#0F766E] text-white hover:bg-[#115E59]',
      accentHex: '#0F766E',
    }),
  },
  {
    id: 'swiss-proportion-ledger',
    num: '10',
    label: 'Swiss Proportion Ledger',
    craftTag: 'Data Bars',
    hint: 'Clean 1px financial index rows with proportional fill meters showing catalog volume per track',
    swatch: 'linear-gradient(135deg, #FFFFFF 55%, #DC2626 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      headerVariant: 'quiet-minimal',
      trackMorphology: 'ledger-bar',
      formatMorphology: 'radio-strip',
      priorityMorphology: 'ledger-rows',
      previewMorphology: 'ledger-table',
      shellClass: 'bg-white text-[#111111] border border-[#111111]',
      dividerClass: 'border-[#111111]/20',
      sectionCodeClass: 'font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#DC2626]',
      iconBoxClass: 'bg-[#DC2626] border-[#111111] text-white',
      countPillClass: 'bg-[#FEF2F2] border-[#DC2626]/40 text-[#DC2626]',
      tileActiveClass: 'bg-[#111111] text-white border-[#111111]',
      controlActiveClass: 'bg-[#DC2626] text-white border-[#DC2626]',
      topRankBadgeClass: 'bg-[#DC2626] border-[#DC2626] text-white',
      primaryBtnClass: 'bg-[#DC2626] border-[#111111] text-white hover:bg-[#B91C1C]',
      accentHex: '#DC2626',
    }),
  },
  {
    id: 'bauhaus-construct',
    num: '11',
    label: 'Bauhaus Constructivist',
    craftTag: 'Geometric Primary',
    hint: 'Bold geometric primary markers (circle, square, triangle) with structured heavy rules',
    swatch: 'linear-gradient(135deg, #E11D48 34%, #1D4ED8 34%, #EAB308 68%)',
    tokens: mergeTokens(LIGHT_BASE, {
      headingFontClass: 'font-black uppercase tracking-tight',
      headerVariant: 'duotone-banner',
      trackMorphology: 'bauhaus-block',
      formatMorphology: 'segmented-bar',
      priorityMorphology: 'detail-cards',
      previewMorphology: 'poster-watermark',
      shellClass: 'bg-[#F8F6F0] text-[#09090B] border-2 border-[#09090B]',
      headerBgClass: 'bg-[#09090B] text-white',
      dividerClass: 'border-[#09090B]',
      iconBoxClass: 'bg-[#EAB308] border-[#09090B] text-[#09090B]',
      countPillClass: 'bg-[#1D4ED8] border-white text-white',
      previewPaneClass: 'bg-white border-[#09090B]',
      tileIdleClass: 'bg-white border-2 border-[#09090B] text-[#09090B] hover:bg-[#FEF9C3]',
      tileActiveClass: 'bg-[#1D4ED8] border-2 border-[#09090B] text-white',
      controlIdleClass: 'bg-white border-2 border-[#09090B] text-[#09090B]',
      controlActiveClass: 'bg-[#E11D48] border-2 border-[#09090B] text-white',
      categoryActiveClass: 'bg-[#EAB308] border-2 border-[#09090B] text-[#09090B]',
      topRankBadgeClass: 'bg-[#E11D48] border-[#09090B] text-white',
      footerClass: 'bg-[#F8F6F0]',
      primaryBtnClass: 'bg-[#1D4ED8] border-2 border-[#09090B] text-white hover:bg-[#1E40AF]',
      accentHex: '#1D4ED8',
    }),
  },
  {
    id: 'bio-lab-reticle',
    num: '12',
    label: 'Scientific Specimen Lab',
    craftTag: 'Reticle + Coords',
    hint: 'Crosshair corner registration reticles, TRK coordinate labels & grid telemetry',
    swatch: 'linear-gradient(135deg, #F0FDF4 55%, #065F46 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-mono',
      headerVariant: 'hud',
      trackMorphology: 'scientific-reticle',
      formatMorphology: 'segmented-bar',
      priorityMorphology: 'ledger-rows',
      previewMorphology: 'ledger-table',
      shellClass: 'bg-[#F2FBF7] text-[#052E16] border border-[#065F46]/45',
      shellStyle: GRID_RETICLE_24,
      headerBgClass: 'bg-[#ECFDF5]',
      dividerClass: 'border-[#065F46]/25',
      subTextClass: 'text-[#065F46]/80',
      sectionCodeClass: 'font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#047857]',
      iconBoxClass: 'bg-[#065F46] border-[#065F46] text-white',
      countPillClass: 'bg-white border-[#065F46]/40 text-[#065F46]',
      previewPaneClass: 'bg-white/90 border-[#065F46]/25',
      cardClass: 'bg-white border-[#065F46]/25 hover:border-[#065F46]',
      tileIdleClass: 'bg-white/90 border-[#065F46]/30 text-[#052E16] hover:border-[#065F46]',
      tileActiveClass: 'bg-[#065F46] border-[#052E16] text-white',
      controlActiveClass: 'bg-[#065F46] border-[#065F46] text-white',
      categoryActiveClass: 'bg-[#047857] border-[#065F46] text-white',
      topRankBadgeClass: 'bg-[#065F46] border-[#065F46] text-white',
      footerClass: 'bg-[#ECFDF5]',
      primaryBtnClass: 'bg-[#065F46] border-[#052E16] text-white hover:bg-[#047857]',
      accentHex: '#065F46',
    }),
  },
  {
    id: 'claymorphic-ceramic',
    num: '13',
    label: 'Claymorphic Squircle',
    craftTag: '3D Tactile Soft',
    hint: 'Warm tactile clay cushions with soft pillowy highlights and squircle switches',
    swatch: 'linear-gradient(135deg, #F5EFEA 55%, #EA580C 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      radiusClass: 'rounded-2xl',
      headerVariant: 'quiet-minimal',
      trackMorphology: 'clay-squircle',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'detail-cards',
      shellClass: 'bg-[#F2ECE4] text-[#2B2118] border border-white/80 rounded-3xl shadow-[12px_12px_28px_rgba(43,33,24,0.12),-8px_-8px_20px_rgba(255,255,255,0.85)]',
      headerBgClass: 'bg-[#F2ECE4]',
      dividerClass: 'border-[#2B2118]/10',
      subTextClass: 'text-[#6E5C4B]',
      iconBoxClass: 'bg-[#EA580C] border-none text-white shadow-[0_6px_14px_rgba(234,88,12,0.35)]',
      countPillClass: 'bg-white border-none text-[#EA580C] shadow-sm',
      previewPaneClass: 'bg-[#FAF6F0] border-[#2B2118]/10',
      cardClass: 'bg-white border-transparent rounded-2xl shadow-[0_6px_16px_rgba(43,33,24,0.06)] hover:shadow-[0_8px_20px_rgba(234,88,12,0.16)]',
      tileIdleClass: 'bg-[#FAF6F0] border-white text-[#2B2118] shadow-[4px_4px_10px_rgba(43,33,24,0.07),-3px_-3px_8px_rgba(255,255,255,0.9)]',
      tileActiveClass: 'bg-[#EA580C] border-[#F97316] text-white shadow-[inset_0_2px_4px_rgba(255,255,255,0.35),0_8px_16px_rgba(234,88,12,0.28)]',
      controlIdleClass: 'bg-[#FAF6F0] border-white text-[#2B2118] shadow-sm',
      controlActiveClass: 'bg-[#EA580C] border-[#EA580C] text-white shadow-md',
      categoryActiveClass: 'bg-[#2B2118] border-[#2B2118] text-white',
      topRankBadgeClass: 'bg-[#EA580C] border-[#EA580C] text-white',
      footerClass: 'bg-[#FAF6F0]',
      primaryBtnClass: 'bg-[#EA580C] border-transparent text-white shadow-[0_6px_16px_rgba(234,88,12,0.3)] hover:bg-[#C2410C]',
      accentHex: '#EA580C',
    }),
  },
  {
    id: 'cyberpunk-hud',
    num: '14',
    label: 'Cybernetic Trace HUD',
    craftTag: 'Neon + Scanlines',
    hint: 'CRT scanline overlay, cyan-magenta bracketed modules & telemetry LCD feed cards',
    swatch: 'linear-gradient(135deg, #070812 50%, #06B6D4 50%, #EC4899 80%)',
    tokens: mergeTokens(DARK_BASE, {
      fontClass: 'font-mono',
      headingFontClass: 'font-mono font-extrabold uppercase tracking-wider',
      headerVariant: 'hud',
      trackMorphology: 'hud-bracket',
      formatMorphology: 'hardware-rocker',
      priorityMorphology: 'tab-pills',
      previewMorphology: 'hud-lcd',
      shellClass: 'bg-[#070814] text-[#E0F2FE] border border-[#06B6D4]/55 shadow-[0_0_30px_rgba(6,182,212,0.18)]',
      shellStyle: SCANLINES_DARK,
      headerBgClass: 'bg-[#0A0C1E]',
      dividerClass: 'border-[#06B6D4]/25',
      subTextClass: 'text-[#67E8F9]/75',
      sectionCodeClass: 'font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#F472B6]',
      iconBoxClass: 'bg-[#EC4899] border-[#F472B6] text-white',
      countPillClass: 'bg-[#06B6D4]/15 border-[#06B6D4]/50 text-[#22D3EE]',
      previewPaneClass: 'bg-[#050610] border-[#06B6D4]/25',
      cardClass: 'bg-[#0B0E20] border-[#06B6D4]/30 hover:border-[#EC4899]',
      tileIdleClass: 'bg-[#0D1024] border-[#06B6D4]/30 text-[#CFFAFE] hover:border-[#22D3EE]',
      tileActiveClass: 'bg-[#06B6D4] border-[#67E8F9] text-[#050610] font-bold',
      categoryActiveClass: 'bg-[#EC4899] border-[#F472B6] text-white',
      controlActiveClass: 'bg-[#EC4899] border-[#F472B6] text-white',
      topRankBadgeClass: 'bg-[#EC4899] border-[#F472B6] text-white',
      primaryBtnClass: 'bg-[#06B6D4] border-[#67E8F9] text-[#050610] hover:bg-[#22D3EE]',
      accentHex: '#06B6D4',
    }),
  },
  {
    id: 'monochrome-swiss',
    num: '15',
    label: 'Achromatic Swiss Index',
    craftTag: '0% Hue Pure Grid',
    hint: 'Strict zero-color grayscale hierarchy with ledger rows & numbered table rankings',
    swatch: 'linear-gradient(135deg, #FFFFFF 45%, #E4E4E7 45%, #27272A 75%)',
    tokens: mergeTokens(LIGHT_BASE, {
      headerVariant: 'quiet-minimal',
      trackMorphology: 'ledger-bar',
      formatMorphology: 'underline-tabs',
      priorityMorphology: 'radio-rows',
      previewMorphology: 'ledger-table',
      shellClass: 'bg-white text-[#18181B] border border-[#D4D4D8]',
      dividerClass: 'border-[#E4E4E7]',
      iconBoxClass: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#18181B]',
      countPillClass: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#27272A]',
      previewPaneClass: 'bg-[#FAFAFA] border-[#E4E4E7]',
      cardClass: 'bg-white border-[#E4E4E7] hover:border-[#18181B]',
      tileActiveClass: 'bg-[#18181B] text-white border-[#18181B]',
      controlActiveClass: 'border-[#18181B] text-[#18181B]',
      matchPillClass: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#18181B]',
      accentHex: '#18181B',
    }),
  },
  {
    id: 'frosted-aurora',
    num: '16',
    label: 'Frosted Aurora Glass',
    craftTag: 'Translucent',
    hint: 'Atmospheric frosted glass backdrop with pill capsules and translucent cards',
    swatch: 'linear-gradient(135deg, #E0F2FE 45%, #A7F3D0 75%, #DDD6FE 95%)',
    tokens: mergeTokens(LIGHT_BASE, {
      radiusClass: 'rounded-2xl',
      trackMorphology: 'pill-cloud',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'detail-cards',
      shellClass: 'bg-white/85 backdrop-blur-xl text-[#0F172A] border border-sky-900/15 rounded-3xl shadow-2xl',
      shellStyle: AURORA_MESH,
      headerBgClass: 'bg-white/55 backdrop-blur-md',
      dividerClass: 'border-sky-900/10',
      subTextClass: 'text-slate-600',
      iconBoxClass: 'bg-sky-600 border-sky-500 text-white',
      countPillClass: 'bg-white/85 border-sky-200 text-sky-900',
      previewPaneClass: 'bg-white/60 backdrop-blur-md border-sky-900/10',
      cardClass: 'bg-white/85 border-slate-200/80 hover:border-sky-500 rounded-2xl',
      tileIdleClass: 'bg-white/80 border-slate-200 text-slate-900 hover:border-sky-500',
      tileActiveClass: 'bg-sky-600 border-sky-600 text-white shadow-sm',
      controlIdleClass: 'bg-white/80 border-slate-200 text-slate-700',
      controlActiveClass: 'bg-slate-900 border-slate-900 text-white',
      categoryActiveClass: 'bg-emerald-600 border-emerald-600 text-white',
      topRankBadgeClass: 'bg-sky-600 border-sky-600 text-white',
      footerClass: 'bg-white/65',
      primaryBtnClass: 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800',
      accentHex: '#0284C7',
    }),
  },
  {
    id: 'split-duotone-ink',
    num: '17',
    label: 'Split Ink & Chalk',
    craftTag: 'High Contrast Split',
    hint: 'Stark obsidian header & obsidian live picks contrast-paired with bright chalk controls',
    swatch: 'linear-gradient(90deg, #FFFFFF 50%, #09090B 50%)',
    tokens: mergeTokens(LIGHT_BASE, {
      headerVariant: 'duotone-banner',
      trackMorphology: 'hardware-switch',
      formatMorphology: 'segmented-bar',
      priorityMorphology: 'detail-cards',
      previewMorphology: 'poster-watermark',
      shellClass: 'bg-white text-[#09090B] border-2 border-[#09090B]',
      headerBgClass: 'bg-[#09090B] text-white',
      dividerClass: 'border-[#09090B]/20',
      iconBoxClass: 'bg-white border-white text-[#09090B]',
      countPillClass: 'bg-white/15 border-white/25 text-white',
      previewPaneClass: 'bg-[#09090B] text-white border-[#09090B]',
      cardClass: 'bg-[#141418] text-white border-white/15 hover:border-white/60',
      topRankBadgeClass: 'bg-white border-white text-[#09090B]',
      otherRankBadgeClass: 'bg-white/10 border-white/20 text-white',
      matchPillClass: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300',
      footerClass: 'bg-[#F4F4F5]',
      accentHex: '#09090B',
    }),
  },
  {
    id: 'forest-field-notes',
    num: '18',
    label: 'Field Notes Journal',
    craftTag: 'Notebook Serif',
    hint: 'Field-notebook sage parchment with serif index check rows and understated botanical tones',
    swatch: 'linear-gradient(135deg, #F6F7EE 55%, #3F6212 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-serif',
      headingFontClass: 'font-serif font-bold tracking-tight',
      radiusClass: 'rounded-md',
      headerVariant: 'masthead',
      trackMorphology: 'editorial-list',
      formatMorphology: 'radio-strip',
      priorityMorphology: 'serif-quotes',
      previewMorphology: 'newspaper-column',
      shellClass: 'bg-[#F6F7EE] text-[#1A2E05] border border-[#3F6212]/45 rounded-lg',
      headerBgClass: 'bg-[#ECF0DC]',
      dividerClass: 'border-[#3F6212]/25',
      subTextClass: 'text-[#3F6212]/80',
      sectionCodeClass: 'font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#3F6212]',
      iconBoxClass: 'bg-[#3F6212] border-[#365314] text-white',
      countPillClass: 'bg-[#ECFCCB] border-[#3F6212]/40 text-[#365314]',
      previewPaneClass: 'bg-[#FFFFFF]/80 border-[#3F6212]/20',
      cardClass: 'bg-white border-[#3F6212]/25 hover:border-[#3F6212]',
      tileIdleClass: 'text-[#1A2E05] border-[#3F6212]/20 hover:bg-[#ECFCCB]/45',
      tileActiveClass: 'bg-[#3F6212] text-white border-[#365314]',
      controlActiveClass: 'bg-[#3F6212] border-[#365314] text-white',
      topRankBadgeClass: 'bg-[#3F6212] border-[#365314] text-white',
      footerClass: 'bg-[#ECF0DC]',
      primaryBtnClass: 'bg-[#3F6212] border-[#365314] text-white hover:bg-[#365314]',
      accentHex: '#3F6212',
    }),
  },
  {
    id: 'cobalt-blueprint',
    num: '19',
    label: 'Technical Blueprint',
    craftTag: 'CAD Drafting',
    hint: 'Cyan CAD drafting grid, crosshair track tiles & architectural tabular preview',
    swatch: 'linear-gradient(135deg, #EFF6FF 52%, #1E3A8A 52%)',
    tokens: mergeTokens(LIGHT_BASE, {
      fontClass: 'font-mono',
      headerVariant: 'hud',
      trackMorphology: 'scientific-reticle',
      formatMorphology: 'segmented-bar',
      priorityMorphology: 'tab-pills',
      previewMorphology: 'ledger-table',
      shellClass: 'bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]',
      shellStyle: GRID_BLUEPRINT_20,
      headerBgClass: 'bg-[#EFF6FF]/95',
      dividerClass: 'border-[#1E3A8A]/20',
      subTextClass: 'text-[#1E40AF]/75',
      sectionCodeClass: 'font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1E3A8A]/75',
      iconBoxClass: 'bg-[#1E3A8A] border-[#1E3A8A] text-white',
      countPillClass: 'bg-white border-[#1E3A8A] text-[#1E3A8A]',
      previewPaneClass: 'bg-[#DBEAFE]/55 border-[#1E3A8A]/25',
      cardClass: 'bg-white border-[#1E3A8A]/25 hover:border-[#1E3A8A]',
      tileIdleClass: 'bg-white/90 border-[#1E3A8A]/30 text-[#1E3A8A] hover:border-[#1E3A8A]',
      tileActiveClass: 'bg-[#1E3A8A] border-[#1E3A8A] text-white',
      controlIdleClass: 'bg-white border-[#1E3A8A]/25 text-[#1E3A8A]',
      controlActiveClass: 'bg-[#1E3A8A] border-[#1E3A8A] text-white',
      categoryActiveClass: 'bg-[#1D4ED8] border-[#1E3A8A] text-white',
      topRankBadgeClass: 'bg-[#1E3A8A] border-[#1E3A8A] text-white',
      footerClass: 'bg-[#EFF6FF]',
      primaryBtnClass: 'bg-[#1E3A8A] border-[#1E3A8A] text-white hover:bg-[#172554]',
      secondaryBtnClass: 'bg-white border-[#1E3A8A]/30 text-[#1E3A8A]',
      accentHex: '#1E3A8A',
    }),
  },
  {
    id: 'terracotta-craft',
    num: '20',
    label: 'Terracotta Ticket',
    craftTag: 'Warm Perforated',
    hint: 'Desert sand stock with dashed perforation, terracotta stamps & underline format tabs',
    swatch: 'linear-gradient(135deg, #FAF6F2 55%, #C2410C 55%)',
    tokens: mergeTokens(LIGHT_BASE, {
      radiusClass: 'rounded-lg',
      headerVariant: 'ticket',
      trackMorphology: 'tile-check',
      formatMorphology: 'underline-tabs',
      priorityMorphology: 'serif-quotes',
      previewMorphology: 'ticket-stub',
      perforatedDivider: true,
      shellClass: 'bg-[#FAF6F2] text-[#27160C] border border-[#C2410C]/40 rounded-xl',
      headerBgClass: 'bg-[#F5EDE4]',
      dividerClass: 'border-dashed border-[#C2410C]/25',
      subTextClass: 'text-[#7C2D12]/75',
      iconBoxClass: 'bg-[#C2410C] border-[#9A3412] text-white',
      countPillClass: 'bg-[#FFEDD5] border-[#C2410C]/35 text-[#9A3412]',
      previewPaneClass: 'bg-white border-dashed border-[#C2410C]/25',
      cardClass: 'bg-[#FAF6F2]/70 border-dashed border-[#C2410C]/30 hover:border-[#C2410C]',
      tileIdleClass: 'bg-white border-[#C2410C]/20 text-[#27160C] hover:border-[#C2410C]',
      tileActiveClass: 'bg-[#C2410C] border-[#9A3412] text-white',
      controlActiveClass: 'border-[#C2410C] text-[#C2410C]',
      categoryActiveClass: 'bg-[#C2410C] border-[#9A3412] text-white',
      topRankBadgeClass: 'bg-[#C2410C] border-[#9A3412] text-white',
      footerClass: 'bg-[#F5EDE4]',
      primaryBtnClass: 'bg-[#C2410C] border-[#9A3412] text-white hover:bg-[#9A3412]',
      accentHex: '#C2410C',
    }),
  },
  {
    id: 'high-contrast-civic',
    num: '21',
    label: 'Civic High-Contrast',
    craftTag: 'WCAG AAA Ink',
    hint: 'Maximum contrast pure #000000 on #FFFFFF with #FDE047 beacon badges & thick borders',
    swatch: 'linear-gradient(135deg, #FFFFFF 50%, #000000 50%)',
    tokens: mergeTokens(LIGHT_BASE, {
      headerVariant: 'duotone-banner',
      trackMorphology: 'bauhaus-block',
      formatMorphology: 'radio-strip',
      priorityMorphology: 'radio-rows',
      previewMorphology: 'ledger-table',
      shellClass: 'bg-white text-black border-4 border-black',
      headerBgClass: 'bg-black text-[#FDE047]',
      dividerClass: 'border-black',
      subTextClass: 'text-black',
      sectionCodeClass: 'font-mono text-[11px] font-black uppercase tracking-[0.14em] text-black',
      iconBoxClass: 'bg-[#FDE047] border-2 border-[#FDE047] text-black',
      countPillClass: 'bg-[#FDE047] border-2 border-white text-black',
      previewPaneClass: 'bg-white border-black',
      cardClass: 'bg-white border-2 border-black hover:bg-[#FEF9C3]',
      tileIdleClass: 'bg-white border-2 border-black text-black hover:bg-[#FEF08A]',
      tileActiveClass: 'bg-black border-2 border-black text-[#FDE047]',
      controlIdleClass: 'bg-white border-2 border-black text-black',
      controlActiveClass: 'bg-black border-2 border-black text-[#FDE047]',
      categoryActiveClass: 'bg-black border-2 border-black text-[#FDE047]',
      topRankBadgeClass: 'bg-[#FDE047] border-2 border-black text-black',
      otherRankBadgeClass: 'bg-white border-2 border-black text-black',
      matchPillClass: 'bg-[#FDE047] border border-black text-black',
      checkIdleClass: 'border-2 border-black bg-white',
      checkActiveClass: 'bg-[#FDE047] border-black text-black',
      primaryBtnClass: 'bg-black text-[#FDE047] border-2 border-black hover:bg-neutral-800',
      secondaryBtnClass: 'bg-white text-black border-2 border-black',
      accentHex: '#000000',
    }),
  },
  {
    id: 'espresso-lounge',
    num: '22',
    label: 'Midnight Espresso Gold',
    craftTag: 'Warm Dark Gold',
    hint: 'Roasted dark espresso canvas paired with tactile hardware switches & amber champagne gold',
    swatch: 'linear-gradient(135deg, #16110E 55%, #D97706 55%)',
    tokens: mergeTokens(DARK_BASE, {
      fontClass: 'font-sans',
      headingFontClass: 'font-serif font-bold tracking-tight',
      radiusClass: 'rounded-xl',
      headerVariant: 'quiet-minimal',
      trackMorphology: 'hardware-switch',
      formatMorphology: 'pill-cluster',
      priorityMorphology: 'detail-cards',
      previewMorphology: 'poster-watermark',
      shellClass: 'bg-[#16110E] text-[#F5EFEA] border border-[#44382F] rounded-2xl',
      headerBgClass: 'bg-[#16110E]',
      dividerClass: 'border-[#44382F]',
      subTextClass: 'text-[#D6C7BA]',
      sectionCodeClass: 'font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]',
      iconBoxClass: 'bg-[#D97706] border-[#F59E0B] text-[#16110E]',
      countPillClass: 'bg-[#29201A] border-[#785A3C] text-[#FBBF24]',
      previewPaneClass: 'bg-[#1D1612] border-[#44382F]',
      cardClass: 'bg-[#16110E] border-[#44382F] hover:border-[#F59E0B]',
      tileIdleClass: 'bg-[#1F1814] border-[#44382F] text-[#F5EFEA] hover:border-[#D97706]',
      tileActiveClass: 'bg-[#D97706] border-[#F59E0B] text-[#16110E]',
      categoryActiveClass: 'bg-[#D97706]/25 border-[#F59E0B] text-[#FCD34D]',
      controlIdleClass: 'bg-[#1F1814] border-[#44382F] text-[#D6C7BA] hover:border-[#D97706]',
      controlActiveClass: 'bg-[#F59E0B] border-[#F59E0B] text-[#16110E]',
      topRankBadgeClass: 'bg-[#F59E0B] border-[#F59E0B] text-[#16110E]',
      footerClass: 'bg-[#16110E]',
      checkIdleClass: 'border-[#785A3C] bg-transparent',
      checkActiveClass: 'bg-[#16110E] border-[#16110E] text-[#F59E0B]',
      primaryBtnClass: 'bg-[#D97706] border-[#F59E0B] text-[#16110E] hover:bg-[#F59E0B]',
      accentHex: '#D97706',
    }),
  },
];

export type RecContainerMode = 'overlay' | 'page';

interface ExplorerSnapshot {
  containerId: RecContainerId;
  visualDir: RecVisualDirectionId;
}

let snapshot: ExplorerSnapshot = {
  containerId: 'modal-split-12',
  visualDir: 'editorial-paper',
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function getRecContainerSpec(id: RecContainerId): RecContainerSpec {
  return REC_CONTAINER_SPECS.find((c) => c.id === id) ?? REC_CONTAINER_SPECS[0];
}

export function getRecVisualDirectionSpec(id: RecVisualDirectionId): RecVisualDirectionSpec {
  return REC_VISUAL_DIRECTIONS.find((d) => d.id === id) ?? REC_VISUAL_DIRECTIONS[0];
}

export function isPageContainer(id: RecContainerId): boolean {
  return getRecContainerSpec(id).family === 'page';
}

export function isInlineContainer(id: RecContainerId): boolean {
  return getRecContainerSpec(id).family === 'inline';
}

export function getRecContainerId(): RecContainerId {
  return snapshot.containerId;
}

export function setRecContainerId(containerId: RecContainerId) {
  snapshot = { ...snapshot, containerId };
  emit();
}

export function getRecContainerMode(): RecContainerMode {
  return isPageContainer(snapshot.containerId) ? 'page' : 'overlay';
}

export function setRecContainerMode(nextMode: RecContainerMode) {
  if (nextMode === 'page' && !isPageContainer(snapshot.containerId)) {
    snapshot = { ...snapshot, containerId: 'page-two-col' };
    emit();
  } else if (nextMode === 'overlay' && isPageContainer(snapshot.containerId)) {
    snapshot = { ...snapshot, containerId: 'modal-split-12' };
    emit();
  }
}

export function setRecVisualDirection(visualDir: RecVisualDirectionId) {
  snapshot = { ...snapshot, visualDir };
  emit();
}

function getSnapshot(): ExplorerSnapshot {
  return snapshot;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useRecExplorerState(): ExplorerSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
