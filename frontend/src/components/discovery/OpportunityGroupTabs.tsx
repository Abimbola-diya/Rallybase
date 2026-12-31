import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Layers,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { Opportunity, OpportunityType } from '../../types';
import {
  GROUP_CARDS,
  OPPORTUNITY_GROUP_TABS,
  OpportunityGroupTab,
  type GroupCardMeta,
} from '../../utils/opportunityGroups';
import { ScratchpadCounter } from '../ui/ScratchpadCounter';
import { DiscoverSearchBar } from './DiscoverSearchBar';

interface OpportunityGroupTabsProps {
  activeGroup: OpportunityGroupTab;
  onSelectGroup: (group: OpportunityGroupTab) => void;
  counts: Record<OpportunityGroupTab, number>;
  idPrefix?: string;
  layoutId?: string;
  variant?: 'cards' | 'tabs';
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  opportunities?: Opportunity[];
}

type CategoryColorDirectionId =
  | 'mono-bone'
  | 'mono-obsidian'
  | 'mono-chalk'
  | 'mono-navy'
  | 'tinted-whisper'
  | 'neutral-halo'
  | 'warm-risograph'
  | 'espresso-noir'
  | 'swiss-spine'
  | 'cream-stage-split'
  | 'charcoal-wink'
  | 'classic-bold';

type CategoryLayoutDirectionId =
  | 'classic-2x2'
  | 'split-stage'
  | 'bento-framed'
  | 'four-up-row'
  | 'ledger-list'
  | 'asymmetric-1-3'
  | 'vertical-poster'
  | 'compact-pill-dock';

interface PerCategoryColorTokens {
  cardClass: string;
  stageBgClass: string;
  accentHex: string;
  accentTextClass: string;
  spineClass: string;
}

interface CategoryColorDirectionSpec {
  id: CategoryColorDirectionId;
  num: string;
  group: 'single' | 'editorial';
  label: string;
  hint: string;
  swatch: string;
  isDark: boolean;
  borderClass: string;
  gridStyle: React.CSSProperties;
  titleClass: string;
  descClass: string;
  ctaClass: string;
  iconClass: string;
  countBadgeClass: string;
  perCategory: Record<OpportunityType, PerCategoryColorTokens>;
}

function uniformPerCategory(
  tokens: PerCategoryColorTokens
): Record<OpportunityType, PerCategoryColorTokens> {
  return {
    hackathon: tokens,
    event: tokens,
    grant: tokens,
    venture_hub: tokens,
  };
}

const LIGHT_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(9, 9, 11, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(9, 9, 11, 0.055) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
  backgroundPosition: '-1px -1px',
};

const DARK_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
  backgroundPosition: '-1px -1px',
};

const BOLD_BLACK_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(0, 0, 0, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.24) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
  backgroundPosition: '-1px -1px',
};

const CATEGORY_COLOR_DIRECTIONS: ReadonlyArray<CategoryColorDirectionSpec> = [
  // Single-color unified systems
  {
    id: 'mono-bone',
    num: '01',
    group: 'single',
    label: 'Editorial Bone',
    hint: 'Single warm archival paper tone so only the mascots bring color',
    swatch: '#F4F2EC',
    isDark: false,
    borderClass: 'border border-[#09090B]/15 shadow-[0_2px_10px_rgba(9,9,11,0.03)]',
    gridStyle: LIGHT_GRID_STYLE,
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#09090B]',
    countBadgeClass: 'bg-white border border-[#09090B]/15 text-[#09090B]',
    perCategory: uniformPerCategory({
      cardClass: 'bg-[#F4F2EC]',
      stageBgClass: 'bg-[#EAE7DF]',
      accentHex: '#09090B',
      accentTextClass: 'text-[#09090B]',
      spineClass: 'bg-[#09090B]',
    }),
  },
  {
    id: 'mono-obsidian',
    num: '02',
    group: 'single',
    label: 'Obsidian Ink',
    hint: 'Single matte black hardware finish framing colorful playful mascots',
    swatch: '#09090B',
    isDark: true,
    borderClass: 'border border-white/12 shadow-[0_14px_34px_rgba(9,9,11,0.18)]',
    gridStyle: DARK_GRID_STYLE,
    titleClass: 'text-white',
    descClass: 'text-white/65',
    ctaClass: 'text-white',
    iconClass: 'text-white/90',
    countBadgeClass: 'bg-white/10 border border-white/15 text-white',
    perCategory: uniformPerCategory({
      cardClass: 'bg-[#09090B]',
      stageBgClass: 'bg-[#16161B]',
      accentHex: '#FFFFFF',
      accentTextClass: 'text-white',
      spineClass: 'bg-white',
    }),
  },
  {
    id: 'mono-chalk',
    num: '03',
    group: 'single',
    label: 'Gallery Chalk',
    hint: 'Crisp pure white cards with quiet elevation — zero heavy ink',
    swatch: '#FFFFFF',
    isDark: false,
    borderClass: 'border border-[#E4E4E7] shadow-[0_6px_20px_rgba(9,9,11,0.04)]',
    gridStyle: LIGHT_GRID_STYLE,
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#18181B]',
    countBadgeClass: 'bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B]',
    perCategory: uniformPerCategory({
      cardClass: 'bg-white',
      stageBgClass: 'bg-[#FAFAFB]',
      accentHex: '#18181B',
      accentTextClass: 'text-[#18181B]',
      spineClass: 'bg-[#18181B]',
    }),
  },
  {
    id: 'mono-navy',
    num: '04',
    group: 'single',
    label: 'Smoked Navy',
    hint: 'Single architectural midnight navy across all 4 slots',
    swatch: '#131A29',
    isDark: true,
    borderClass: 'border border-[#28354E] shadow-[0_12px_30px_rgba(15,23,42,0.16)]',
    gridStyle: {
      backgroundImage:
        'linear-gradient(to right, rgba(148, 163, 184, 0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.085) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
      backgroundPosition: '-1px -1px',
    },
    titleClass: 'text-white',
    descClass: 'text-[#CBD5E1]/75',
    ctaClass: 'text-white',
    iconClass: 'text-[#9EC6E7]',
    countBadgeClass: 'bg-white/10 border border-white/15 text-white',
    perCategory: uniformPerCategory({
      cardClass: 'bg-[#131A29]',
      stageBgClass: 'bg-[#1B253A]',
      accentHex: '#9EC6E7',
      accentTextClass: 'text-[#9EC6E7]',
      spineClass: 'bg-[#9EC6E7]',
    }),
  },

  // Elevated playful-meets-serious multi-color directions
  {
    id: 'neutral-halo',
    num: '05',
    group: 'editorial',
    label: 'Neutral + Halo',
    hint: 'Calm white workspace cards paired with clear mid-tone color stages behind each mascot',
    swatch: 'linear-gradient(135deg, #FFFFFF 52%, #EB9BB9 52%)',
    isDark: false,
    borderClass: 'border border-[#E4E4E7] shadow-[0_6px_22px_rgba(9,9,11,0.04)]',
    gridStyle: {
      backgroundImage:
        'linear-gradient(to right, rgba(9, 9, 11, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(9, 9, 11, 0.08) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
      backgroundPosition: '-1px -1px',
    },
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#18181B]',
    countBadgeClass: 'bg-[#FAFAFB] border border-[#E4E4E7] text-[#09090B]',
    perCategory: {
      hackathon: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#EB9BB9]',
        accentHex: '#9D174D',
        accentTextClass: 'text-[#9D174D]',
        spineClass: 'bg-[#9D174D]',
      },
      event: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#F3A578]',
        accentHex: '#C2410C',
        accentTextClass: 'text-[#C2410C]',
        spineClass: 'bg-[#C2410C]',
      },
      grant: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#78C7A8]',
        accentHex: '#047857',
        accentTextClass: 'text-[#047857]',
        spineClass: 'bg-[#047857]',
      },
      venture_hub: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#979EEB]',
        accentHex: '#4338CA',
        accentTextClass: 'text-[#4338CA]',
        spineClass: 'bg-[#4338CA]',
      },
    },
  },
  {
    id: 'tinted-whisper',
    num: '06',
    group: 'editorial',
    label: 'Tinted Whisper',
    hint: '95%-desaturated mineral tints — playful spectrum disciplined for serious reading',
    swatch: 'conic-gradient(#F8ECF1, #FBF0E8, #EAF5F0, #EEF0FA, #F8ECF1)',
    isDark: false,
    borderClass: 'border border-[#09090B]/12 shadow-[0_4px_14px_rgba(9,9,11,0.03)]',
    gridStyle: LIGHT_GRID_STYLE,
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#09090B]',
    countBadgeClass: 'bg-white/90 border border-[#09090B]/12 text-[#09090B]',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#F8EDF2]',
        stageBgClass: 'bg-[#F1DDE6]',
        accentHex: '#9D174D',
        accentTextClass: 'text-[#9D174D]',
        spineClass: 'bg-[#9D174D]',
      },
      event: {
        cardClass: 'bg-[#FAF0E8]',
        stageBgClass: 'bg-[#F4E1D2]',
        accentHex: '#C2410C',
        accentTextClass: 'text-[#C2410C]',
        spineClass: 'bg-[#C2410C]',
      },
      grant: {
        cardClass: 'bg-[#EAF5F0]',
        stageBgClass: 'bg-[#D7ECE2]',
        accentHex: '#047857',
        accentTextClass: 'text-[#047857]',
        spineClass: 'bg-[#047857]',
      },
      venture_hub: {
        cardClass: 'bg-[#EEF0FA]',
        stageBgClass: 'bg-[#DFE3F5]',
        accentHex: '#4338CA',
        accentTextClass: 'text-[#4338CA]',
        spineClass: 'bg-[#4338CA]',
      },
    },
  },
  {
    id: 'espresso-noir',
    num: '07',
    group: 'editorial',
    label: 'Smoked Pigments',
    hint: 'Deep desaturated oxblood, umber, pine & ink — rich grown-up color',
    swatch: 'conic-gradient(#261320, #2B1912, #0F241D, #161B33, #261320)',
    isDark: true,
    borderClass: 'border border-white/12 shadow-[0_14px_34px_rgba(9,9,11,0.18)]',
    gridStyle: DARK_GRID_STYLE,
    titleClass: 'text-white',
    descClass: 'text-white/70',
    ctaClass: 'text-white',
    iconClass: 'text-white/90',
    countBadgeClass: 'bg-white/12 border border-white/15 text-white',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#261320]',
        stageBgClass: 'bg-[#361C2E]',
        accentHex: '#FBA1B9',
        accentTextClass: 'text-[#FBA1B9]',
        spineClass: 'bg-[#FBA1B9]',
      },
      event: {
        cardClass: 'bg-[#2B1912]',
        stageBgClass: 'bg-[#3D241B]',
        accentHex: '#FDBA74',
        accentTextClass: 'text-[#FDBA74]',
        spineClass: 'bg-[#FDBA74]',
      },
      grant: {
        cardClass: 'bg-[#0F241D]',
        stageBgClass: 'bg-[#17362B]',
        accentHex: '#6EE7B7',
        accentTextClass: 'text-[#6EE7B7]',
        spineClass: 'bg-[#6EE7B7]',
      },
      venture_hub: {
        cardClass: 'bg-[#161B33]',
        stageBgClass: 'bg-[#21294D]',
        accentHex: '#A5B4FC',
        accentTextClass: 'text-[#A5B4FC]',
        spineClass: 'bg-[#A5B4FC]',
      },
    },
  },
  {
    id: 'warm-risograph',
    num: '08',
    group: 'editorial',
    label: 'Warm Risograph',
    hint: 'Editorial print-ink berry, clay, forest & indigo with softer 1.5px outline',
    swatch: 'conic-gradient(#882952, #B84A27, #1B5E4A, #3A438A, #882952)',
    isDark: true,
    borderClass: 'border-[1.5px] border-[#09090B]/70 shadow-[0_8px_24px_rgba(9,9,11,0.1)]',
    gridStyle: {
      backgroundImage:
        'linear-gradient(to right, rgba(0, 0, 0, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.14) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
      backgroundPosition: '-1px -1px',
    },
    titleClass: 'text-white',
    descClass: 'text-white/80',
    ctaClass: 'text-white',
    iconClass: 'text-white',
    countBadgeClass: 'bg-black/25 border border-white/25 text-white',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#882952]',
        stageBgClass: 'bg-[#732044]',
        accentHex: '#FBCFE8',
        accentTextClass: 'text-[#FBCFE8]',
        spineClass: 'bg-[#FBCFE8]',
      },
      event: {
        cardClass: 'bg-[#B84A27]',
        stageBgClass: 'bg-[#9E3D1F]',
        accentHex: '#FED7AA',
        accentTextClass: 'text-[#FED7AA]',
        spineClass: 'bg-[#FED7AA]',
      },
      grant: {
        cardClass: 'bg-[#1B5E4A]',
        stageBgClass: 'bg-[#154B3B]',
        accentHex: '#A7F3D0',
        accentTextClass: 'text-[#A7F3D0]',
        spineClass: 'bg-[#A7F3D0]',
      },
      venture_hub: {
        cardClass: 'bg-[#3A438A]',
        stageBgClass: 'bg-[#2F3774]',
        accentHex: '#C7D2FE',
        accentTextClass: 'text-[#C7D2FE]',
        spineClass: 'bg-[#C7D2FE]',
      },
    },
  },
  {
    id: 'swiss-spine',
    num: '09',
    group: 'editorial',
    label: 'Swiss Color Spine',
    hint: 'Crisp off-white surface anchored by a bold 6px colored ledger stripe',
    swatch: 'linear-gradient(90deg, #9D174D 25%, #C2410C 25%, #047857 50%, #F7F7F8 50%)',
    isDark: false,
    borderClass: 'border border-[#09090B]/15 shadow-[0_3px_12px_rgba(9,9,11,0.03)]',
    gridStyle: LIGHT_GRID_STYLE,
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#09090B]',
    countBadgeClass: 'bg-white border border-[#09090B]/12 text-[#09090B]',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#F8F8FA]',
        stageBgClass: 'bg-[#EFEFF3]',
        accentHex: '#9D174D',
        accentTextClass: 'text-[#9D174D]',
        spineClass: 'bg-[#9D174D]',
      },
      event: {
        cardClass: 'bg-[#F8F8FA]',
        stageBgClass: 'bg-[#EFEFF3]',
        accentHex: '#C2410C',
        accentTextClass: 'text-[#C2410C]',
        spineClass: 'bg-[#C2410C]',
      },
      grant: {
        cardClass: 'bg-[#F8F8FA]',
        stageBgClass: 'bg-[#EFEFF3]',
        accentHex: '#047857',
        accentTextClass: 'text-[#047857]',
        spineClass: 'bg-[#047857]',
      },
      venture_hub: {
        cardClass: 'bg-[#F8F8FA]',
        stageBgClass: 'bg-[#EFEFF3]',
        accentHex: '#4338CA',
        accentTextClass: 'text-[#4338CA]',
        spineClass: 'bg-[#4338CA]',
      },
    },
  },
  {
    id: 'cream-stage-split',
    num: '10',
    group: 'editorial',
    label: 'Paper + Color Mat',
    hint: 'Pure serious paper card with colored backdrop confined to the mascot box',
    swatch: 'linear-gradient(135deg, #FFFFFF 50%, #F1DDE6 50%)',
    isDark: false,
    borderClass: 'border border-[#09090B]/15 shadow-[0_6px_18px_rgba(9,9,11,0.04)]',
    gridStyle: LIGHT_GRID_STYLE,
    titleClass: 'text-[#09090B]',
    descClass: 'text-[#52525B]',
    ctaClass: 'text-[#09090B]',
    iconClass: 'text-[#09090B]',
    countBadgeClass: 'bg-[#FAFAFB] border border-[#09090B]/12 text-[#09090B]',
    perCategory: {
      hackathon: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#F4D9E6]',
        accentHex: '#9D174D',
        accentTextClass: 'text-[#9D174D]',
        spineClass: 'bg-[#9D174D]',
      },
      event: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#F6DFD0]',
        accentHex: '#C2410C',
        accentTextClass: 'text-[#C2410C]',
        spineClass: 'bg-[#C2410C]',
      },
      grant: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#D3ECE2]',
        accentHex: '#047857',
        accentTextClass: 'text-[#047857]',
        spineClass: 'bg-[#047857]',
      },
      venture_hub: {
        cardClass: 'bg-white',
        stageBgClass: 'bg-[#DCE1F7]',
        accentHex: '#4338CA',
        accentTextClass: 'text-[#4338CA]',
        spineClass: 'bg-[#4338CA]',
      },
    },
  },
  {
    id: 'charcoal-wink',
    num: '11',
    group: 'editorial',
    label: 'Charcoal + Wink',
    hint: 'Uniform #18181B matte charcoal with subtle bright accent icons & Explore link',
    swatch: 'linear-gradient(135deg, #18181B 58%, #34D399 58%)',
    isDark: true,
    borderClass: 'border border-white/10 shadow-[0_12px_30px_rgba(9,9,11,0.16)]',
    gridStyle: DARK_GRID_STYLE,
    titleClass: 'text-white',
    descClass: 'text-white/65',
    ctaClass: 'text-white',
    iconClass: 'text-white',
    countBadgeClass: 'bg-white/10 border border-white/15 text-white',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#18181B]',
        stageBgClass: 'bg-[#232329]',
        accentHex: '#F472B6',
        accentTextClass: 'text-[#F472B6]',
        spineClass: 'bg-[#F472B6]',
      },
      event: {
        cardClass: 'bg-[#18181B]',
        stageBgClass: 'bg-[#232329]',
        accentHex: '#FB923C',
        accentTextClass: 'text-[#FB923C]',
        spineClass: 'bg-[#FB923C]',
      },
      grant: {
        cardClass: 'bg-[#18181B]',
        stageBgClass: 'bg-[#232329]',
        accentHex: '#34D399',
        accentTextClass: 'text-[#34D399]',
        spineClass: 'bg-[#34D399]',
      },
      venture_hub: {
        cardClass: 'bg-[#18181B]',
        stageBgClass: 'bg-[#232329]',
        accentHex: '#818CF8',
        accentTextClass: 'text-[#818CF8]',
        spineClass: 'bg-[#818CF8]',
      },
    },
  },
  {
    id: 'classic-bold',
    num: '12',
    group: 'editorial',
    label: 'Classic Bold',
    hint: 'Original full-saturation primaries & 2.5px black outline for comparison',
    swatch: 'conic-gradient(#A31558, #CE4A12, #097456, #463EB8, #A31558)',
    isDark: true,
    borderClass: 'border-[2.5px] border-black',
    gridStyle: BOLD_BLACK_GRID_STYLE,
    titleClass: 'text-white',
    descClass: 'text-white/85',
    ctaClass: 'text-white',
    iconClass: 'text-white',
    countBadgeClass: 'bg-black/30 border border-white/25 text-white',
    perCategory: {
      hackathon: {
        cardClass: 'bg-[#A31558]',
        stageBgClass: 'bg-[#881049]',
        accentHex: '#FFFFFF',
        accentTextClass: 'text-white',
        spineClass: 'bg-white',
      },
      event: {
        cardClass: 'bg-[#CE4A12]',
        stageBgClass: 'bg-[#AD3D0D]',
        accentHex: '#FFFFFF',
        accentTextClass: 'text-white',
        spineClass: 'bg-white',
      },
      grant: {
        cardClass: 'bg-[#097456]',
        stageBgClass: 'bg-[#075D45]',
        accentHex: '#FFFFFF',
        accentTextClass: 'text-white',
        spineClass: 'bg-white',
      },
      venture_hub: {
        cardClass: 'bg-[#463EB8]',
        stageBgClass: 'bg-[#383196]',
        accentHex: '#FFFFFF',
        accentTextClass: 'text-white',
        spineClass: 'bg-white',
      },
    },
  },
];

const CATEGORY_LAYOUT_DIRECTIONS: ReadonlyArray<{
  id: CategoryLayoutDirectionId;
  num: string;
  label: string;
  hint: string;
}> = [
  {
    id: 'split-stage',
    num: '01',
    label: 'Editorial Stage',
    hint: 'Clean copy zone on left + dedicated portrait compartment on right',
  },
  {
    id: 'bento-framed',
    num: '02',
    label: 'Bento 2x2 Framed',
    hint: '2x2 bento cards with mascot framed cleanly inside a rounded stage tile',
  },
  {
    id: 'four-up-row',
    num: '03',
    label: '4-Up Slim Row',
    hint: 'All 4 categories across one horizontal desktop row with compact height',
  },
  {
    id: 'ledger-list',
    num: '04',
    label: 'Swiss Ledger',
    hint: 'Indexed architectural rows (01–04) with inline mascot avatar & count badge',
  },
  {
    id: 'asymmetric-1-3',
    num: '05',
    label: 'Hero + 3 Grid',
    hint: 'Wide Hackathons banner on top with 3 horizontal sibling cards underneath',
  },
  {
    id: 'vertical-poster',
    num: '06',
    label: 'Gallery Posters',
    hint: '4 tall vertical portrait-first poster cards with editorial captions below',
  },
  {
    id: 'compact-pill-dock',
    num: '07',
    label: 'Compact Dock',
    hint: 'Minimal low-profile control tiles keeping immediate focus on the feed',
  },
  {
    id: 'classic-2x2',
    num: '08',
    label: 'Classic 2x2 Pop',
    hint: 'Original 2x2 layout with popping mascot & corner scratchpad counter',
  },
];

/**
 * Accessible APG tablist / interactive bento category cards for switching between
 * opportunity groups, complete with live Color & Layout Explorer dock.
 */
export const OpportunityGroupTabs: React.FC<OpportunityGroupTabsProps> = ({
  activeGroup,
  onSelectGroup,
  counts,
  idPrefix = 'group',
  layoutId = 'opportunity-group-active-pill',
  variant = 'tabs',
  searchQuery = '',
  onSearchChange,
  opportunities = [],
}) => {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const shouldReduceMotion = useReducedMotion();

  const [colorDirId, setColorDirId] = useState<CategoryColorDirectionId>('neutral-halo');
  const [layoutDirId, setLayoutDirId] = useState<CategoryLayoutDirectionId>('split-stage');
  const [dockExpanded, setDockExpanded] = useState(true);
  const [dockClosed, setDockClosed] = useState(false);
  const [dockPos, setDockPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingDock, setIsDraggingDock] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (!isDraggingDock) return;
    const handleMove = (e: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      const maxX = Math.max(8, window.innerWidth - st.width - 8);
      const maxY = Math.max(8, window.innerHeight - st.height - 8);
      setDockPos({
        x: Math.min(maxX, Math.max(8, st.origX + (e.clientX - st.startX))),
        y: Math.min(maxY, Math.max(8, st.origY + (e.clientY - st.startY))),
      });
    };
    const handleEnd = () => {
      dragStateRef.current = null;
      setIsDraggingDock(false);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isDraggingDock]);

  const handleDockDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      width: rect.width,
      height: rect.height,
    };
    setDockPos({ x: rect.left, y: rect.top });
    setIsDraggingDock(true);
  };

  const activeColorIdx = Math.max(
    0,
    CATEGORY_COLOR_DIRECTIONS.findIndex((c) => c.id === colorDirId)
  );
  const colorSpec = CATEGORY_COLOR_DIRECTIONS[activeColorIdx];
  const activeLayoutIdx = Math.max(
    0,
    CATEGORY_LAYOUT_DIRECTIONS.findIndex((l) => l.id === layoutDirId)
  );
  const layoutSpec = CATEGORY_LAYOUT_DIRECTIONS[activeLayoutIdx];

  const stepColor = (delta: number) => {
    const next =
      (activeColorIdx + delta + CATEGORY_COLOR_DIRECTIONS.length) %
      CATEGORY_COLOR_DIRECTIONS.length;
    setColorDirId(CATEGORY_COLOR_DIRECTIONS[next].id);
  };

  const stepLayout = (delta: number) => {
    const next =
      (activeLayoutIdx + delta + CATEGORY_LAYOUT_DIRECTIONS.length) %
      CATEGORY_LAYOUT_DIRECTIONS.length;
    setLayoutDirId(CATEGORY_LAYOUT_DIRECTIONS[next].id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number, keys: OpportunityGroupTab[]) => {
    const isRtl =
      typeof document !== 'undefined' &&
      (document.dir === 'rtl' || getComputedStyle(document.documentElement).direction === 'rtl');
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (e.key === nextKey) {
      targetIndex = (idx + 1) % keys.length;
    } else if (e.key === prevKey) {
      targetIndex = (idx - 1 + keys.length) % keys.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = keys.length - 1;
    }

    if (targetIndex === null) return;
    e.preventDefault();
    const targetId = keys[targetIndex];
    onSelectGroup(targetId);
    requestAnimationFrame(() => tabRefs.current[targetId]?.focus());
  };

  if (variant === 'cards') {
    const singleColors = CATEGORY_COLOR_DIRECTIONS.filter((c) => c.group === 'single');
    const editorialColors = CATEGORY_COLOR_DIRECTIONS.filter((c) => c.group === 'editorial');
    const hasLeftSpine = colorSpec.id === 'swiss-spine';
    const isWinkMode = colorSpec.id === 'charcoal-wink';
    const isNeutralHalo = colorSpec.id === 'neutral-halo';

    const renderExploreCta = (catTokens: PerCategoryColorTokens, compact = false) => (
      <div
        className={`inline-flex items-center gap-1.5 ${
          compact ? 'text-[12px]' : 'rally-bento-cta'
        } font-semibold ${isWinkMode ? catTokens.accentTextClass : colorSpec.ctaClass}`}
      >
        <span className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5">
          Explore
        </span>
        <span className="relative inline-flex w-4 h-3.5 overflow-hidden items-center">
          <ArrowRight
            aria-hidden="true"
            className="w-3.5 h-3.5 stroke-[2.25] rtl:-scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-5"
          />
          <ArrowRight
            aria-hidden="true"
            className="w-3.5 h-3.5 stroke-[2.25] rtl:-scale-x-100 absolute start-0 -translate-x-5 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0"
          />
        </span>
      </div>
    );

    const renderCountPill = (count: number) => (
      <span
        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-mono font-bold tabular-nums shrink-0 ${colorSpec.countBadgeClass}`}
      >
        <span>{count}</span>
        <span className="opacity-60 text-[10px]">open</span>
      </span>
    );

    const renderCategoryCard = (card: GroupCardMeta, idx: number) => {
      const Icon = card.icon;
      const count = counts[card.id] ?? 0;
      const beat = 2.0 + idx * 0.14;
      const catTokens = colorSpec.perCategory[card.id];
      const iconStyle = isWinkMode || isNeutralHalo ? { color: catTokens.accentHex } : undefined;
      const isHeroFirst = layoutDirId === 'asymmetric-1-3' && idx === 0;

      // 1. Editorial Stage: clean reading left + dedicated portrait compartment right
      if (layoutDirId === 'split-stage') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-2xl ${colorSpec.borderClass} ${catTokens.cardClass} flex items-stretch justify-between text-start transition-[transform,box-shadow,filter] duration-250 hover:-translate-y-0.5 active:translate-y-0 min-w-0 min-h-[128px]`}
          >
            {hasLeftSpine && (
              <span aria-hidden="true" className={`w-1.5 shrink-0 ${catTokens.spineClass}`} />
            )}

            <div className="relative z-10 flex-1 min-w-0 p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span style={iconStyle} className={`inline-flex items-center gap-2 ${colorSpec.iconClass}`}>
                  <Icon aria-hidden="true" className="w-5 h-5 stroke-[1.9]" />
                  <span className="font-mono text-[10.5px] font-bold opacity-55">
                    0{idx + 1}
                  </span>
                </span>
                {renderCountPill(count)}
              </div>

              <div>
                <h3 className={`rally-bento-title font-bold tracking-tight ${colorSpec.titleClass}`}>
                  {card.label}
                </h3>
                <p className={`rally-bento-desc leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}>
                  {card.description}
                </p>
              </div>

              <div className="pt-0.5">{renderExploreCta(catTokens, true)}</div>
            </div>

            <div
              className={`relative w-[104px] sm:w-[122px] shrink-0 border-s ${
                colorSpec.isDark ? 'border-white/10' : 'border-black/10'
              } ${catTokens.stageBgClass} flex items-end justify-center overflow-hidden select-none`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={colorSpec.gridStyle}
              />
              {card.avatarSrc && (
                <img
                  src={card.avatarSrc}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-[92px] sm:w-[104px] h-[108px] sm:h-[118px] object-contain object-bottom transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.07] group-hover:-translate-y-0.5"
                />
              )}
            </div>
          </Link>
        );
      }

      // 2. Bento 2x2 Framed: mascot tucked cleanly inside a framed card stage tile
      if (layoutDirId === 'bento-framed') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-2xl ${colorSpec.borderClass} ${catTokens.cardClass} p-4 sm:p-5 flex items-center justify-between gap-4 text-start transition-[transform,filter] duration-250 hover:-translate-y-0.5 min-w-0`}
          >
            {hasLeftSpine && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 w-1.5 ${catTokens.spineClass}`}
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={colorSpec.gridStyle}
            />

            <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  style={iconStyle}
                  className={`w-8 h-8 rounded-lg ${catTokens.stageBgClass} flex items-center justify-center shrink-0 ${colorSpec.iconClass}`}
                >
                  <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </span>
                {renderCountPill(count)}
              </div>

              <div>
                <h3 className={`rally-bento-title font-bold tracking-tight ${colorSpec.titleClass}`}>
                  {card.label}
                </h3>
                <p className={`rally-bento-desc leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}>
                  {card.description}
                </p>
              </div>

              {renderExploreCta(catTokens, true)}
            </div>

            <div
              className={`relative z-10 w-[86px] h-[98px] sm:w-[96px] sm:h-[108px] rounded-xl ${catTokens.stageBgClass} border ${
                colorSpec.isDark ? 'border-white/15' : 'border-black/10'
              } overflow-hidden flex items-end justify-center shrink-0 select-none`}
            >
              {card.avatarSrc && (
                <img
                  src={card.avatarSrc}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-[90px] sm:h-[100px] object-contain object-bottom transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110"
                />
              )}
            </div>
          </Link>
        );
      }

      // 3. 4-Up Slim Row: single row across desktop
      if (layoutDirId === 'four-up-row') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-xl ${colorSpec.borderClass} ${catTokens.cardClass} p-3.5 sm:p-4 flex flex-col justify-between gap-3 text-start transition-[transform,filter] duration-250 hover:-translate-y-0.5 min-w-0 min-h-[156px]`}
          >
            {hasLeftSpine && (
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${catTokens.spineClass}`}
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={colorSpec.gridStyle}
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span style={iconStyle} className={colorSpec.iconClass}>
                <Icon aria-hidden="true" className="w-5 h-5 stroke-[1.9]" />
              </span>
              {renderCountPill(count)}
            </div>

            <div className="relative z-10 min-w-0">
              <h3 className={`text-[15.5px] font-bold tracking-tight ${colorSpec.titleClass}`}>
                {card.label}
              </h3>
              <p className={`text-[11.5px] leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}>
                {card.description}
              </p>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-2 pt-1">
              {renderExploreCta(catTokens, true)}
              <div
                className={`w-12 h-12 rounded-xl ${catTokens.stageBgClass} overflow-hidden flex items-end justify-center shrink-0 -mb-1 -me-1 select-none`}
              >
                {card.avatarSrc && (
                  <img
                    src={card.avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-11 h-11 object-contain object-bottom transition-transform duration-300 group-hover:scale-110"
                  />
                )}
              </div>
            </div>
          </Link>
        );
      }

      // 4. Swiss Ledger: architectural numbered index cards
      if (layoutDirId === 'ledger-list') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-xl ${colorSpec.borderClass} ${catTokens.cardClass} px-4 py-3.5 flex items-center justify-between gap-3 text-start transition-[transform,filter] duration-200 hover:-translate-y-0.5 min-w-0`}
          >
            {hasLeftSpine && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 w-1.5 ${catTokens.spineClass}`}
              />
            )}

            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div
                className={`w-12 h-12 rounded-xl ${catTokens.stageBgClass} border ${
                  colorSpec.isDark ? 'border-white/15' : 'border-black/10'
                } overflow-hidden flex items-end justify-center shrink-0 select-none`}
              >
                {card.avatarSrc && (
                  <img
                    src={card.avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-11 h-11 object-contain object-bottom transition-transform duration-300 group-hover:scale-110"
                  />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    style={iconStyle}
                    className={`font-mono text-[10px] font-bold opacity-60 ${colorSpec.titleClass}`}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className={`text-[15px] font-bold tracking-tight truncate ${colorSpec.titleClass}`}>
                    {card.label}
                  </h3>
                </div>
                <p className={`text-[12px] leading-snug mt-0.5 line-clamp-1 ${colorSpec.descClass}`}>
                  {card.description}
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2.5 shrink-0">
              {renderCountPill(count)}
              <ArrowRight
                aria-hidden="true"
                className={`w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 ${
                  isWinkMode ? catTokens.accentTextClass : colorSpec.ctaClass
                }`}
              />
            </div>
          </Link>
        );
      }

      // 5. Asymmetric Hero + 3: Hackathons grand horizontal hero above 3 cards
      if (layoutDirId === 'asymmetric-1-3') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-2xl ${colorSpec.borderClass} ${catTokens.cardClass} ${
              isHeroFirst ? 'md:col-span-3 p-5 sm:p-6 min-h-[132px]' : 'p-4 min-h-[144px]'
            } flex items-stretch justify-between gap-4 text-start transition-[transform,filter] duration-250 hover:-translate-y-0.5 min-w-0`}
          >
            {hasLeftSpine && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 w-1.5 ${catTokens.spineClass}`}
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={colorSpec.gridStyle}
            />

            <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span style={iconStyle} className={colorSpec.iconClass}>
                  <Icon aria-hidden="true" className={isHeroFirst ? 'w-6 h-6 stroke-[1.9]' : 'w-5 h-5 stroke-[1.9]'} />
                </span>
                {renderCountPill(count)}
              </div>

              <div>
                <h3
                  className={`${
                    isHeroFirst ? 'text-[20px] sm:text-[22px]' : 'text-[16px]'
                  } font-bold tracking-tight ${colorSpec.titleClass}`}
                >
                  {card.label}
                </h3>
                <p className={`text-[12.5px] leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}>
                  {card.description}
                </p>
              </div>

              {renderExploreCta(catTokens, !isHeroFirst)}
            </div>

            <div
              className={`relative z-10 ${
                isHeroFirst ? 'w-[116px] sm:w-[138px] -mb-5 -me-2' : 'w-[68px] -mb-4 -me-1'
              } flex items-end justify-center shrink-0 select-none`}
            >
              {card.avatarSrc && (
                <img
                  src={card.avatarSrc}
                  alt=""
                  aria-hidden="true"
                  className={`w-full ${
                    isHeroFirst ? 'h-[116px] sm:h-[126px]' : 'h-[82px]'
                  } object-contain object-bottom transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105`}
                />
              )}
            </div>
          </Link>
        );
      }

      // 6. Gallery Posters: 4 vertical portrait-first poster cards
      if (layoutDirId === 'vertical-poster') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-2xl ${colorSpec.borderClass} ${catTokens.cardClass} flex flex-col text-start transition-[transform,filter] duration-250 hover:-translate-y-0.5 min-w-0`}
          >
            <div
              className={`relative h-[108px] w-full ${catTokens.stageBgClass} border-b ${
                colorSpec.isDark ? 'border-white/10' : 'border-black/10'
              } flex items-end justify-center overflow-hidden select-none`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={colorSpec.gridStyle}
              />
              <div className="absolute top-2.5 inset-x-3 z-20 flex items-center justify-between">
                <span style={iconStyle} className={colorSpec.iconClass}>
                  <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </span>
                {renderCountPill(count)}
              </div>
              {card.avatarSrc && (
                <img
                  src={card.avatarSrc}
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 w-[86px] h-[94px] object-contain object-bottom transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105"
                />
              )}
            </div>

            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div>
                <h3 className={`text-[15px] font-bold tracking-tight ${colorSpec.titleClass}`}>
                  {card.label}
                </h3>
                <p className={`text-[11.5px] leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}>
                  {card.description}
                </p>
              </div>
              {renderExploreCta(catTokens, true)}
            </div>
          </Link>
        );
      }

      // 7. Compact Pill Dock: low-profile sleek tiles
      if (layoutDirId === 'compact-pill-dock') {
        return (
          <Link
            key={card.id}
            to={`/discover/${card.id}`}
            id={`${idPrefix}-card-${card.id}`}
            data-swarm-box="card"
            data-swarm-beat={beat}
            className={`group relative overflow-hidden rounded-xl ${colorSpec.borderClass} ${catTokens.cardClass} px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-[transform,filter] duration-200 hover:-translate-y-0.5 min-w-0`}
          >
            {hasLeftSpine && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 w-1 ${catTokens.spineClass}`}
              />
            )}
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-full ${catTokens.stageBgClass} overflow-hidden flex items-end justify-center shrink-0 border ${
                  colorSpec.isDark ? 'border-white/15' : 'border-black/10'
                }`}
              >
                {card.avatarSrc && (
                  <img
                    src={card.avatarSrc}
                    alt=""
                    aria-hidden="true"
                    className="w-8 h-8 object-contain object-bottom transition-transform duration-200 group-hover:scale-110"
                  />
                )}
              </div>
              <div className="min-w-0">
                <h3 className={`text-[13.5px] font-bold tracking-tight truncate ${colorSpec.titleClass}`}>
                  {card.label}
                </h3>
                <span className={`text-[11px] font-mono opacity-65 ${colorSpec.titleClass}`}>
                  {count} live
                </span>
              </div>
            </div>
            <ArrowRight
              aria-hidden="true"
              className={`w-3.5 h-3.5 stroke-[2.1] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 ${
                isWinkMode ? catTokens.accentTextClass : colorSpec.ctaClass
              }`}
            />
          </Link>
        );
      }

      // 8. Classic 2x2 Pop (original card geometry tested with any color direction)
      return (
        <Link
          key={card.id}
          to={`/discover/${card.id}`}
          id={`${idPrefix}-card-${card.id}`}
          data-swarm-box="card"
          data-swarm-beat={beat}
          className={`group relative overflow-hidden rounded-2xl ${colorSpec.borderClass} ${catTokens.cardClass} p-3.5 sm:p-4 flex items-stretch justify-between gap-3 text-start transition-[transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:brightness-[1.03] active:translate-y-0 active:scale-[0.985] min-w-0 min-h-[116px]`}
        >
          {hasLeftSpine && (
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 start-0 z-20 w-1.5 ${catTokens.spineClass}`}
            />
          )}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] group-hover:translate-x-1"
            style={colorSpec.gridStyle}
          />

          <ScratchpadCounter
            count={count}
            data-swarm-quiet=""
            data-swarm-beat={beat + 0.24}
            className="absolute top-3 end-3.5 sm:top-3.5 sm:end-4 z-20 w-[34px] h-[42px]"
          />

          <div className="relative z-10 flex-1 flex flex-col justify-between min-w-0 py-0.5">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  data-swarm-pop
                  data-swarm-beat={beat + 0.14}
                  style={iconStyle}
                  className={`inline-flex items-center justify-center flex-shrink-0 ${colorSpec.iconClass}`}
                >
                  <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6">
                    <Icon aria-hidden="true" className="w-7 h-7 stroke-[1.75]" />
                  </span>
                </span>
              </div>

              <h3
                data-swarm-text
                data-swarm-beat={beat + 0.18}
                className={`rally-bento-title font-semibold tracking-tight mt-2 ${colorSpec.titleClass}`}
              >
                {card.label}
              </h3>

              <p
                data-swarm-text
                data-swarm-beat={beat + 0.26}
                className={`rally-bento-desc leading-snug mt-0.5 line-clamp-2 ${colorSpec.descClass}`}
              >
                {card.description}
              </p>
            </div>

            <div data-swarm-quiet data-swarm-beat={beat + 0.36} className="mt-2.5">
              {renderExploreCta(catTokens)}
            </div>
          </div>

          <div
            data-swarm-pop
            data-swarm-beat={beat + 0.18}
            className="relative z-10 w-[86px] sm:w-[100px] -mb-4 sm:-mb-5 me-5 sm:me-6 flex-shrink-0 flex items-end justify-center select-none"
          >
            {card.avatarSrc ? (
              <img
                src={card.avatarSrc}
                alt=""
                aria-hidden="true"
                className="w-full h-[106px] sm:h-[116px] object-contain object-bottom origin-bottom pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.09] group-hover:-translate-y-1 group-hover:-rotate-2"
              />
            ) : (
              <div className="mb-4 sm:mb-5 w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Icon aria-hidden="true" className="w-7 h-7 stroke-[1.75]" />
              </div>
            )}
          </div>
        </Link>
      );
    };

    const navGridClass =
      layoutDirId === 'four-up-row' ||
      layoutDirId === 'vertical-poster' ||
      layoutDirId === 'compact-pill-dock'
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5'
        : layoutDirId === 'asymmetric-1-3'
          ? 'grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4'
          : 'grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4';

    return (
      <div className="space-y-5 sm:space-y-6 pt-3 sm:pt-4 min-w-0">
        {/* Full-width elongated search bar */}
        <div className="w-full">
          <DiscoverSearchBar
            id={`${idPrefix}-search`}
            value={searchQuery}
            onChange={(q) => onSearchChange?.(q)}
            activeGroup={activeGroup}
            onSelectGroup={onSelectGroup}
            counts={counts}
            opportunities={opportunities}
          />
        </div>

        {/* Category Bento Grid */}
        <nav aria-label="Explore opportunity categories" className={navGridClass}>
          {GROUP_CARDS.map((card, idx) => renderCategoryCard(card, idx))}
        </nav>

        {dockClosed && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setDockClosed(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090B]/90 text-white hover:bg-[#09090B] text-[11px] font-semibold cursor-pointer shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
              <span>
                Bento Lab ({colorSpec.num} {colorSpec.label} · {layoutSpec.num} {layoutSpec.label})
              </span>
            </button>
          </div>
        )}

        {!dockClosed &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              ref={dockRef}
              style={
                dockPos
                  ? {
                      position: 'fixed',
                      left: dockPos.x,
                      top: dockPos.y,
                      zIndex: 9999,
                    }
                  : {
                      position: 'fixed',
                      bottom: 14,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 9999,
                    }
              }
              role="region"
              aria-label="Category bento color and layout directions"
              className="flex flex-col gap-2 rounded-2xl bg-[#09090B]/95 backdrop-blur-md border border-white/15 px-3.5 py-2.5 shadow-[0_18px_48px_rgba(9,9,11,0.42)] text-white select-none w-fit max-w-[95vw]"
            >
              <div
                onPointerDown={handleDockDragStart}
                title="Drag to move"
                className={`flex flex-wrap items-center justify-between gap-2.5 touch-none ${
                  isDraggingDock ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <GripVertical className="w-3.5 h-3.5 text-white/45 shrink-0" aria-hidden="true" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/60 whitespace-nowrap">
                    Categories
                  </span>

                  <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous color direction"
                      onClick={() => stepColor(-1)}
                      className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="inline-flex items-center gap-1.5 px-1.5 text-[11px] font-bold whitespace-nowrap">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                        style={{ background: colorSpec.swatch }}
                      />
                      {colorSpec.num} {colorSpec.label}
                    </span>
                    <button
                      type="button"
                      aria-label="Next color direction"
                      onClick={() => stepColor(1)}
                      className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous layout direction"
                      onClick={() => stepLayout(-1)}
                      className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 text-[11px] font-bold whitespace-nowrap">
                      L{layoutSpec.num} {layoutSpec.label}
                    </span>
                    <button
                      type="button"
                      aria-label="Next layout direction"
                      onClick={() => stepLayout(1)}
                      className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="hidden xl:inline text-[11px] text-white/60 truncate max-w-[260px]">
                    {colorSpec.hint}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDockExpanded((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-semibold cursor-pointer"
                  >
                    {dockExpanded ? 'Hide' : 'Compare 12×8'}
                  </button>
                  <button
                    type="button"
                    aria-label="Close category explorer"
                    onClick={() => setDockClosed(true)}
                    className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {dockExpanded && (
                <div className="space-y-1.5 pt-1.5 border-t border-white/10 max-w-[920px]">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-white/45 pe-1 whitespace-nowrap">
                      One-Color:
                    </span>
                    {singleColors.map((opt) => {
                      const active = colorDirId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.hint}
                          onClick={() => setColorDirId(opt.id)}
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#09090B] shadow-xs'
                              : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full border shrink-0 ${
                              active ? 'border-black/25' : 'border-white/30'
                            }`}
                            style={{ background: opt.swatch }}
                          />
                          <span className="opacity-55 font-mono">{opt.num}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-white/45 pe-1 whitespace-nowrap">
                      Play + Serious:
                    </span>
                    {editorialColors.map((opt) => {
                      const active = colorDirId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.hint}
                          onClick={() => setColorDirId(opt.id)}
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#09090B] shadow-xs'
                              : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full border shrink-0 ${
                              active ? 'border-black/25' : 'border-white/30'
                            }`}
                            style={{ background: opt.swatch }}
                          />
                          <span className="opacity-55 font-mono">{opt.num}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/10">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-white/45 pe-1 whitespace-nowrap">
                      Layout:
                    </span>
                    {CATEGORY_LAYOUT_DIRECTIONS.map((opt) => {
                      const active = layoutDirId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.hint}
                          onClick={() => setLayoutDirId(opt.id)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#FFD700] text-[#09090B] shadow-xs'
                              : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          <span className="opacity-65 font-mono">{opt.num}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>,
            document.body
          )}
      </div>
    );
  }

  const tabKeys = OPPORTUNITY_GROUP_TABS.map((t) => t.id);

  return (
    <div data-swarm-box="blue" data-swarm-beat="2.0" className="bg-[#EAEAEF] p-1.5 rounded-2xl max-w-full min-w-0">
      <div
        role="tablist"
        aria-label="Opportunity groups"
        className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain snap-x snap-proximity md:snap-none md:overflow-visible md:flex-wrap no-scrollbar"
      >
        {OPPORTUNITY_GROUP_TABS.map((tab, idx) => {
          const isActive = activeGroup === tab.id;
          const Icon = tab.id === 'all' ? Layers : CATEGORY_THEMES[tab.id].icon;
          const count = counts[tab.id] ?? 0;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => handleKeyDown(e, idx, tabKeys)}
              onClick={() => onSelectGroup(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] whitespace-nowrap snap-start min-h-[38px] flex-shrink-0 transition-colors duration-150 active:scale-[0.96] ${
                isActive
                  ? 'text-[#18181B] font-semibold'
                  : 'text-[#52525B] font-medium hover:text-[#18181B]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 460, damping: 34 }
                  }
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#FFFFFF] rounded-xl"
                />
              )}
              <Icon
                data-swarm-quiet
                data-swarm-beat={2.15 + idx * 0.14}
                aria-hidden="true"
                className={`relative z-10 w-3.5 h-3.5 flex-shrink-0 ${
                  isActive ? 'text-[#18181B] stroke-[2]' : 'text-[#52525B] stroke-[1.75]'
                }`}
              />
              <span data-swarm-text data-swarm-beat={2.2 + idx * 0.16} className="relative z-10">{tab.label}</span>
              <ScratchpadCounter
                count={count}
                data-swarm-quiet=""
                data-swarm-beat={2.3 + idx * 0.14}
                className="relative z-10 w-[22px] h-[27px]"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
