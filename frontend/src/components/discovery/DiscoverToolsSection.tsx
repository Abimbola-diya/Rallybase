import React, { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowUpRight01Icon,
  AudioWave01Icon,
  BlockGameIcon,
  DialpadSquare01Icon,
  MessageMultiple02Icon,
  NotebookPenIcon,
  PresentationLineChart02Icon,
  Route01Icon,
  UserGroupIcon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { CalendarSyncModal } from '../calendar/CalendarSyncModal';
import {
  ExplainerTopBorderArtwork,
  EXPLAINER_THEME_OPTIONS,
  EXPLAINER_TOP_BORDER_OPTIONS,
  ExplainerTopBorderThumb,
  MARQUEE_HOVER_OPTIONS,
  MarqueeHoverThumb,
  MARQUEE_SIZE_OPTIONS,
  MarqueeSizeThumb,
  resolveExplainerTheme,
  resolveMarqueeSizeSpec,
  resolveToolAccentShape,
  ToolAccentVector,
  type ExplainerThemeVariant,
  type ExplainerTopBorderVariant,
  type MarqueeBoxSizeVariant,
  type MarqueeHoverVariant,
} from './ExplainerTopCrewVector';

export {
  EXPLAINER_THEME_OPTIONS,
  EXPLAINER_TOP_BORDER_OPTIONS,
  ExplainerTopBorderThumb,
  MARQUEE_HOVER_OPTIONS,
  MarqueeHoverThumb,
  MARQUEE_SIZE_OPTIONS,
  MarqueeSizeThumb,
  type ExplainerThemeVariant,
  type ExplainerTopBorderVariant,
  type MarqueeBoxSizeVariant,
  type MarqueeHoverVariant,
};

type HugeIconData = React.ComponentProps<typeof HugeiconsIcon>['icon'];

interface ToolItem {
  id: string;
  label: string;
  description: string;
  longDescription: string;
  highlights: readonly string[];
  tileClass: string;
  warmTileClass: string;
  badge?: string;
  workspaceTab?: string;
  modalAction?: 'calendar';
  iconDef: HugeIconData;
  iconSize?: number;
  pastelColor: string;
}

const DISCOVER_TOOLS: ToolItem[] = [
  {
    id: 'idea-lab',
    label: 'Idea Lab',
    description: 'Generate winning project angles tailored to hackathon tracks and judging criteria.',
    longDescription:
      "Got an idea, or looking for one? Every good idea deserves a little investigation. Start with a competition theme, a problem you've spotted, or a rough idea. Idea Lab helps you explore the market, see who's already solving it, spot the gaps, and figure out what could make yours different and worth building. Less guesswork, more reason to build.",
    highlights: [
      'Idea generation',
      'Competitor research',
      'Market sizing',
      'Feature breakdown',
      'Differentiation',
    ],
    tileClass: 'bg-[#F3EEFE] group-hover:bg-[#EAE1FD]',
    warmTileClass: 'bg-[#F3F2EF] group-hover:bg-[#E9E7E2]',
    workspaceTab: 'ideas',
    iconDef: BlockGameIcon,
    iconSize: 24,
    pastelColor: '#7C3AED',
  },
  {
    id: 'spaces',
    label: 'Spaces',
    description: 'Organize multi-track hackathon rooms, team workflows, and shared project hubs.',
    longDescription:
      "Found something worth going after? Give it a Space. Its application requirements, important dates, research, ideas and team all have a place to live. Keep track of what you've done, what's left to do and what comes next. No more scattered links, forgotten deadlines or wondering where you saved that document.",
    highlights: ['Dates & docs', 'Track progress', 'Team hub'],
    tileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    warmTileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    iconDef: Route01Icon,
    iconSize: 23,
    pastelColor: '#18181B',
  },
  {
    id: 'slide-deck',
    label: 'Slide Deck',
    description: 'Build structured pitch deck outlines from competition templates.',
    longDescription:
      "Got a project to pitch? Don't start with a blank slide. Connect your GitHub repo and let Slide Deck look through what you've built, pick out what matters and turn it into a presentation with a story worth telling. The slides are generated for you, but the final say on how they look is still yours.",
    highlights: ['From your repo', 'Story-first slides', 'Your final say'],
    tileClass: 'bg-[#EBF0FF] group-hover:bg-[#E0E8FF]',
    warmTileClass: 'bg-[#F3F2EF] group-hover:bg-[#E9E7E2]',
    workspaceTab: 'pitch_documents',
    iconDef: PresentationLineChart02Icon,
    iconSize: 23,
    pastelColor: '#3B5BDB',
  },
  {
    id: 'demo-studio',
    label: 'Demo Studio',
    description: 'Plan walkthrough scenes, timecaps, and demo video recordings.',
    longDescription:
      "A good product demo is more than a screen recording. Give Demo Studio your project details and, where supported, your GitHub repo. It'll figure out what features are worth showing, put together a walkthrough, write the script and plan the scenes. Review it, make a few tweaks and turn it into a demo video. No more recording random clicks and hoping people get it.",
    highlights: ['Feature picks', 'Script & scenes', 'Demo video'],
    tileClass: 'bg-[#E6F7F0] group-hover:bg-[#D5F2E6]',
    warmTileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    workspaceTab: 'showcase',
    iconDef: Video01Icon,
    iconSize: 23,
    pastelColor: '#158059',
  },
  {
    id: 'pitch-coach',
    label: 'Pitch Coach',
    description: 'Rehearse live delivery with pacing telemetry and speaker cues.',
    longDescription:
      "Got your slides? Now let's work on what you'll say. Pitch Coach turns your presentation into a speaking script, tells you what to cover on each slide and helps you practise within your time limit. As you rehearse, it follows along, keeps your place and shows you where you rushed, skipped something or ran out of time. No more getting to your best slide just as the buzzer goes off.",
    highlights: ['Know what to say', 'Practise out loud', 'Beat the clock'],
    tileClass: 'bg-[#E6F6F9] group-hover:bg-[#D4EFF4]',
    warmTileClass: 'bg-[#F3F2EF] group-hover:bg-[#E9E7E2]',
    workspaceTab: 'pitch_documents',
    iconDef: AudioWave01Icon,
    iconSize: 23,
    pastelColor: '#0E7490',
  },
  {
    id: 'proposal-ai',
    label: 'Proposal AI',
    description: 'Draft tailored grant responses and submission answers quickly.',
    longDescription:
      "Got a proposal to write? Whether it's for a grant, an accelerator or a hackathon, Proposal AI helps put it together. It uses what you've already shared about your project to write the proposal, follow the required structure and cover what the organisers are asking for. No staring at a blank page or starting from scratch. Just review, make it yours and get it ready to send.",
    highlights: ['Grant proposals', 'Ready-to-edit drafts', 'Structured document'],
    tileClass: 'bg-[#F6EBE9] group-hover:bg-[#EFE0DD]',
    warmTileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    workspaceTab: 'application',
    iconDef: NotebookPenIcon,
    iconSize: 23,
    pastelColor: '#B85353',
  },
  {
    id: 'team-finder',
    label: 'Teams',
    description: 'Find teammates with complementary engineering, design, and pitch skills.',
    longDescription:
      "Need a teammate, or looking for a team? Tell Teams what you're building, what skills you're missing or what you can bring to the table. Find people working towards the same opportunity, invite them in and get building together. Because having five backend developers and no designer is still a team problem.",
    highlights: ['Find your teammates', 'Fill skill gaps', 'Team invitations'],
    tileClass: 'bg-[#E8F6EE] group-hover:bg-[#D8EFE2]',
    warmTileClass: 'bg-[#F3F2EF] group-hover:bg-[#E9E7E2]',
    badge: 'New',
    workspaceTab: 'team',
    iconDef: UserGroupIcon,
    iconSize: 23,
    pastelColor: '#047857',
  },
  {
    id: 'community',
    label: 'Community',
    description: 'Connect with fellow builders, share demos, and get peer feedback.',
    longDescription:
      "Built something worth showing? Don't keep it buried in your group chat. Put your project in front of other builders, get it discovered by people interested in what you're making, and give it a chance to reach a bigger audience. Got a hackathon entry that needs votes? Rally helps you get it seen, then sends supporters to the official voting page.",
    highlights: ['Beyond group chats', 'Share your work', 'Get seen'],
    tileClass: 'bg-[#F5EFEA] group-hover:bg-[#EDE3DB]',
    warmTileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    workspaceTab: 'community',
    iconDef: MessageMultiple02Icon,
    iconSize: 23,
    pastelColor: '#8C6239',
  },
];

export type ToolTileColorStyle =
  | 'berry-mono'
  | 'orange-mono'
  | 'violet-mono'
  | 'cobalt-mono'
  | 'forest-mono'
  | 'berry-orange'
  | 'rally-trio'
  | 'stone-spectrum'
  | 'warm-earth'
  | 'vivid-white'
  | 'spaces-mono'
  | 'pastel';

export const TOOL_TILE_COLOR_OPTIONS: ReadonlyArray<{
  id: ToolTileColorStyle;
  label: string;
  swatch: string;
}> = [
    { id: 'berry-mono', label: 'Berry', swatch: '#7D0D42' },
    { id: 'orange-mono', label: 'Spark Orange', swatch: '#D94E1F' },
    { id: 'violet-mono', label: 'Rally Violet', swatch: '#6B35EC' },
    { id: 'cobalt-mono', label: 'Cobalt', swatch: '#1D4ED8' },
    { id: 'forest-mono', label: 'Forest', swatch: '#065F46' },
    { id: 'berry-orange', label: 'Berry + Orange', swatch: 'linear-gradient(135deg, #7D0D42 50%, #D94E1F 50%)' },
    { id: 'rally-trio', label: 'Rally Trio', swatch: 'conic-gradient(#6B35EC, #D94E1F, #7D0D42, #6B35EC)' },
    { id: 'stone-spectrum', label: 'Stone + Color', swatch: 'linear-gradient(135deg, #EDEDEF 45%, #6B35EC 55%)' },
    { id: 'warm-earth', label: 'Warm Earth', swatch: 'linear-gradient(135deg, #9A3412 50%, #A16207 50%)' },
    { id: 'vivid-white', label: 'Vivid + Crisp', swatch: 'conic-gradient(#5B21B6, #1D4ED8, #047857, #C2410C, #5B21B6)' },
    { id: 'spaces-mono', label: 'Spaces Black', swatch: '#18181B' },
    { id: 'pastel', label: 'Current Pastel', swatch: 'conic-gradient(#EAE1FD, #E0E8FF, #D5F2E6, #EFE0DD, #EAE1FD)' },
  ];

const VIVID_TOOL_COLORS: Record<string, string> = {
  'idea-lab': '#5B21B6',
  spaces: '#7D0D42',
  'slide-deck': '#1D4ED8',
  'demo-studio': '#047857',
  'pitch-coach': '#0E7490',
  'proposal-ai': '#C2410C',
  'team-finder': '#0F766E',
  community: '#92400E',
  'calendar-sync': '#B45309',
};

const RALLY_TRIO_SLOTS: ReadonlyArray<{ tileClass: string; iconColor: string }> = [
  { tileClass: 'bg-[#F4F0FF] group-hover:bg-[#EAE2FF]', iconColor: '#6B35EC' },
  { tileClass: 'bg-[#FFF3ED] group-hover:bg-[#FFE6D9]', iconColor: '#D94E1F' },
  { tileClass: 'bg-[#FDF2F7] group-hover:bg-[#FCE7F3]', iconColor: '#7D0D42' },
];

const WARM_EARTH_SLOTS: ReadonlyArray<{ tileClass: string; iconColor: string }> = [
  { tileClass: 'bg-[#FFF3ED] group-hover:bg-[#FFE6D9]', iconColor: '#9A3412' },
  { tileClass: 'bg-[#FEF9E7] group-hover:bg-[#FDF0C4]', iconColor: '#A16207' },
  { tileClass: 'bg-[#FDF2F7] group-hover:bg-[#FCE7F3]', iconColor: '#7D0D42' },
  { tileClass: 'bg-[#F7F1EB] group-hover:bg-[#EFE4D8]', iconColor: '#78350F' },
];

const TOOL_INDEX_BY_ID: Record<string, number> = Object.fromEntries(
  DISCOVER_TOOLS.map((t, idx) => [t.id, idx])
);

function resolveToolTileAppearance(
  tool: Pick<ToolItem, 'id' | 'tileClass' | 'warmTileClass' | 'pastelColor'>,
  style: ToolTileColorStyle,
  isDarkSurface: boolean
): { tileClass: string; iconColor: string; strokeWidth: number } {
  const idx = TOOL_INDEX_BY_ID[tool.id] ?? 0;

  switch (style) {
    case 'berry-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-[#831843]/30 group-hover:bg-[#831843]/45'
          : 'bg-[#FDF2F7] group-hover:bg-[#FCE7F3]',
        iconColor: isDarkSurface ? '#F9A8D4' : '#7D0D42',
        strokeWidth: 1.75,
      };
    case 'orange-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-[#9A3412]/30 group-hover:bg-[#9A3412]/45'
          : 'bg-[#FFF3ED] group-hover:bg-[#FFE6D9]',
        iconColor: isDarkSurface ? '#FDBA74' : '#D94E1F',
        strokeWidth: 1.75,
      };
    case 'violet-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-[#5B21B6]/30 group-hover:bg-[#5B21B6]/45'
          : 'bg-[#F3EEFE] group-hover:bg-[#EAE1FD]',
        iconColor: isDarkSurface ? '#C4B5FD' : '#6B35EC',
        strokeWidth: 1.75,
      };
    case 'cobalt-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-[#1E40AF]/30 group-hover:bg-[#1E40AF]/45'
          : 'bg-[#EFF4FF] group-hover:bg-[#E1EAFF]',
        iconColor: isDarkSurface ? '#93C5FD' : '#1D4ED8',
        strokeWidth: 1.75,
      };
    case 'forest-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-[#065F46]/30 group-hover:bg-[#065F46]/45'
          : 'bg-[#ECFDF5] group-hover:bg-[#D1FAE5]',
        iconColor: isDarkSurface ? '#6EE7B7' : '#065F46',
        strokeWidth: 1.75,
      };
    case 'berry-orange': {
      const useOrange = idx % 2 === 1;
      return useOrange
        ? {
          tileClass: 'bg-[#FFF3ED] group-hover:bg-[#FFE6D9]',
          iconColor: '#D94E1F',
          strokeWidth: 1.75,
        }
        : {
          tileClass: 'bg-[#FDF2F7] group-hover:bg-[#FCE7F3]',
          iconColor: '#7D0D42',
          strokeWidth: 1.75,
        };
    }
    case 'rally-trio': {
      const slot = RALLY_TRIO_SLOTS[idx % RALLY_TRIO_SLOTS.length];
      return {
        tileClass: slot.tileClass,
        iconColor: slot.iconColor,
        strokeWidth: 1.75,
      };
    }
    case 'stone-spectrum':
      return {
        tileClass: isDarkSurface
          ? 'bg-white/10 group-hover:bg-white/15'
          : 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
        iconColor: VIVID_TOOL_COLORS[tool.id] ?? tool.pastelColor,
        strokeWidth: 1.75,
      };
    case 'warm-earth': {
      const slot = WARM_EARTH_SLOTS[idx % WARM_EARTH_SLOTS.length];
      return {
        tileClass: slot.tileClass,
        iconColor: slot.iconColor,
        strokeWidth: 1.75,
      };
    }
    case 'vivid-white':
      return {
        tileClass: isDarkSurface
          ? 'bg-white/[0.06] border border-white/15 group-hover:bg-white/12'
          : 'bg-white border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.03)] group-hover:bg-[#FAFAFC] group-hover:border-[#D4D4D8]',
        iconColor: VIVID_TOOL_COLORS[tool.id] ?? tool.pastelColor,
        strokeWidth: 1.75,
      };
    case 'spaces-mono':
      return {
        tileClass: isDarkSurface
          ? 'bg-white/10 group-hover:bg-white/15'
          : 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
        iconColor: isDarkSurface ? '#F4F4F5' : '#18181B',
        strokeWidth: 1.75,
      };
    case 'pastel':
    default:
      return {
        tileClass: tool.tileClass,
        iconColor: tool.pastelColor,
        strokeWidth: 1.65,
      };
  }
}

export type ToolsArrangementVariant =
  | 'tree'
  | 'horizontal'
  | 'dual-wing'
  | 'radial-arc'
  | 'workflow'
  | 'bento';

export const TOOLS_ARRANGEMENT_OPTIONS: ReadonlyArray<{
  id: ToolsArrangementVariant;
  label: string;
}> = [
    { id: 'tree', label: 'Tree' },
    { id: 'horizontal', label: 'Horizontal' },
    { id: 'dual-wing', label: 'Dual Wing' },
    { id: 'radial-arc', label: 'Radial Arc' },
    { id: 'workflow', label: 'Workflow' },
    { id: 'bento', label: 'Bento' },
  ];

const DUAL_WING_CONFIGS: ReadonlyArray<{
  id: string;
  label: string;
  layers: ReadonlyArray<readonly [string, string]>;
}> = [
    {
      id: 'ideate-craft',
      label: 'Ideate & Craft',
      layers: [
        ['idea-lab', 'spaces'],
        ['slide-deck', 'demo-studio'],
      ],
    },
    {
      id: 'team-ship',
      label: 'Team & Ship',
      layers: [
        ['pitch-coach', 'proposal-ai'],
        ['team-finder', 'community'],
      ],
    },
  ];

const RADIAL_ARC_OFFSETS = [
  'sm:translate-y-9',
  'sm:translate-y-4',
  'sm:translate-y-1',
  'sm:translate-y-0',
  'sm:translate-y-0',
  'sm:translate-y-1',
  'sm:translate-y-4',
  'sm:translate-y-9',
] as const;

export type HorizontalDropStyle = 'straight' | 'curved';

export const HORIZONTAL_DROP_STYLE_OPTIONS: ReadonlyArray<{
  id: HorizontalDropStyle;
  label: string;
}> = [
    { id: 'straight', label: 'Straight' },
    { id: 'curved', label: 'Curved' },
  ];

const TOOL_LAYER_CONFIGS: ReadonlyArray<{
  ids: ReadonlyArray<string>;
  rowClassName: string;
}> = [
    { ids: ['idea-lab', 'pitch-coach'], rowClassName: 'w-full max-w-[290px] sm:w-[38%] sm:max-w-[350px] justify-between gap-4' },
    { ids: ['spaces', 'proposal-ai'], rowClassName: 'w-full max-w-[290px] sm:w-[58%] sm:max-w-[540px] justify-between gap-4' },
    { ids: ['slide-deck', 'team-finder'], rowClassName: 'w-full max-w-[290px] sm:w-[78%] sm:max-w-[730px] justify-between gap-4' },
    { ids: ['demo-studio', 'community'], rowClassName: 'w-full max-w-[290px] sm:w-[96%] sm:max-w-[910px] justify-between gap-4' },
  ];

const HORIZONTAL_LAYER_CONFIG: ReadonlyArray<{
  ids: ReadonlyArray<string>;
  rowClassName: string;
}> = [
    {
      ids: DISCOVER_TOOLS.map((tool) => tool.id),
      rowClassName: 'w-full flex-wrap justify-center gap-4 sm:gap-6 lg:gap-[clamp(14px,2.6cqw,42px)]',
    },
  ];

export type ToolsBreakVariant =
  | 'soft-card'
  | 'full-bleed'
  | 'dot-grid'
  | 'dark-studio'
  | 'hairline-pill'
  | 'editorial-wash'
  | 'none';

export const TOOLS_BREAK_OPTIONS: ReadonlyArray<{
  id: ToolsBreakVariant;
  label: string;
}> = [
    { id: 'soft-card', label: 'Soft Card' },
    { id: 'full-bleed', label: 'Full Bleed' },
    { id: 'dot-grid', label: 'Dot Grid' },
    { id: 'dark-studio', label: 'Dark Ink' },
    { id: 'hairline-pill', label: 'Hairline + Pill' },
    { id: 'editorial-wash', label: 'Editorial Wash' },
    { id: 'none', label: 'None' },
  ];

const SECTION_CONTAINER_CLASSES: Record<ToolsBreakVariant, string> = {
  'soft-card':
    'mt-4 rounded-3xl bg-[#F7F7FA] border border-[#E4E4E7]/85 px-6 sm:px-10 lg:px-12 py-8 sm:py-10 space-y-6 sm:space-y-7',
  'full-bleed':
    'mt-4 -mx-4 sm:-mx-8 lg:-mx-12 px-4 sm:px-8 lg:px-12 py-10 sm:py-12 bg-[#FAFAFC] border-y border-[#E4E4E7]/85 space-y-6 sm:space-y-7',
  'dot-grid':
    'mt-4 rounded-3xl bg-[#FCFCFE] border border-[#E4E4E7]/85 px-6 sm:px-10 lg:px-12 py-8 sm:py-10 space-y-6 sm:space-y-7',
  'dark-studio':
    'mt-4 rounded-3xl bg-[#111113] border border-white/10 px-6 sm:px-10 lg:px-12 py-9 sm:py-11 space-y-6 sm:space-y-7 text-white',
  'hairline-pill':
    'mt-4 pt-9 sm:pt-11 border-t border-[#E4E4E7] space-y-6 sm:space-y-7',
  'editorial-wash':
    'mt-4 rounded-3xl bg-gradient-to-b from-[#F5F5F7] via-[#FAFAFC] to-white px-6 sm:px-10 lg:px-12 pt-8 sm:pt-10 pb-4 sm:pb-6 space-y-6 sm:space-y-7',
  none: 'pt-4 sm:pt-6 space-y-6 sm:space-y-7',
};

export type TreeLineColor =
  | 'subtle'
  | 'black'
  | 'graphite'
  | 'berry'
  | 'orange'
  | 'violet'
  | 'tool-match';

export const TREE_LINE_COLOR_OPTIONS: ReadonlyArray<{
  id: TreeLineColor;
  label: string;
  swatch: string;
}> = [
    { id: 'subtle', label: 'Current Gray', swatch: '#D4D4D8' },
    { id: 'black', label: 'Black', swatch: '#18181B' },
    { id: 'graphite', label: 'Graphite', swatch: '#71717A' },
    { id: 'berry', label: 'Berry', swatch: '#7D0D42' },
    { id: 'orange', label: 'Orange', swatch: '#F26939' },
    { id: 'violet', label: 'Violet', swatch: '#6B35EC' },
    { id: 'tool-match', label: 'Tool Match', swatch: 'conic-gradient(#7C3AED, #3B5BDB, #158059, #F26939, #7C3AED)' },
  ];

const TOOL_LINE_ACCENTS: Record<string, { stroke: string; dot: string }> = {
  'idea-lab': { stroke: 'rgba(124, 58, 237, 0.48)', dot: '#7C3AED' },
  spaces: { stroke: 'rgba(24, 24, 27, 0.45)', dot: '#18181B' },
  'slide-deck': { stroke: 'rgba(59, 91, 219, 0.48)', dot: '#3B5BDB' },
  'demo-studio': { stroke: 'rgba(21, 128, 89, 0.48)', dot: '#158059' },
  'pitch-coach': { stroke: 'rgba(14, 116, 144, 0.48)', dot: '#0E7490' },
  'proposal-ai': { stroke: 'rgba(184, 83, 83, 0.48)', dot: '#B85353' },
  'team-finder': { stroke: 'rgba(4, 120, 87, 0.48)', dot: '#047857' },
  community: { stroke: 'rgba(140, 98, 57, 0.48)', dot: '#8C6239' },
};

const TREE_LINE_PALETTES: Record<
  Exclude<TreeLineColor, 'tool-match'>,
  { light: { stroke: string; dot: string }; dark: { stroke: string; dot: string } }
> = {
  subtle: {
    light: { stroke: '#D4D4D8', dot: '#C4C4CC' },
    dark: { stroke: 'rgba(255,255,255,0.22)', dot: 'rgba(255,255,255,0.34)' },
  },
  black: {
    light: { stroke: '#18181B', dot: '#18181B' },
    dark: { stroke: 'rgba(255,255,255,0.88)', dot: 'rgba(255,255,255,0.92)' },
  },
  graphite: {
    light: { stroke: '#71717A', dot: '#52525B' },
    dark: { stroke: 'rgba(212,212,216,0.55)', dot: 'rgba(212,212,216,0.75)' },
  },
  berry: {
    light: { stroke: 'rgba(125, 13, 66, 0.42)', dot: '#7D0D42' },
    dark: { stroke: 'rgba(244, 114, 182, 0.48)', dot: '#F472B6' },
  },
  orange: {
    light: { stroke: 'rgba(242, 105, 57, 0.48)', dot: '#F26939' },
    dark: { stroke: 'rgba(251, 146, 60, 0.52)', dot: '#FB923C' },
  },
  violet: {
    light: { stroke: 'rgba(107, 53, 236, 0.44)', dot: '#6B35EC' },
    dark: { stroke: 'rgba(167, 139, 250, 0.52)', dot: '#A78BFA' },
  },
};

export type ToolsPuzzleVariant = '3d-ink' | 'flat-coral' | 'flat-black';

export const TOOLS_PUZZLE_OPTIONS: ReadonlyArray<{
  id: ToolsPuzzleVariant;
  label: string;
}> = [
    { id: '3d-ink', label: '3D Ink' },
    { id: 'flat-coral', label: 'Flat Coral' },
    { id: 'flat-black', label: 'Flat Black' },
  ];

export type ToolsConnectorVariant =
  | 'spin-bridge'
  | 'spin-hub'
  | 'gold-pin'
  | 'solid'
  | 'ring'
  | 'dashed'
  | 'none';

export const TOOLS_CONNECTOR_OPTIONS: ReadonlyArray<{
  id: ToolsConnectorVariant;
  label: string;
}> = [
    { id: 'spin-bridge', label: 'Spin Bridge' },
    { id: 'spin-hub', label: 'Spin Hub' },
    { id: 'gold-pin', label: 'Gold + Ink' },
    { id: 'solid', label: 'Coral Pin' },
    { id: 'ring', label: 'Halo Nodes' },
    { id: 'dashed', label: 'Dashed' },
    { id: 'none', label: 'Off' },
  ];

const CoralNodeLine: React.FC<{
  variant: Exclude<ToolsConnectorVariant, 'none'>;
  isDarkSurface: boolean;
  asteriskColor: ToolsAsteriskColor;
  className?: string;
  svgClassName?: string;
}> = ({ variant, isDarkSurface, asteriskColor, className = '', svgClassName }) => {
  const spinFill =
    asteriskColor === 'black'
      ? isDarkSurface
        ? '#F4F4F5'
        : '#09090B'
      : '#F26939';

  if (variant === 'spin-bridge') {
    const dotBg =
      asteriskColor === 'black'
        ? isDarkSurface
          ? 'bg-[#F4F4F5]/80'
          : 'bg-[#09090B]/80'
        : 'bg-[#F26939]/80';
    const stemFrom =
      asteriskColor === 'black'
        ? isDarkSurface
          ? 'from-[#F4F4F5]/50 to-[#F4F4F5]/20'
          : 'from-[#09090B]/45 to-[#09090B]/15'
        : 'from-[#F26939]/55 to-[#F26939]/25';
    const stemTo =
      asteriskColor === 'black'
        ? isDarkSurface
          ? 'from-[#F4F4F5]/20 to-[#F4F4F5]/50'
          : 'from-[#09090B]/15 to-[#09090B]/45'
        : 'from-[#F26939]/25 to-[#F26939]/55';

    return (
      <div className={`flex items-center w-full ${className}`} aria-hidden="true">
        <span className={`w-1.5 h-1.5 rounded-full ${dotBg} shrink-0`} />
        <span className={`flex-1 h-[1.5px] bg-gradient-to-r ${stemFrom} mx-1.5`} />
        <RollingAsterisk
          fill={spinFill}
          className="w-[46px] h-[46px] xl:w-[56px] xl:h-[56px]"
        />
        <span className={`flex-1 h-[1.5px] bg-gradient-to-r ${stemTo} mx-1.5`} />
        <span className={`w-1.5 h-1.5 rounded-full ${dotBg} shrink-0`} />
      </div>
    );
  }

  if (variant === 'spin-hub') {
    return (
      <div className={`flex items-center justify-center px-1 min-[680px]:px-2 ${className}`} aria-hidden="true">
        <span
          data-swarm-media
          data-swarm-beat={8.25}
          className="inline-flex items-center justify-center rounded-full p-1"
        >
          <RollingAsterisk
            fill={spinFill}
            swarmControlled
            className="w-[34px] h-[34px] min-[680px]:w-[clamp(30px,4.5cqw,56px)] min-[680px]:h-[clamp(30px,4.5cqw,56px)]"
          />
        </span>
      </div>
    );
  }
  if (variant === 'gold-pin') {
    return (
      <div className={`flex items-center ${className}`} aria-hidden="true">
        <svg
          viewBox="30 13 39 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={svgClassName ?? 'w-full max-w-[92px] xl:max-w-[104px] h-auto'}
        >
          <path
            d="M31.0586 20.0296C33.0705 19.9787 35.2126 20.0089 37.2375 20.0088L47.8687 20.0082H60.8218C63.2757 20.0084 65.8139 19.9833 68.2622 20.0235L68.2558 22.02L67.6637 22.0164L32.0135 22.0158C31.8392 22.0369 31.2676 22.0165 31.0619 22.0125L31.0613 21.4991L31.0625 20.4954L31.0586 20.0296Z"
            fill={isDarkSurface ? '#F4F4F5' : 'black'}
          />
          <circle cx="64" cy="16" r="2" fill="#FFC501" />
          <circle cx="35" cy="16" r="2" fill="#FFC501" />
        </svg>
      </div>
    );
  }

  if (variant === 'solid') {
    return (
      <div className={`flex items-center ${className}`} aria-hidden="true">
        <svg
          viewBox="23 13 31 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={svgClassName ?? 'w-full max-w-[84px] xl:max-w-[96px] h-auto'}
        >
          <path
            d="M24 20.0296C25.5546 19.9787 27.2099 20.0089 28.7746 20.0088L36.9896 20.0082H46.9988C48.895 20.0084 50.8564 19.9833 52.7483 20.0235L52.7433 22.02L52.2857 22.0164L24.7379 22.0158C24.6032 22.0369 24.1615 22.0165 24.0026 22.0125L24.0021 21.4991L24.003 20.4954L24 20.0296Z"
            fill="#E75E5D"
          />
          <circle cx="27" cy="16" r="2" fill="#E75E5D" />
          <circle cx="49" cy="16" r="2" fill="#E75E5D" />
        </svg>
      </div>
    );
  }

  const dotClass =
    variant === 'ring'
      ? `w-3 h-3 rounded-full border-[2.5px] border-[#E65E5D] ring-[3px] ring-[#E65E5D]/15 shrink-0 ${isDarkSurface ? 'bg-[#111113]' : 'bg-white'
      }`
      : 'w-2 h-2 rounded-full bg-[#E65E5D] ring-[3px] ring-[#E65E5D]/20 shrink-0';

  const trackClass =
    variant === 'dashed'
      ? 'flex-1 h-0 border-t-[2px] border-dashed border-[#E65E5D]/80 mx-1.5'
      : 'flex-1 h-[1.5px] bg-gradient-to-r from-[#E65E5D] via-[#E65E5D]/55 to-[#E65E5D]';

  return (
    <div className={`flex items-center ${className}`} aria-hidden="true">
      <span className={dotClass} />
      <span className={trackClass} />
      <span className={dotClass} />
    </div>
  );
};

export type ToolsAsteriskPlacement = 'right-1' | 'right-title' | 'right-copy' | 'off';

export const TOOLS_ASTERISK_OPTIONS: ReadonlyArray<{
  id: ToolsAsteriskPlacement;
  label: string;
}> = [
    { id: 'right-1', label: 'Right Line 1' },
    { id: 'right-title', label: 'Right Title' },
    { id: 'right-copy', label: 'Right Copy' },
    { id: 'off', label: 'Off' },
  ];

export type ToolsAsteriskColor = 'orange' | 'black';

export const TOOLS_ASTERISK_COLOR_OPTIONS: ReadonlyArray<{
  id: ToolsAsteriskColor;
  label: string;
}> = [
    { id: 'orange', label: 'Orange' },
    { id: 'black', label: 'Black' },
  ];

/**
 * Animated 5-arm asterisk that rolls smoothly into place and spins continuously.
 */
const RollingAsterisk: React.FC<{ className?: string; fill?: string; swarmControlled?: boolean }> = ({
  className = '',
  fill = '#F26939',
  swarmControlled = false,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.span
      data-tools-asterisk
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      initial={shouldReduceMotion || swarmControlled ? false : { x: 24, rotate: 140, opacity: 0 }}
      whileInView={swarmControlled ? undefined : { x: 0, rotate: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.svg
        data-tools-asterisk-svg
        viewBox="0 0 229 225"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full will-change-transform"
        style={{ transformOrigin: '50% 50%' }}
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
      >
        <path
          d="M80.0307 0.00873785C80.0847 0.00748785 80.1405 -0.00801227 80.1927 0.00548773C80.2113 0.0102377 80.6855 0.213487 80.709 0.232737C80.9425 0.423487 117.659 65.0895 119.821 69.854C136.335 51.051 154.635 32.6607 171.369 13.8672C178.479 19.7797 185.624 25.6515 192.802 31.482C197.449 35.2795 202.664 39.7255 207.437 43.2702C200.742 50.0635 193.442 58.279 186.904 65.3217L153.756 101.066C159.994 102.647 170.334 107.655 176.689 110.444L209.699 124.922C215.717 127.56 222.474 130.712 228.534 133.065C221.179 147.157 213.894 162.686 206.862 177.039C199.787 173.328 191.254 169.477 183.957 165.967L139.837 144.774L130.949 140.536C130.839 143.02 130.349 146.649 130.078 149.19L128.27 165.871C126.143 185.348 123.642 205.533 121.84 224.988C106.262 223.301 88.7452 222.003 73.0685 220.801C76.5567 194.058 79.432 167.027 83.0383 140.322C77.453 141.893 68.943 143.351 63.0027 144.677L5.4755 157.053L1.99925 126.977C1.454 122.105 0.895 115.105 0 110.412L49.4135 100.679C57.6287 99.0277 66.2478 96.777 74.486 95.4207C70.496 87.8275 65.6763 80.4195 61.7745 72.8392C53.489 56.7417 44.4347 41.1377 35.4883 25.3915C37.45 24.3985 39.4418 23.2562 41.358 22.1675C54.2665 14.8325 67.145 7.38324 80.0307 0.00873785Z"
          fill={fill}
        />
      </motion.svg>
    </motion.span>
  );
};

export type RightCopyDesignVariant =
  | 'clean'
  | 'storyboard-note'
  | 'amber-board'
  | 'hatched-wash'
  | 'ink-highlight'
  | 'blueprint-spec'
  | 'corner-hatch'
  | 'overlap-duo'
  | 'coral-ledger';

export const RIGHT_COPY_DESIGN_OPTIONS: ReadonlyArray<{
  id: RightCopyDesignVariant;
  label: string;
}> = [
    { id: 'clean', label: 'Plain' },
    { id: 'storyboard-note', label: 'Storyboard' },
    { id: 'amber-board', label: 'Amber Board' },
    { id: 'hatched-wash', label: 'Hatched Wash' },
    { id: 'ink-highlight', label: 'Ink Hatch' },
    { id: 'blueprint-spec', label: 'Spec Marks' },
    { id: 'corner-hatch', label: 'Diagonal Ink' },
    { id: 'overlap-duo', label: 'Split Canvas' },
    { id: 'coral-ledger', label: 'Coral Ledger' },
  ];

export type SpecMarkStyle = 'nested' | 'equal';

export const SPEC_MARK_STYLE_OPTIONS: ReadonlyArray<{
  id: SpecMarkStyle;
  label: string;
}> = [
    { id: 'nested', label: 'Nested' },
    { id: 'equal', label: 'Equal' },
  ];

const WEDGE_HATCH_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/**
 * Editorial ink-and-hatch framing variants inspired by sketchbook storyboards.
 */
const EditorialCopyFrame: React.FC<{
  variant: RightCopyDesignVariant;
  specMarkStyle: SpecMarkStyle;
  isDarkSurface: boolean;
  children: React.ReactNode;
}> = ({ variant, specMarkStyle, isDarkSurface, children }) => {
  const uid = React.useId().replace(/:/g, '');
  const inkStroke = isDarkSurface ? '#F4F4F5' : '#18181B';
  const mutedInk = isDarkSurface ? 'rgba(244,244,245,0.45)' : 'rgba(24,24,27,0.42)';

  if (variant === 'clean') {
    return <>{children}</>;
  }

  return (
    <div data-right-copy-design={variant} className="relative isolate">
      {variant === 'hatched-wash' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 -bottom-3 left-[26%] -right-3 rounded-[2px] bg-[#FCECC1]/75"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 180 44"
            fill="none"
            className="pointer-events-none absolute -bottom-5 -right-4 w-[132px] h-[32px] opacity-80"
          >
            <defs>
              <pattern
                id={`hatch-wash-${uid}`}
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(38)"
              >
                <path d="M 0 0 L 0 10" stroke={inkStroke} strokeWidth="1.1" strokeOpacity="0.65" />
              </pattern>
            </defs>
            <path
              d="M14 36 C 58 31, 118 23, 174 8 L 176 28 C 118 39, 54 41, 8 42 Z"
              fill="#F8C846"
              fillOpacity="0.65"
            />
            <path
              d="M14 36 C 58 31, 118 23, 174 8 L 176 28 C 118 39, 54 41, 8 42 Z"
              fill={`url(#hatch-wash-${uid})`}
            />
            <path
              d="M6 40 C 56 38, 120 26, 174 10"
              stroke={inkStroke}
              strokeWidth="1.05"
              strokeOpacity="0.72"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}

      {variant === 'storyboard-note' && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 184 124"
            fill="none"
            className="pointer-events-none absolute -bottom-6 -right-6 w-[168px] h-[112px]"
          >
            <defs>
              <clipPath id={`sb-wedge-clip-${uid}`}>
                <polygon points="62,118 178,12 178,118" />
              </clipPath>
            </defs>
            <polygon points="62,118 178,12 178,118" fill="#F8CB2E" fillOpacity="0.86" />
            <g clipPath={`url(#sb-wedge-clip-${uid})`}>
              {[0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132].map((offset) => (
                <path
                  key={`sb-diag-${offset}`}
                  d={`M ${48 + offset} 122 L ${122 + offset} 6`}
                  stroke={inkStroke}
                  strokeWidth="1.4"
                  strokeOpacity="0.72"
                  strokeLinecap="round"
                />
              ))}
            </g>
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 56 46"
            fill="none"
            className="pointer-events-none hidden sm:block absolute -bottom-11 left-[26%] w-[46px] h-[38px]"
          >
            <path
              d="M42 4 C 28 7, 36 22, 20 22 C 13 22, 13 30, 10 35"
              stroke={inkStroke}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path d="M16 32 L 6 42 L 7 28 Z" fill={inkStroke} />
          </svg>
        </>
      )}

      {variant === 'amber-board' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-5 -inset-y-3.5 rounded-[3px] bg-[#FAD75A]/45 border-t-[1.5px] border-b-[1.5px] border-[#18181B]/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:flex items-center gap-2 absolute -top-11 left-0 select-none"
          >
            <span
              style={{ fontFamily: "'Segoe Print', 'Bradley Hand', cursive" }}
              className="text-[11px] font-bold tracking-[0.05em] text-[#18181B]/85 -rotate-1"
            >
              BRIDGE // 02
            </span>
            <svg viewBox="0 0 44 28" fill="none" className="w-[38px] h-[24px] translate-y-1.5">
              <path d="M4 8 C 18 5, 16 17, 30 18" stroke={inkStroke} strokeWidth="1.6" strokeLinecap="round" />
              <path d="M27 13 L 38 21 L 26 23 Z" fill={inkStroke} />
            </svg>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 176 74"
            fill="none"
            className="pointer-events-none absolute -bottom-3.5 -right-5 w-[138px] h-[58px]"
          >
            {WEDGE_HATCH_INDICES.map((idx) => {
              const xB = 14 + idx * 12;
              const yB = 68;
              const len = 14 + idx * 7;
              const xT = +(xB + 0.74 * len).toFixed(1);
              const yT = +(yB - 0.68 * len).toFixed(1);
              return (
                <path
                  key={`ab-wedge-${xB}`}
                  d={`M ${xB} ${yB} L ${xT} ${yT}`}
                  stroke={inkStroke}
                  strokeWidth="1.4"
                  strokeOpacity="0.82"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </>
      )}

      {variant === 'blueprint-spec' && (
        <span
          aria-hidden="true"
          data-swarm-pop
          data-swarm-beat={9.05}
          className="pointer-events-none absolute -bottom-2.5 -right-2.5 w-[26px] h-[26px] inline-block"
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="w-full h-full"
          >
            <path
              d={specMarkStyle === 'equal' ? 'M 10 26 L 26 26 L 26 10' : 'M 2 26 L 26 26 L 26 2'}
              stroke={inkStroke}
              strokeWidth="1.5"
              strokeOpacity="0.82"
              strokeLinecap="square"
            />
            <path
              d="M 6 22 L 22 22 L 22 6"
              stroke={inkStroke}
              strokeWidth="1.4"
              strokeOpacity="0.62"
              strokeLinecap="square"
            />
            <path
              d={specMarkStyle === 'equal' ? 'M 2 18 L 18 18 L 18 2' : 'M 10 18 L 18 18 L 18 10'}
              stroke={inkStroke}
              strokeWidth="1.3"
              strokeOpacity="0.45"
              strokeLinecap="square"
            />
          </svg>
        </span>
      )}

      {variant === 'corner-hatch' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 120"
          fill="none"
          className="pointer-events-none absolute -bottom-4 -right-4 w-[66%] h-[88%]"
        >
          <defs>
            <clipPath id={`clip-corner-${uid}`}>
              <polygon points="78,118 236,10 236,118" />
            </clipPath>
          </defs>
          <polygon points="78,118 236,10 236,118" fill="#FCBA16" fillOpacity="0.38" />
          <g clipPath={`url(#clip-corner-${uid})`}>
            {[0, 14, 28, 42, 56, 70, 84, 98, 112, 126, 140, 154, 168].map((offset) => (
              <path
                key={`ch-line-${offset}`}
                d={`M ${64 + offset} 122 L ${180 + offset} 6`}
                stroke={inkStroke}
                strokeWidth="1.35"
                strokeOpacity="0.78"
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      )}

      {variant === 'overlap-duo' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-7 -bottom-3 left-[30%] -right-3 bg-[#F3DDD3]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 left-[33%] text-[10.5px] font-medium tracking-[-0.01em] text-[#18181B]/75 border-b border-[#18181B]/55 pb-0.5"
          >
            Tools Behind Ideas
          </span>
        </>
      )}

      {variant === 'coral-ledger' && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 120"
            preserveAspectRatio="none"
            fill="none"
            className="pointer-events-none absolute -top-1 -bottom-1 -left-5 w-[12px] h-[calc(100%+8px)]"
          >
            <defs>
              <pattern
                id={`hatch-coral-${uid}`}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(40)"
              >
                <line x1="0" y1="0" x2="0" y2="6" stroke="#18181B" strokeWidth="1" strokeOpacity="0.7" />
              </pattern>
            </defs>
            <rect x="2" y="2" width="7" height="116" fill="#F26939" fillOpacity="0.35" />
            <rect x="2" y="2" width="7" height="116" fill={`url(#hatch-coral-${uid})`} />
            <path d="M12 0 L 12 120" stroke={inkStroke} strokeWidth="1.3" strokeOpacity="0.85" />
          </svg>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 left-0 right-0 flex items-center gap-2.5"
          >
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#F26939] font-semibold shrink-0">
              02 // toolkit
            </span>
            <span className="h-[1.5px] flex-1 bg-[#18181B]/70" />
            <span className="w-2 h-2 rotate-45 bg-[#FCBA16] border border-[#18181B] shrink-0" />
          </div>
        </>
      )}

      {variant === 'ink-highlight' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 left-0 right-0 flex items-center gap-2 text-[9.5px] font-mono uppercase tracking-[0.12em]"
          style={{ color: mutedInk }}
        >
          <span className="shrink-0">idea</span>
          <span className="h-[1px] flex-1 bg-[#18181B]/30 relative">
            <span className="absolute -left-0.5 -top-[3px] w-[1px] h-[7px] bg-[#18181B]/55" />
            <span className="absolute -right-0.5 -top-[3px] w-[1px] h-[7px] bg-[#18181B]/55" />
          </span>
          <span className="shrink-0">build</span>
        </div>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
};

const TOOL_PREVIEW_TAGS: Record<string, string> = {
  'idea-lab': 'Tracks · Angles',
  spaces: 'Rooms · Docs',
  'slide-deck': 'Outline · Story',
  'demo-studio': 'Scenes · Takes',
  'pitch-coach': 'Pacing · Cues',
  'proposal-ai': 'Drafts · Q&A',
  'team-finder': 'Roles · Match',
  community: 'Builders · Feed',
};

const ToolVisualMiniScene: React.FC<{ toolId: string; accent: string; isDarkSurface: boolean }> = ({
  toolId,
  accent,
  isDarkSurface,
}) => {
  const surfaceBg = isDarkSurface ? 'rgba(255,255,255,0.06)' : '#F8F8FA';
  const cardBg = isDarkSurface ? 'rgba(255,255,255,0.09)' : '#FFFFFF';
  const borderCol = isDarkSurface ? 'rgba(255,255,255,0.12)' : '#E4E4E7';
  const mutedBar = isDarkSurface ? 'rgba(255,255,255,0.18)' : '#E4E4E7';

  return (
    <div
      style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
      className="mt-2 h-[58px] rounded-xl border px-2.5 py-2 flex items-center justify-center overflow-hidden"
    >
      {toolId === 'idea-lab' && (
        <div className="w-full grid grid-cols-2 gap-1.5">
          <div style={{ backgroundColor: cardBg, borderColor: borderCol }} className="rounded-lg border p-1.5 space-y-1">
            <div className="flex items-center justify-between">
              <span style={{ backgroundColor: accent }} className="w-4 h-1.5 rounded-full" />
              <span className="text-[8px] font-bold tabular-nums" style={{ color: accent }}>96%</span>
            </div>
            <div style={{ backgroundColor: mutedBar }} className="h-1.5 w-4/5 rounded-full" />
            <div style={{ backgroundColor: mutedBar }} className="h-1 w-3/5 rounded-full opacity-70" />
          </div>
          <div style={{ backgroundColor: cardBg, borderColor: borderCol }} className="rounded-lg border p-1.5 space-y-1 opacity-85">
            <span style={{ backgroundColor: mutedBar }} className="block w-5 h-1.5 rounded-full" />
            <div style={{ backgroundColor: mutedBar }} className="h-1.5 w-full rounded-full" />
            <div style={{ backgroundColor: mutedBar }} className="h-1 w-2/3 rounded-full opacity-70" />
          </div>
        </div>
      )}

      {toolId === 'spaces' && (
        <div className="w-full flex items-center justify-between gap-1 px-1">
          {['Brief', 'Build', 'Ship'].map((step, i) => (
            <React.Fragment key={step}>
              <div
                style={{
                  backgroundColor: cardBg,
                  borderColor: i === 1 ? accent : borderCol,
                }}
                className="rounded-lg border px-2 py-1 flex items-center gap-1 shadow-sm"
              >
                <span
                  style={{ backgroundColor: i === 1 ? accent : mutedBar }}
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                />
                <span className="text-[9px] font-semibold leading-none">{step}</span>
              </div>
              {i < 2 && <span style={{ backgroundColor: accent }} className="h-[1.5px] flex-1 opacity-45 rounded-full" />}
            </React.Fragment>
          ))}
        </div>
      )}

      {toolId === 'slide-deck' && (
        <div className="w-full grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((slide) => (
            <div
              key={slide}
              style={{
                backgroundColor: cardBg,
                borderColor: slide === 0 ? accent : borderCol,
              }}
              className="rounded-md border p-1.5 space-y-1"
            >
              <span
                style={{ backgroundColor: slide === 0 ? accent : mutedBar }}
                className="block h-1.5 w-2/3 rounded-full"
              />
              <span style={{ backgroundColor: mutedBar }} className="block h-1 w-full rounded-full opacity-70" />
              <span style={{ backgroundColor: mutedBar }} className="block h-1 w-4/5 rounded-full opacity-50" />
            </div>
          ))}
        </div>
      )}

      {toolId === 'demo-studio' && (
        <div className="w-full space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span style={{ backgroundColor: accent }} className="w-2 h-2 rounded-full" />
              <span className="text-[9px] font-semibold">Scene 02 · Live Flow</span>
            </div>
            <span className="text-[8.5px] font-mono tabular-nums opacity-65">01:24</span>
          </div>
          <div style={{ backgroundColor: mutedBar }} className="h-2 rounded-full overflow-hidden flex items-center p-0.5">
            <div style={{ backgroundColor: accent }} className="h-full w-3/5 rounded-full" />
          </div>
        </div>
      )}

      {toolId === 'pitch-coach' && (
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1 h-7">
            {[10, 20, 14, 24, 18, 26, 15, 22, 12].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px`, backgroundColor: accent, opacity: i % 2 === 0 ? 0.9 : 0.48 }}
                className="w-1 rounded-full"
              />
            ))}
          </div>
          <span
            style={{ backgroundColor: cardBg, borderColor: borderCol, color: accent }}
            className="rounded-md border px-2 py-0.5 text-[8.5px] font-semibold tabular-nums"
          >
            136 wpm
          </span>
        </div>
      )}

      {toolId === 'proposal-ai' && (
        <div
          style={{ backgroundColor: cardBg, borderColor: borderCol }}
          className="w-full rounded-lg border px-2.5 py-1.5 space-y-1"
        >
          <div className="flex items-center justify-between">
            <span style={{ backgroundColor: accent }} className="h-1.5 w-16 rounded-full" />
            <span style={{ color: accent }} className="text-[8px] font-semibold">Draft ready</span>
          </div>
          <span style={{ backgroundColor: mutedBar }} className="block h-1 w-full rounded-full" />
          <span style={{ backgroundColor: mutedBar }} className="block h-1 w-4/5 rounded-full opacity-75" />
        </div>
      )}

      {toolId === 'team-finder' && (
        <div className="w-full flex items-center justify-between px-1">
          <div className="flex -space-x-1.5">
            {['FE', 'ML', 'UI'].map((role, idx) => (
              <span
                key={role}
                style={{
                  backgroundColor: idx === 0 ? accent : cardBg,
                  color: idx === 0 ? '#FFFFFF' : accent,
                  borderColor: borderCol,
                }}
                className="w-6 h-6 rounded-full border text-[8.5px] font-bold flex items-center justify-center"
              >
                {role}
              </span>
            ))}
          </div>
          <span
            style={{ backgroundColor: cardBg, borderColor: borderCol, color: accent }}
            className="rounded-full border px-2 py-0.5 text-[8.5px] font-semibold"
          >
            3 matched
          </span>
        </div>
      )}

      {toolId === 'community' && (
        <div className="w-full space-y-1">
          <div style={{ backgroundColor: cardBg, borderColor: borderCol }} className="rounded-md border px-2 py-1 flex items-center justify-between">
            <span style={{ backgroundColor: mutedBar }} className="h-1.5 w-24 rounded-full" />
            <span style={{ color: accent }} className="text-[8px] font-semibold tabular-nums">+18</span>
          </div>
          <div style={{ backgroundColor: cardBg, borderColor: borderCol }} className="rounded-md border px-2 py-1 flex items-center justify-between opacity-80">
            <span style={{ backgroundColor: mutedBar }} className="h-1.5 w-20 rounded-full" />
            <span className="text-[8px] opacity-60">6 replies</span>
          </div>
        </div>
      )}
    </div>
  );
};

export type ExplainerBackdropMode = 'black-half' | 'plain';

export const EXPLAINER_BACKDROP_OPTIONS: ReadonlyArray<{
  id: ExplainerBackdropMode;
  label: string;
}> = [
    { id: 'black-half', label: 'Black Overlay' },
    { id: 'plain', label: 'Normal Bg' },
  ];

export type ExplainerHighlightsStyle =
  | 'pills-white'
  | 'pills-white-outlined'
  | 'pills-frosted'
  | 'pills-ink'
  | 'pills'
  | 'zigzag-white';

export const EXPLAINER_HIGHLIGHTS_OPTIONS: ReadonlyArray<{
  id: ExplainerHighlightsStyle;
  label: string;
  hint: string;
}> = [
  { id: 'pills-white', label: 'White Pills', hint: 'Crisp solid white pills with dark ink text' },
  {
    id: 'pills-white-outlined',
    label: 'Comic White',
    hint: 'Solid white pills with 1px black outline and hard offset shadow',
  },
  { id: 'pills-frosted', label: 'Glass White', hint: 'Translucent frosted white pills' },
  { id: 'pills-ink', label: 'Black Pills', hint: 'Solid black pills matching the CTA button' },
  { id: 'pills', label: 'Current Pills', hint: 'Original translucent dark-tinted pills' },
  {
    id: 'zigzag-white',
    label: 'White Zigzag',
    hint: 'No pills — plain labels with hand-drawn white zigzag underline',
  },
];

function resolveHighlightPillClass(
  style: ExplainerHighlightsStyle,
  themeChipClass: string
): string {
  switch (style) {
    case 'pills-white':
      return 'bg-white text-[#09090B] shadow-[0_1px_2px_rgba(9,9,11,0.06)]';
    case 'pills-white-outlined':
      return 'bg-white text-[#09090B] border border-[#09090B] shadow-[0_1.5px_0_#09090B]';
    case 'pills-frosted':
      return 'bg-white/65 text-[#09090B] border border-white/80';
    case 'pills-ink':
      return 'bg-[#09090B] text-white';
    case 'pills':
    default:
      return themeChipClass;
  }
}

const ZigzagUnderlineVector: React.FC<{ color?: string; className?: string }> = ({
  color = '#FFFFFF',
  className = 'w-full h-[7px] mt-0.5 block',
}) => (
  <svg
    viewBox="0 0 202 48"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M 10 21 L 10 38 L 32 18 L 60 39 L 91 12 L 118 36 L 140 19 L 167 39 L 193 14"
      stroke={color}
      strokeWidth="2.35"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ExplainerHighlightsThumb: React.FC<{
  variant: ExplainerHighlightsStyle;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const ink = isActive ? '#18181B' : '#F4F4F5';
  const fillBg =
    variant === 'pills-white' || variant === 'pills-white-outlined'
      ? isActive
        ? '#E4E4E7'
        : '#FFFFFF'
      : variant === 'pills-frosted'
        ? isActive
          ? 'rgba(24,24,27,0.22)'
          : 'rgba(255,255,255,0.55)'
        : variant === 'pills-ink'
          ? '#09090B'
          : isActive
            ? 'rgba(24,24,27,0.14)'
            : 'rgba(255,255,255,0.22)';
  const pillTextLine =
    variant === 'pills-ink'
      ? '#FFFFFF'
      : variant === 'pills-white' || variant === 'pills-white-outlined'
        ? '#09090B'
        : ink;
  const outlineStroke =
    variant === 'pills-white-outlined'
      ? '#09090B'
      : variant === 'pills-ink'
        ? 'rgba(255,255,255,0.45)'
        : 'none';
  return (
    <svg viewBox="0 0 24 14" fill="none" aria-hidden="true" className="w-4 h-3 shrink-0">
      {variant !== 'zigzag-white' ? (
        <>
          <rect
            x="1.5"
            y="3"
            width="10"
            height="8"
            rx="4"
            fill={fillBg}
            stroke={outlineStroke}
            strokeWidth="1"
          />
          <rect
            x="13"
            y="3"
            width="9.5"
            height="8"
            rx="4"
            fill={fillBg}
            stroke={outlineStroke}
            strokeWidth="1"
          />
          <line x1="4" y1="7" x2="9" y2="7" stroke={pillTextLine} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="15.5" y1="7" x2="20" y2="7" stroke={pillTextLine} strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="3" y1="4.2" x2="21" y2="4.2" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M3.2 8.2 L3.2 10.6 L6.8 8 L10.2 10.8 L13.8 7.5 L17 10.6 L20.8 8"
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
};

interface DiscoverToolsSectionProps {
  headerPositionVariant?: 'wide-left' | 'flush';
  sectionBreakVariant?: ToolsBreakVariant;
  connectorVariant?: ToolsConnectorVariant;
  asteriskPlacement?: ToolsAsteriskPlacement;
  asteriskColor?: ToolsAsteriskColor;
  puzzleVariant?: ToolsPuzzleVariant;
  toolsArrangement?: ToolsArrangementVariant;
  horizontalDropStyle?: HorizontalDropStyle;
  rightCopyDesign?: RightCopyDesignVariant;
  specMarkStyle?: SpecMarkStyle;
  treeLineColor?: TreeLineColor;
  toolTileColorStyle?: ToolTileColorStyle;
  explainerBackdropMode?: ExplainerBackdropMode;
  explainerTopBorder?: ExplainerTopBorderVariant;
  marqueeBoxSize?: MarqueeBoxSizeVariant;
  marqueeHover?: MarqueeHoverVariant;
  explainerHighlightsStyle?: ExplainerHighlightsStyle;
  explainerTheme?: ExplainerThemeVariant;
  borderWeight?: 'thick' | 'thin' | 'soft';
}

/**
 * Magnific-style centered quick-launch tool bar placed right after the
 * Hackathons showcase, giving instant access to Rally workspace tools.
 */
export const DiscoverToolsSection: React.FC<DiscoverToolsSectionProps> = ({
  headerPositionVariant = 'flush',
  sectionBreakVariant = 'none',
  connectorVariant = 'spin-hub',
  asteriskPlacement = 'off',
  asteriskColor = 'orange',
  puzzleVariant = 'flat-black',
  toolsArrangement = 'radial-arc',
  horizontalDropStyle = 'straight',
  rightCopyDesign = 'blueprint-spec',
  specMarkStyle = 'equal',
  treeLineColor = 'subtle',
  toolTileColorStyle = 'spaces-mono',
  explainerBackdropMode = 'black-half',
  explainerTopBorder = 'marquee-ledge',
  marqueeBoxSize = 'wide',
  marqueeHover = 'head-peek',
  explainerHighlightsStyle = 'pills',
  explainerTheme = 'blush-plum',
  borderWeight = 'thick',
}) => {
  const isDarkSurface = sectionBreakVariant === 'dark-studio';
  const marqueeSizeSpec = resolveMarqueeSizeSpec(marqueeBoxSize);
  const asteriskFill =
    asteriskColor === 'black'
      ? isDarkSurface
        ? '#F4F4F5'
        : '#09090B'
      : '#F26939';
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const [hoveredToolId, setHoveredToolId] = useState<string | null>(null);
  const explainerRef = useRef<HTMLDivElement>(null);
  const [selectedExplainerToolId, setSelectedExplainerToolId] = useState<string>(DISCOVER_TOOLS[0].id);
  const selectedExplainerIdx = Math.max(
    0,
    DISCOVER_TOOLS.findIndex((t) => t.id === selectedExplainerToolId)
  );
  const selectedExplainerTool = DISCOVER_TOOLS[selectedExplainerIdx] ?? DISCOVER_TOOLS[0];
  const themeTokens = resolveExplainerTheme(explainerTheme, selectedExplainerIdx, isDarkSurface);
  const { backgroundColor: detailCardBg, ...detailCardRestStyle } = themeTokens.detailCardStyle;
  const detailCardDynamicStyle = {
    ...detailCardRestStyle,
    '--explainer-detail-bg': detailCardBg,
  } as React.CSSProperties;
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const treeRootRef = useRef<HTMLDivElement>(null);
  const allToolsBtnRef = useRef<HTMLButtonElement>(null);
  const toolsRowRef = useRef<HTMLDivElement>(null);
  type TreeGeometry =
    | {
      mode: 'stepped';
      width: number;
      height: number;
      rootX: number;
      startY: number;
      layers: Array<{
        busY: number;
        endY: number;
        targets: number[];
      }>;
    }
    | {
      mode: 'spine';
      width: number;
      height: number;
      rootX: number;
      startY: number;
      arms: Array<{
        y: number;
        leftX: number;
        rightX: number;
      }>;
    }
    | {
      mode: 'wings';
      width: number;
      height: number;
      rootX: number;
      startY: number;
      topBusY: number;
      wings: Array<{
        centerX: number;
        badgeTopY: number;
        badgeBottomY: number;
        layers: Array<{
          busY: number;
          endY: number;
          targets: number[];
        }>;
      }>;
    }
    | {
      mode: 'radial';
      width: number;
      height: number;
      rootX: number;
      startY: number;
      targets: Array<{ x: number; y: number; toolId?: string }>;
    }
    | {
      mode: 'workflow';
      width: number;
      height: number;
      segments: Array<{ x1: number; x2: number; y: number }>;
    };

  const [treeGeometry, setTreeGeometryRaw] = useState<TreeGeometry | null>(null);
  const measureFnRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const rootEl = treeRootRef.current;
    const allToolsEl = allToolsBtnRef.current;
    const layersWrapEl = toolsRowRef.current;
    if (!rootEl || !allToolsEl) return;

    const setTreeGeometry = (next: TreeGeometry | null) => {
      setTreeGeometryRaw((prev) => {
        if (prev === next) return prev;
        if (!prev || !next) return next;
        return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
      });
    };

    const measure = () => {
      const rootRect = rootEl.getBoundingClientRect();
      const allRect = allToolsEl.getBoundingClientRect();
      if (rootRect.width <= 0) {
        setTreeGeometry(null);
        return;
      }

      const rootX = allRect.left + allRect.width / 2 - rootRect.left;
      const startY = allRect.bottom - rootRect.top + 10;

      if (toolsArrangement === 'workflow') {
        const boxes = Array.from(
          rootEl.querySelectorAll<HTMLElement>('[data-tool-id] [data-swarm-pop]')
        ).map((el) => el.getBoundingClientRect());
        const segments: Array<{ x1: number; x2: number; y: number }> = [];
        for (let i = 1; i < boxes.length; i++) {
          const prev = boxes[i - 1];
          const curr = boxes[i];
          if (Math.abs(prev.top - curr.top) < 12) {
            const x1 = prev.right - rootRect.left + 6;
            const x2 = curr.left - rootRect.left - 6;
            if (x2 - x1 > 8) {
              segments.push({
                x1,
                x2,
                y: prev.top + prev.height / 2 - rootRect.top,
              });
            }
          }
        }
        setTreeGeometry(
          segments.length > 0
            ? { mode: 'workflow', width: rootRect.width, height: rootRect.height, segments }
            : null
        );
        return;
      }

      if (!layersWrapEl) {
        setTreeGeometry(null);
        return;
      }

      if (toolsArrangement === 'radial-arc') {
        const tileBoxes = Array.from(
          layersWrapEl.querySelectorAll<HTMLElement>('[data-tool-id] [data-swarm-pop]')
        );
        if (tileBoxes.length === 0) {
          setTreeGeometry(null);
          return;
        }
        const boxRects = tileBoxes.map((el) => el.getBoundingClientRect());
        const tops = boxRects.map((r) => r.top);
        if (Math.max(...tops) - Math.min(...tops) > 65) {
          setTreeGeometry(null);
          return;
        }
        setTreeGeometry({
          mode: 'radial',
          width: rootRect.width,
          height: rootRect.height,
          rootX,
          startY,
          targets: tileBoxes.map((el, i) => {
            const r = boxRects[i];
            return {
              x: r.left + r.width / 2 - rootRect.left,
              y: r.top - rootRect.top - 7,
              toolId: el.closest('[data-tool-id]')?.getAttribute('data-tool-id') ?? undefined,
            };
          }),
        });
        return;
      }

      if (toolsArrangement === 'dual-wing') {
        const wingEls = Array.from(
          layersWrapEl.querySelectorAll<HTMLElement>('[data-tools-wing]')
        );
        if (wingEls.length !== 2) {
          setTreeGeometry(null);
          return;
        }
        const wingRects = wingEls.map((el) => el.getBoundingClientRect());
        if (Math.abs(wingRects[0].top - wingRects[1].top) > 24) {
          setTreeGeometry(null);
          return;
        }

        const measuredWings: Array<{
          centerX: number;
          badgeTopY: number;
          badgeBottomY: number;
          layers: Array<{ busY: number; endY: number; targets: number[] }>;
        }> = [];

        for (const wingEl of wingEls) {
          const badgeEl = wingEl.querySelector<HTMLElement>('[data-wing-badge]');
          const wingLayers = Array.from(
            wingEl.querySelectorAll<HTMLElement>('[data-tools-layer]')
          );
          if (!badgeEl || wingLayers.length === 0) {
            setTreeGeometry(null);
            return;
          }
          const badgeRect = badgeEl.getBoundingClientRect();
          const centerX = badgeRect.left + badgeRect.width / 2 - rootRect.left;
          const badgeTopY = badgeRect.top - rootRect.top - 7;
          const badgeBottomY = badgeRect.bottom - rootRect.top + 8;

          let prevBottom = badgeBottomY;
          const parsedLayers: Array<{ busY: number; endY: number; targets: number[] }> = [];

          for (let li = 0; li < wingLayers.length; li++) {
            const buttons = Array.from(
              wingLayers[li].querySelectorAll<HTMLElement>('[data-tool-id]')
            );
            const boxes = buttons
              .map((b) => b.querySelector<HTMLElement>('[data-swarm-pop]'))
              .filter((el): el is HTMLElement => el !== null);
            if (boxes.length !== buttons.length || boxes.length === 0) {
              setTreeGeometry(null);
              return;
            }
            const boxRects = boxes.map((el) => el.getBoundingClientRect());
            const btnRects = buttons.map((el) => el.getBoundingClientRect());
            const endY = Math.min(...boxRects.map((r) => r.top - rootRect.top)) - 7;
            if (endY - prevBottom < 12) {
              setTreeGeometry(null);
              return;
            }
            const busY = prevBottom + (endY - prevBottom) * 0.48;
            parsedLayers.push({
              busY,
              endY,
              targets: boxRects.map((r) => r.left + r.width / 2 - rootRect.left),
            });
            prevBottom = Math.max(...btnRects.map((r) => r.bottom - rootRect.top));
          }

          measuredWings.push({
            centerX,
            badgeTopY,
            badgeBottomY,
            layers: parsedLayers,
          });
        }

        const minBadgeTopY = Math.min(...measuredWings.map((w) => w.badgeTopY));
        const topBusY = startY + (minBadgeTopY - startY) * 0.5;
        setTreeGeometry({
          mode: 'wings',
          width: rootRect.width,
          height: rootRect.height,
          rootX,
          startY,
          topBusY,
          wings: measuredWings,
        });
        return;
      }

      if (toolsArrangement === 'bento') {
        const cards = Array.from(
          layersWrapEl.querySelectorAll<HTMLElement>('[data-bento-card]')
        );
        if (cards.length === 0) {
          setTreeGeometry(null);
          return;
        }
        const cardRects = cards.map((c) => c.getBoundingClientRect());
        const minTop = Math.min(...cardRects.map((r) => r.top));
        const topRow = cardRects.filter((r) => Math.abs(r.top - minTop) < 10);
        if (topRow.length < 2) {
          setTreeGeometry(null);
          return;
        }
        const endY = minTop - rootRect.top - 7;
        const busY = startY + (endY - startY) * 0.5;
        if (endY - startY < 16) {
          setTreeGeometry(null);
          return;
        }
        setTreeGeometry({
          mode: 'stepped',
          width: rootRect.width,
          height: rootRect.height,
          rootX,
          startY,
          layers: [
            {
              busY,
              endY,
              targets: topRow.map((r) => r.left + r.width / 2 - rootRect.left),
            },
          ],
        });
        return;
      }

      const layerEls = Array.from(
        layersWrapEl.querySelectorAll<HTMLElement>('[data-tools-layer]')
      );
      if (layerEls.length === 0) {
        setTreeGeometry(null);
        return;
      }

      if (toolsArrangement === 'tree' && rootRect.width < 520) {
        const arms: Array<{ y: number; leftX: number; rightX: number }> = [];
        for (const layerEl of layerEls) {
          const tileBoxes = Array.from(
            layerEl.querySelectorAll<HTMLElement>('[data-tool-id] [data-swarm-pop]')
          );
          if (tileBoxes.length !== 2) {
            setTreeGeometry(null);
            return;
          }
          const leftRect = tileBoxes[0].getBoundingClientRect();
          const rightRect = tileBoxes[1].getBoundingClientRect();
          if (Math.abs(leftRect.top - rightRect.top) > 12) {
            setTreeGeometry(null);
            return;
          }
          const leftX = leftRect.right - rootRect.left + 8;
          const rightX = rightRect.left - rootRect.left - 8;
          if (leftX >= rootX - 6 || rightX <= rootX + 6) {
            setTreeGeometry(null);
            return;
          }
          arms.push({
            y: leftRect.top + leftRect.height / 2 - rootRect.top,
            leftX,
            rightX,
          });
        }
        setTreeGeometry({
          mode: 'spine',
          width: rootRect.width,
          height: rootRect.height,
          rootX,
          startY,
          arms,
        });
        return;
      }

      const measuredLayers: Array<{
        busY: number;
        endY: number;
        targets: number[];
      }> = [];
      let prevLayerBottom = startY;

      for (let idx = 0; idx < layerEls.length; idx++) {
        const buttons = Array.from(
          layerEls[idx].querySelectorAll<HTMLElement>('[data-tool-id]')
        );
        const tileBoxes = buttons
          .map((btn) => btn.querySelector<HTMLElement>('[data-swarm-pop]'))
          .filter((el): el is HTMLElement => el !== null);
        if (buttons.length === 0 || tileBoxes.length !== buttons.length) {
          setTreeGeometry(null);
          return;
        }

        const boxRects = tileBoxes.map((el) => el.getBoundingClientRect());
        const btnRects = buttons.map((el) => el.getBoundingClientRect());
        const distinctRows = new Set(boxRects.map((r) => Math.round(r.top / 8)));
        if (distinctRows.size > 1) {
          setTreeGeometry(null);
          return;
        }

        const endY = Math.min(...boxRects.map((r) => r.top - rootRect.top)) - 7;
        if (endY - prevLayerBottom < 14) {
          setTreeGeometry(null);
          return;
        }

        const busY =
          idx === 0
            ? prevLayerBottom + (endY - prevLayerBottom) * 0.54
            : prevLayerBottom + (endY - prevLayerBottom) * 0.45;

        measuredLayers.push({
          busY,
          endY,
          targets: boxRects.map((r) => r.left + r.width / 2 - rootRect.left),
        });

        prevLayerBottom = Math.max(...btnRects.map((r) => r.bottom - rootRect.top));
      }

      setTreeGeometry({
        mode: 'stepped',
        width: rootRect.width,
        height: rootRect.height,
        rootX,
        startY,
        layers: measuredLayers,
      });
    };

    measureFnRef.current = measure;

    let raf2 = 0;
    const rafId = window.requestAnimationFrame(() => {
      measure();
      raf2 = window.requestAnimationFrame(measure);
    });
    const timerId = window.setTimeout(measure, 180);
    const settleTimerId = window.setTimeout(measure, 380);
    const observer = new ResizeObserver(() => measure());
    observer.observe(rootEl);
    observer.observe(allToolsEl);
    if (layersWrapEl) observer.observe(layersWrapEl);
    const mutationObserver = new MutationObserver(() => {
      window.requestAnimationFrame(measure);
    });
    mutationObserver.observe(rootEl, { attributes: true, attributeFilter: ['class', 'style'] });
    document.fonts?.ready.then(() => {
      window.requestAnimationFrame(measure);
    }).catch(() => { });
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(timerId);
      window.clearTimeout(settleTimerId);
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [toolsArrangement]);

  useLayoutEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      measureFnRef.current?.();
    });
    return () => window.cancelAnimationFrame(rafId);
  });

  const launchTool = (tool: ToolItem) => {
    if (tool.modalAction === 'calendar') {
      setCalendarModalOpen(true);
      return;
    }
    const savedIds = Object.keys(savedWorkspaces);
    const targetWorkspaceId = savedIds[0] || allOpportunities[0]?.id;
    if (!targetWorkspaceId) {
      navigate('/saved');
      return;
    }
    const tabSuffix = tool.workspaceTab ? `?tab=${tool.workspaceTab}` : '';
    navigate(`/workspaces/${targetWorkspaceId}${tabSuffix}`);
  };

  const renderToolTile = (tool: ToolItem, beatIdx: number, extraClassName = '') => {
    const appearance = resolveToolTileAppearance(tool, toolTileColorStyle, isDarkSurface);
    const isHovered = hoveredToolId === tool.id;
    const alignClass =
      beatIdx <= 2
        ? 'left-0 sm:left-0'
        : beatIdx >= 7
          ? 'right-0 sm:right-0'
          : 'left-1/2 -translate-x-1/2';

    return (
      <div
        key={tool.id}
        className={`relative flex flex-col items-center ${extraClassName} ${isHovered ? 'z-40' : 'z-10'}`}
        onMouseEnter={() => setHoveredToolId(tool.id)}
        onMouseLeave={() => setHoveredToolId((cur) => (cur === tool.id ? null : cur))}
      >
        <button
          type="button"
          data-tool-id={tool.id}
          data-tile-style={toolTileColorStyle}
          onClick={() => launchTool(tool)}
          onFocus={() => setHoveredToolId(tool.id)}
          onBlur={() => setHoveredToolId((cur) => (cur === tool.id ? null : cur))}
          aria-label={`${tool.label} — ${tool.description}`}
          className={`group flex flex-col items-center gap-2 min-w-[74px] focus-visible:outline-none focus-visible:ring-2 rounded-2xl p-1 ${isDarkSurface ? 'focus-visible:ring-white' : 'focus-visible:ring-[#18181B]'
            }`}
        >
          <span
            data-swarm-pop
            data-swarm-beat={8.85 + beatIdx * 0.07}
            className={`w-14 h-14 rounded-2xl ${appearance.tileClass} flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95`}
          >
            <HugeiconsIcon
              icon={tool.iconDef}
              size={tool.iconSize ?? 23}
              color={appearance.iconColor}
              strokeWidth={appearance.strokeWidth}
            />
          </span>
          <span
            data-swarm-quiet
            data-swarm-beat={8.98 + beatIdx * 0.07}
            className={`inline-flex items-center gap-1 text-[12px] leading-4 font-medium ${isDarkSurface ? 'text-[#F4F4F5]' : 'text-[#18181B]'
              }`}
          >
            <span>{tool.label}</span>
            {tool.badge && (
              <span className="px-1.5 py-0.5 rounded bg-[#FCE7F3] text-[#DB2777] text-[9.5px] font-semibold leading-none">
                {tool.badge}
              </span>
            )}
          </span>
        </button>

        {isHovered && (
          <div
            role="tooltip"
            data-tool-hover-preview={tool.id}
            className={`pointer-events-none hidden sm:block absolute bottom-[calc(100%+12px)] ${alignClass} w-[238px] rounded-2xl border p-3 text-start shadow-[0_14px_34px_rgba(9,9,11,0.14)] backdrop-blur-sm z-50 ${isDarkSurface
              ? 'bg-[#18181B]/95 border-white/15 text-[#F4F4F5]'
              : 'bg-white border-[#E4E4E7] text-[#18181B]'
              }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`w-6 h-6 rounded-lg ${appearance.tileClass} flex items-center justify-center shrink-0`}>
                  <HugeiconsIcon
                    icon={tool.iconDef}
                    size={13}
                    color={appearance.iconColor}
                    strokeWidth={1.8}
                  />
                </span>
                <span className="text-[12.5px] font-semibold tracking-tight truncate">
                  {tool.label}
                </span>
              </div>
              <span
                className={`text-[9.5px] font-medium shrink-0 ${isDarkSurface ? 'text-white/50' : 'text-[#71717A]'
                  }`}
              >
                {TOOL_PREVIEW_TAGS[tool.id] ?? 'Workspace'}
              </span>
            </div>

            <ToolVisualMiniScene
              toolId={tool.id}
              accent={appearance.iconColor}
              isDarkSurface={isDarkSurface}
            />

            <p
              className={`mt-2 text-[11.5px] leading-[1.45] ${isDarkSurface ? 'text-[#D4D4D8]' : 'text-[#52525B]'
                }`}
            >
              {tool.description}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      data-discover-tools
      data-break-variant={sectionBreakVariant}
      data-initial-swarm
      aria-labelledby="discover-tools-heading"
      style={
        sectionBreakVariant === 'dot-grid'
          ? {
            backgroundImage: 'radial-gradient(#D4D4D8 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }
          : undefined
      }
      className={`${SECTION_CONTAINER_CLASSES[sectionBreakVariant]} w-full pt-10 sm:pt-12`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
        {sectionBreakVariant === 'hairline-pill' && (
          <div
            className={
              headerPositionVariant === 'wide-left'
                ? 'lg:-ms-4 xl:-ms-7'
                : ''
            }
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#52525B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E65E5D]" aria-hidden="true" />
              Workspace Toolkit
            </span>
          </div>
        )}

        {sectionBreakVariant === 'editorial-wash' && (
          <div
            className={
              headerPositionVariant === 'wide-left'
                ? 'lg:-ms-4 xl:-ms-7'
                : ''
            }
          >
            <CoralNodeLine
              variant="solid"
              isDarkSurface={false}
              asteriskColor={asteriskColor}
              svgClassName="w-[54px] h-auto"
            />
          </div>
        )}

        <div
          data-tools-header-row
          data-position-variant={headerPositionVariant}
          data-connector-variant={connectorVariant}
          style={{ containerType: 'inline-size' }}
          className={`w-full flex flex-col min-[680px]:flex-row min-[680px]:items-center justify-between gap-4 ${connectorVariant !== 'none'
            ? 'min-[680px]:gap-3 lg:gap-4 xl:gap-6 pt-2 pb-2 sm:pt-3 sm:pb-3'
            : headerPositionVariant === 'flush'
              ? 'min-[680px]:gap-8 lg:gap-10 xl:gap-16 pt-2 pb-4 sm:pt-3 sm:pb-6'
              : 'min-[680px]:gap-10 lg:gap-14 xl:gap-24 pt-2 pb-2 sm:pt-3 sm:pb-3'
            }`}
        >
          <div
            data-asterisk-placement={asteriskPlacement}
            className={`${headerPositionVariant === 'flush'
              ? 'shrink-0'
              : 'shrink-0 lg:-ms-4 xl:-ms-7'
              } ${asteriskPlacement === 'right-title' ? 'flex items-center gap-3.5 sm:gap-4' : ''}`}
          >
            <h2
              id="discover-tools-heading"
              className={`text-[32px] sm:text-[38px] min-[680px]:text-[clamp(26px,4.7cqw,56px)] font-extrabold tracking-[-0.032em] leading-[1.0] ${isDarkSurface ? 'text-white' : 'text-[#09090B]'
                }`}
            >
              <span className="flex items-center">
                <span
                  data-swarm-text
                  data-swarm-beat="6.1"
                  className="inline-block"
                >
                  Tools behind
                </span>
                {asteriskPlacement === 'right-1' && (
                  <RollingAsterisk
                    fill={asteriskFill}
                    className="ms-3 sm:ms-3.5 w-[32px] h-[32px] sm:w-[40px] sm:h-[40px] xl:w-[46px] xl:h-[46px] -my-1"
                  />
                )}
              </span>
              <span className="mt-2 sm:mt-2.5 flex items-center">
                <span
                  data-swarm-text
                  data-swarm-beat="6.5"
                  className="inline-block whitespace-nowrap"
                >
                  the big ideas
                </span>
                <span
                  data-swarm-media
                  data-swarm-beat="7.9"
                  data-puzzle-variant={puzzleVariant}
                  className={`inline-block shrink-0 select-none align-middle rounded-xl ${puzzleVariant === '3d-ink'
                    ? 'ms-3 sm:ms-4 w-[40px] h-[37px] min-[680px]:w-[clamp(34px,5.5cqw,64px)] min-[680px]:h-[clamp(31px,5.1cqw,60px)] -my-2 translate-y-0.5'
                    : 'ms-3 sm:ms-4 w-[38px] h-[38px] min-[680px]:w-[clamp(32px,5.2cqw,60px)] min-[680px]:h-[clamp(32px,5.2cqw,60px)] -my-1.5 min-[680px]:-my-2 translate-y-0.5'
                    }`}
                  aria-hidden="true"
                >
                  {puzzleVariant === '3d-ink' ? (
                    <svg
                      viewBox="52 52 312 280"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full"
                    >
                      <path
                        d="M123.704 58.125C131.608 57.9925 139.513 57.9332 147.418 57.9472C150.787 57.9437 158.384 57.747 161.342 58.37C166.328 61.9992 163.47 65.9577 164.115 70.9087C165.59 82.2305 175.559 93.5267 187.203 94.784C191.796 95.28 195.674 94.0142 199.77 92.1505C199.059 88.3027 199.897 85.2475 202.072 82.0082C205.86 76.3657 211.335 62.3315 216.966 58.9672C218.998 57.7535 234.679 57.9827 237.977 57.9775C248.568 57.9262 259.16 57.9907 269.748 58.1707C278.88 58.1602 288.01 58.3015 297.135 58.5942C301.143 58.7005 305.23 58.6885 309.215 59.0045C312.585 59.2717 315.5 62.5137 315.54 65.872C315.578 68.8667 315.2 72.0235 314.955 75.038C314.57 79.4605 314.345 83.8957 314.283 88.3347C313.845 108.137 314.263 127.95 315.533 147.717C333.855 145.948 350.565 156.646 355.778 174.66C359.365 187.063 354.905 196.97 348.585 207.257C345.858 211.698 343.428 217.067 340.688 221.577C335.335 231.007 326.12 239.476 315.48 242.335C315.445 257.62 316.468 273.377 316.828 288.712C316.748 290.29 317.065 293.642 316.48 295.027C313.63 301.782 309.745 308.55 306.81 315.275C305.075 319.25 301.508 324.82 296.875 325.35C290.113 326.122 282.153 325.792 275.325 325.8L236.548 326.032C232.072 326.17 216.185 327.085 213.1 325.935C211.809 325.455 210.539 324.107 210.129 322.805C209.654 321.297 209.875 319.495 209.944 317.94C210.19 312.4 210.279 307.085 207.741 301.972C204.37 295.177 197.345 289.247 190.197 286.86C183.16 284.51 175.386 285.982 168.894 289.247C169.003 292.115 169.432 295.445 168.906 298.262C168.358 301.195 159.152 318.78 157.091 321.84C155.93 323.565 154.454 325.267 152.729 326.45C149.76 328.485 137.362 326.727 133.415 326.47C118.734 325.54 104.028 325.047 89.3182 324.995C81.2979 324.965 72.7959 325.667 64.8222 324.98C61.5002 324.657 59.2884 321.405 59.1547 318.272C58.9339 313.1 58.5637 307.807 58.5664 302.637C58.5769 281.99 57.1022 261.27 57.9804 240.656C58.0654 238.661 64.4044 227.447 65.8237 225.126C68.4284 220.868 71.2322 213.151 76.3704 211.444C78.3997 210.867 84.5212 212.696 86.8149 213.126C90.3854 213.794 100.921 215.606 103.969 213.697C104.387 213.1 104.501 213.068 104.397 212.195C103.627 205.749 101.053 199.083 95.8967 194.935C89.4044 189.793 80.8217 187.607 72.6554 188.107C68.2357 188.377 62.8564 191.279 59.3212 188.258C58.0687 187.188 57.7732 184.163 57.7719 182.65C57.7667 176.8 58.2404 170.95 58.4039 165.102C58.9032 146.881 59.7497 128.672 60.9429 110.483C61.3267 104.755 61.7214 93.6742 63.1837 88.373C64.2374 84.5537 75.8772 64.027 78.5719 61.1897C79.9079 59.7835 81.0024 59.054 82.9084 58.629C87.4754 57.6105 92.9197 58.2502 97.6247 58.2555C106.318 58.288 115.011 58.2445 123.704 58.125Z"
                        fill={isDarkSurface ? '#F4F4F5' : 'black'}
                      />
                      <path
                        d="M138.004 68.6252C143.899 68.5615 149.795 68.6145 155.688 68.7845C155.644 71.2912 155.527 75.1537 155.841 77.587C156.807 84.4487 159.992 90.8242 164.715 95.8762C186.647 119.334 219.311 96.2825 219.751 69.0212C223.022 68.8407 226.297 68.7332 229.573 68.699C247.511 68.6002 265.45 68.7512 283.385 69.1517L297.558 69.5137C299.365 69.5692 301.195 69.6062 303.025 69.7035C305.705 69.8457 307.255 69.6897 307.065 72.988C306.99 74.2602 306.773 75.5897 306.658 76.8605C306.41 79.7117 306.213 82.567 306.068 85.4252C304.893 107.312 305.59 131.457 307.298 153.512C307.77 159.585 313.28 158.291 317.713 158.301C333.963 158.336 352.14 175.884 347.905 192.697C344.908 204.91 329.823 214.132 317.57 212.322C311.95 211.491 307.103 215.311 306.378 220.761C305.693 225.93 306.535 233.324 306.65 238.723L308.245 294.23C284.383 293.99 259.92 294.728 235.938 294.768L229.833 294.74C231.326 284.158 229.233 273.388 221.658 265.523C215.022 258.633 208.052 254.523 198.151 254.285C188.682 254.058 179.008 258.093 172.024 264.445C163.256 272.905 160.754 284.12 160.479 295.825C135.947 294.285 110.97 292.743 86.3755 293.895C84.1253 294 81.269 294.458 79.503 292.89C78.2278 289.168 78.4388 264.658 78.276 258.678C77.9635 247.21 77.7863 234.357 77.7598 222.819C83.7053 224.537 94.8045 226.127 100.768 224.549C126.905 217.636 133.534 176.228 110.079 162.226C99.9598 156.185 88.7523 156.185 77.771 158.882C77.9768 142.665 78.8583 125.798 79.574 109.596C80.164 96.2407 80.8813 82.2887 82.3325 69.016C100.89 69.0877 119.449 68.9575 138.004 68.6252Z"
                        fill={isDarkSurface ? '#18181B' : 'white'}
                      />
                      <path
                        d="M191.654 265.098C199.636 263.565 208.384 268.62 213.81 273.98C221.64 281.715 222.102 288.828 221.41 299.25C221.295 300.985 221.587 302.928 222.927 304.09C224.245 305.41 225.108 305.455 227.046 305.593C229.753 305.785 232.812 305.608 235.554 305.56C239.803 305.508 244.053 305.483 248.302 305.483L303.997 305.01C302.332 307.918 300.602 311.895 299.155 314.99C292.87 315.09 286.387 315.015 280.085 315.025L218.333 315.565C218.648 309.05 218.797 301.605 216.321 295.518C213.277 288.033 205.314 280.278 197.866 277.218C188.324 273.298 179.613 274.815 170.493 278.53C172.996 274.253 174.652 271.73 179.121 269.19C183.343 266.793 186.891 265.683 191.654 265.098Z"
                        fill={isDarkSurface ? '#27272A' : 'white'}
                      />
                      <path
                        d="M69.0388 233.884C69.1543 234.016 69.2701 234.148 69.3858 234.28C69.6926 250.065 69.6198 266.383 70.1531 282.125C70.3258 287.593 69.9816 293.013 70.7796 298.443C71.2143 301.4 73.9481 304.418 77.0028 304.63C80.3518 304.865 84.0231 304.55 87.4021 304.435C92.2146 304.298 97.0291 304.243 101.843 304.263C110.257 304.298 118.668 304.503 127.073 304.875C136.193 305.208 147.983 305.748 157.1 306.778C155.816 309.445 154.359 312.195 153.007 314.843L151.922 316.838C148.753 316.268 138.196 315.725 134.617 315.513C118.892 314.598 103.142 314.175 87.3903 314.25C84.3791 314.273 70.3643 315.075 68.6226 314.118C68.1053 313.833 67.8391 313.44 67.6903 312.89C66.7101 309.278 67.3021 304.43 67.1931 300.665C66.8136 287.545 66.6581 274.463 66.4828 261.34L66.2036 247.118C66.1108 239.945 65.4088 240.225 69.0388 233.884Z"
                        fill={isDarkSurface ? '#27272A' : 'white'}
                      />
                      <path
                        d="M71.6367 88.7964C71.9447 88.9079 72.0957 89.0174 72.3812 89.1809C72.1842 92.0646 72.0859 95.0804 71.9542 98.0274C70.9472 120.559 69.2067 143.332 69.6667 165.848C69.6962 167.298 71.8849 168.783 73.0249 169.495C75.9104 169.625 78.5644 168.881 81.4224 168.393C88.0179 167.265 94.7997 168.134 100.898 170.888C115.013 177.108 119.594 192.247 113.369 205.917L112.991 206.208C112.416 205.787 112.019 202.036 111.797 200.997C107.284 179.848 84.9864 174.772 66.2324 179.579C66.7862 157.374 67.4832 133.161 69.0302 111.006L69.9619 98.0321C70.1404 95.6589 70.1472 90.4886 71.6367 88.7964Z"
                        fill={isDarkSurface ? '#27272A' : 'white'}
                      />
                      <path
                        d="M333.695 219.013L333.84 219.243C333.745 219.954 332.195 221.688 331.643 222.357C327.138 227.818 321.68 230.513 315.075 232.513C314.828 231.24 314.815 225.145 314.793 223.504C322.253 223.014 326.908 222.511 333.695 219.013Z"
                        fill={isDarkSurface ? '#27272A' : 'white'}
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 1083 1072"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full"
                    >
                      <path
                        d="M416.206 0.105998C416.815 0.0704025 417.424 0.0355957 418.033 0C466.532 0.551338 511.047 27.6334 531.115 71.7491C551.523 116.619 545.749 161.669 523.252 204.004C514.396 220.676 495.678 233.884 513.881 252.548C517.502 256.21 520.062 256.067 525.063 256.509C538.4 256.985 551.879 256.517 565.247 256.354L632.135 255.795L832.579 253.608C828.086 333.06 825.468 412.606 824.724 492.18C824.344 516.294 823.087 541.738 825.373 565.571C825.009 571.544 837.784 583.361 843.155 579.952C876.915 558.539 903.746 540.354 946.303 539.096C984.438 537.965 1014.66 552.085 1043.3 578.148C1095.14 625.333 1093.84 694.151 1046.97 744.467C1004.85 789.033 934.272 796.92 879.075 771.742C872.003 768.562 865.177 764.86 858.651 760.668C850.63 755.447 838.298 743.771 829.771 753.232C826.812 756.507 826.559 759.418 826.527 763.776C826.29 801.152 828.086 838.488 828.908 875.831L832.769 1027.87C833.204 1042.6 832.927 1057.24 833.599 1071.92C786.771 1071.9 739.943 1071.53 693.123 1070.8C645.369 1070.69 597.623 1069.93 549.893 1068.53C576.029 1017.66 580.901 966.11 556.079 913.436C535.893 869.883 499.194 836.17 454.098 819.717C420.634 809.426 384.543 811.894 352.79 826.638C314.893 844.341 285.576 876.369 271.284 915.683C252.29 966.656 259.268 1016.16 281.279 1064.56C205.196 1063.1 129.097 1062.72 53.0036 1063.44C35.2041 1063.73 17.8556 1063.52 0 1064.2C0.0640723 1052.86 1.38744 1041.32 1.62633 1029.94C2.00048 1012.12 3.28191 994.302 3.83088 976.496C5.60434 915.912 6.68566 855.312 7.07484 794.705C57.8399 823.672 112.433 833.749 166.487 806.222C247.193 765.129 285.155 676.859 242.741 593.352C222.841 554.212 188.111 524.652 146.291 511.276C97.7529 495.683 50.6163 503.525 5.94923 526.266C6.19365 436.022 3.73279 346.016 4.53014 255.404C29.1497 256.95 56.6636 256.867 81.3259 256.924L180.204 257.094L272.93 257.274C288.052 257.236 303.037 257.238 318.212 256.841C329.348 258.512 332.237 239.205 327.526 232.662C304.233 200.651 284.01 161.75 289.843 120.727C298.794 57.771 352.785 4.86791 416.206 0.105998Z"
                        fill={puzzleVariant === 'flat-black' ? (isDarkSurface ? '#F4F4F5' : '#09090B') : '#E65E5D'}
                      />
                    </svg>
                  )}
                </span>
              </span>
            </h2>
            {asteriskPlacement === 'right-title' && (
              <RollingAsterisk
                fill={asteriskFill}
                className="w-[42px] h-[42px] sm:w-[54px] sm:h-[54px] xl:w-[62px] xl:h-[62px]"
              />
            )}
          </div>

          {connectorVariant !== 'none' && (
            <div
              data-tools-connector
              {...(connectorVariant === 'spin-hub'
                ? {}
                : { 'data-swarm-quiet': true, 'data-swarm-beat': '7.85' })}
              className="flex w-full min-[680px]:w-auto min-[680px]:flex-1 items-center justify-center min-w-[32px] px-0.5 xl:px-1 py-1 min-[680px]:py-0"
            >
              <CoralNodeLine
                variant={connectorVariant}
                isDarkSurface={isDarkSurface}
                asteriskColor={asteriskColor}
                className={
                  connectorVariant === 'solid' || connectorVariant === 'gold-pin'
                    ? 'w-full justify-center'
                    : 'w-full'
                }
              />
            </div>
          )}

          <div className={asteriskPlacement === 'right-copy' ? 'flex items-center gap-3.5 sm:gap-4 min-[680px]:shrink-0' : 'min-[680px]:shrink-0'}>
            <EditorialCopyFrame variant={rightCopyDesign} specMarkStyle={specMarkStyle} isDarkSurface={isDarkSurface}>
              <p
                data-swarm-text
                data-swarm-beat="8.2"
                className={`text-[15px] sm:text-[16px] min-[680px]:text-[clamp(13px,1.65cqw,20px)] leading-[1.5] font-medium tracking-[-0.015em] text-start ${asteriskPlacement === 'right-copy'
                  ? 'min-[680px]:max-w-[min(430px,36cqw)]'
                  : 'min-[680px]:max-w-[min(460px,40cqw)]'
                  } ${isDarkSurface ? 'text-[#D4D4D8]' : 'text-[#18181B]'}`}
              >
                There&apos;s quite a bit between having an idea and making it happen. Because having a good idea is{' '}
                {rightCopyDesign === 'ink-highlight' ? (
                  <span className="relative inline-block">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 26"
                      preserveAspectRatio="none"
                      fill="none"
                      className="pointer-events-none absolute -inset-x-1 bottom-0 w-[calc(100%+8px)] h-[14px]"
                    >
                      <defs>
                        <pattern
                          id="inline-hatch-hl"
                          width="7"
                          height="7"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(40)"
                        >
                          <line x1="0" y1="0" x2="0" y2="7" stroke="#18181B" strokeWidth="1" strokeOpacity="0.45" />
                        </pattern>
                      </defs>
                      <path d="M2 14 L177 9 L179 21 L1 24 Z" fill="#F8C846" fillOpacity="0.62" />
                      <path d="M2 14 L177 9 L179 21 L1 24 Z" fill="url(#inline-hatch-hl)" />
                      <path d="M2 23 Q 90 19 178 21" stroke="#18181B" strokeWidth="1.25" strokeOpacity="0.72" strokeLinecap="round" />
                    </svg>
                    <span className="relative z-10">only half the work.</span>
                  </span>
                ) : (
                  'only half the work.'
                )}{' '}
                We&apos;ve put together a few tools to make that part a whole lot easier.
              </p>
            </EditorialCopyFrame>
            {asteriskPlacement === 'right-copy' && (
              <RollingAsterisk
                fill={asteriskFill}
                className="w-[38px] h-[38px] sm:w-[46px] sm:h-[46px] xl:w-[54px] xl:h-[54px]"
              />
            )}
          </div>
        </div>

        {/* Centered Magnific-inspired tools canvas supporting 6 visual arrangements */}
        <div
          ref={treeRootRef}
          data-tools-tree-root
          style={{ containerType: 'inline-size' }}
          className={`w-full relative pt-10 sm:pt-14 lg:pt-16 ${toolsArrangement === 'workflow'
            ? 'flex flex-wrap lg:flex-nowrap items-start justify-center gap-5 sm:gap-6 lg:gap-[clamp(14px,2.2cqw,34px)]'
            : 'flex flex-col items-center'
            }`}
        >
          <div
            data-tools-tree-wrap
            data-swarm-quiet
            data-swarm-beat={8.75}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {treeGeometry && (() => {
              const surfaceMode = isDarkSurface ? 'dark' : 'light';
              const defaultPalette =
                treeLineColor === 'tool-match'
                  ? {
                    stroke: isDarkSurface ? 'rgba(255,255,255,0.34)' : '#52525B',
                    dot: isDarkSurface ? 'rgba(255,255,255,0.65)' : '#18181B',
                  }
                  : TREE_LINE_PALETTES[treeLineColor][surfaceMode];
              const treeStroke = defaultPalette.stroke;
              const treeDot = defaultPalette.dot;

              if (treeGeometry.mode === 'workflow' && treeGeometry.segments.length > 0) {
                const { width, height, segments } = treeGeometry;
                return (
                  <svg
                    data-tools-tree
                    data-tools-tree-mode="workflow"
                    data-swarm-quiet
                    data-swarm-beat={6.85}
                    aria-hidden="true"
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    fill="none"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    {segments.map((seg, idx) => (
                      <g key={idx} data-tools-tree-layer={idx}>
                        <path
                          d={`M ${seg.x1} ${seg.y} L ${seg.x2} ${seg.y}`}
                          stroke={treeStroke}
                          strokeWidth={1.35}
                          strokeLinecap="round"
                        />
                        <circle cx={(seg.x1 + seg.x2) / 2} cy={seg.y} r={2} fill={treeDot} />
                      </g>
                    ))}
                  </svg>
                );
              }

              if (treeGeometry.mode === 'radial' && treeGeometry.targets.length > 0) {
                const { width, height, rootX, startY, targets } = treeGeometry;
                return (
                  <svg
                    data-tools-tree
                    data-tools-tree-mode="radial"
                    data-swarm-quiet
                    data-swarm-beat={6.85}
                    aria-hidden="true"
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    fill="none"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    <circle cx={rootX} cy={startY} r={2.2} fill={treeDot} />
                    {targets.map((pt, idx) => {
                      const spanY = Math.max(24, pt.y - startY);
                      const cp1Y = startY + spanY * 0.56;
                      const cp2Y = pt.y - spanY * 0.34;
                      const accent =
                        treeLineColor === 'tool-match' && pt.toolId
                          ? TOOL_LINE_ACCENTS[pt.toolId]
                          : undefined;
                      const strokeColor = accent?.stroke ?? treeStroke;
                      const dotColor = accent?.dot ?? treeDot;
                      return (
                        <g key={idx} data-tools-tree-layer={idx}>
                          <path
                            d={`M ${rootX} ${startY} C ${rootX} ${cp1Y}, ${pt.x} ${cp2Y}, ${pt.x} ${pt.y}`}
                            stroke={strokeColor}
                            strokeWidth={1.35}
                            strokeLinecap="round"
                          />
                          <circle cx={pt.x} cy={pt.y} r={2} fill={dotColor} />
                        </g>
                      );
                    })}
                  </svg>
                );
              }

              if (treeGeometry.mode === 'wings' && treeGeometry.wings.length === 2) {
                const { width, height, rootX, startY, topBusY, wings } = treeGeometry;
                return (
                  <svg
                    data-tools-tree
                    data-tools-tree-mode="wings"
                    data-swarm-quiet
                    data-swarm-beat={6.85}
                    aria-hidden="true"
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    fill="none"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    <path
                      d={`M ${rootX} ${startY} L ${rootX} ${topBusY}`}
                      stroke={treeStroke}
                      strokeWidth={1.35}
                      strokeLinecap="round"
                    />
                    <circle cx={rootX} cy={startY} r={2.2} fill={treeDot} />
                    {wings.map((wing, wIdx) => {
                      const dxTop = Math.abs(wing.centerX - rootX);
                      const dirTop = wing.centerX > rootX ? 1 : -1;
                      const rTop = Math.min(10, dxTop / 2, Math.max(4, wing.badgeTopY - topBusY - 2));
                      const lastWingBusY = wing.layers[wing.layers.length - 1]?.busY ?? wing.badgeBottomY;
                      return (
                        <g key={wIdx} data-tools-tree-layer={wIdx}>
                          <path
                            d={`M ${rootX} ${topBusY} L ${wing.centerX - dirTop * rTop} ${topBusY} Q ${wing.centerX} ${topBusY} ${wing.centerX} ${topBusY + rTop} L ${wing.centerX} ${wing.badgeTopY}`}
                            stroke={treeStroke}
                            strokeWidth={1.35}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <circle cx={wing.centerX} cy={wing.badgeTopY} r={2} fill={treeDot} />
                          <path
                            d={`M ${wing.centerX} ${wing.badgeBottomY} L ${wing.centerX} ${lastWingBusY}`}
                            stroke={treeStroke}
                            strokeWidth={1.35}
                            strokeLinecap="round"
                          />
                          {wing.layers.map((layer, lIdx) =>
                            layer.targets.map((cx, bIdx) => {
                              const dx = Math.abs(cx - wing.centerX);
                              const dir = cx > wing.centerX ? 1 : -1;
                              const r = Math.min(10, dx / 2, Math.max(4, layer.endY - layer.busY - 2));
                              return (
                                <g key={`${lIdx}-${bIdx}`}>
                                  <path
                                    d={`M ${wing.centerX} ${layer.busY} L ${cx - dir * r} ${layer.busY} Q ${cx} ${layer.busY} ${cx} ${layer.busY + r} L ${cx} ${layer.endY}`}
                                    stroke={treeStroke}
                                    strokeWidth={1.35}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                  <circle cx={cx} cy={layer.endY} r={2} fill={treeDot} />
                                </g>
                              );
                            })
                          )}
                        </g>
                      );
                    })}
                  </svg>
                );
              }

              if (treeGeometry.mode === 'spine' && treeGeometry.arms.length > 0) {
                const { width, height, rootX, startY, arms } = treeGeometry;
                const lastArmY = arms[arms.length - 1].y;
                return (
                  <svg
                    data-tools-tree
                    data-tools-tree-mode="spine"
                    data-swarm-quiet
                    data-swarm-beat={6.85}
                    aria-hidden="true"
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    fill="none"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    <path
                      d={`M ${rootX} ${startY} L ${rootX} ${lastArmY}`}
                      stroke={treeStroke}
                      strokeWidth={1.35}
                      strokeLinecap="round"
                    />
                    <circle cx={rootX} cy={startY} r={2.2} fill={treeDot} />
                    {arms.map((arm, idx) => (
                      <g key={idx} data-tools-tree-layer={idx}>
                        <path
                          d={`M ${arm.leftX} ${arm.y} L ${arm.rightX} ${arm.y}`}
                          stroke={treeStroke}
                          strokeWidth={1.35}
                          strokeLinecap="round"
                        />
                        <circle cx={arm.leftX} cy={arm.y} r={2} fill={treeDot} />
                        <circle cx={arm.rightX} cy={arm.y} r={2} fill={treeDot} />
                      </g>
                    ))}
                  </svg>
                );
              }

              if (treeGeometry.mode !== 'stepped' || treeGeometry.layers.length === 0) {
                return null;
              }

              const { width, height, rootX, startY, layers } = treeGeometry;
              const lastBusY = layers[layers.length - 1].busY;

              return (
                <svg
                  data-tools-tree
                  data-tools-tree-mode="stepped"
                  data-swarm-quiet
                  data-swarm-beat={6.85}
                  aria-hidden="true"
                  width={width}
                  height={height}
                  viewBox={`0 0 ${width} ${height}`}
                  fill="none"
                  className="pointer-events-none absolute inset-0 overflow-visible"
                >
                  {/* Continuous central vertical trunk from All tools through each stepped layer */}
                  <path
                    d={`M ${rootX} ${startY} L ${rootX} ${lastBusY}`}
                    stroke={treeStroke}
                    strokeWidth={1.35}
                    strokeLinecap="round"
                  />
                  <circle cx={rootX} cy={startY} r={2.2} fill={treeDot} />

                  {layers.map((layer, layerIdx) => {
                    if (
                      toolsArrangement === 'horizontal' &&
                      horizontalDropStyle === 'straight' &&
                      layer.targets.length > 0
                    ) {
                      const minX = Math.min(rootX, ...layer.targets);
                      const maxX = Math.max(rootX, ...layer.targets);
                      return (
                        <g key={layerIdx} data-tools-tree-layer={layerIdx}>
                          <path
                            d={`M ${minX} ${layer.busY} L ${maxX} ${layer.busY}`}
                            stroke={treeStroke}
                            strokeWidth={1.35}
                            strokeLinecap="round"
                          />
                          {layer.targets.map((cx, branchIdx) => (
                            <g key={branchIdx}>
                              <path
                                d={`M ${cx} ${layer.busY} L ${cx} ${layer.endY}`}
                                stroke={treeStroke}
                                strokeWidth={1.35}
                                strokeLinecap="round"
                              />
                              <circle cx={cx} cy={layer.endY} r={2} fill={treeDot} />
                            </g>
                          ))}
                        </g>
                      );
                    }

                    return (
                      <g key={layerIdx} data-tools-tree-layer={layerIdx}>
                        {layerIdx > 0 && layerIdx < layers.length - 1 && (
                          <circle cx={rootX} cy={layer.busY} r={1.8} fill={treeDot} />
                        )}
                        {layer.targets.map((cx, branchIdx) => {
                          const dx = Math.abs(cx - rootX);
                          const r = Math.min(10, dx / 2, Math.max(4, layer.endY - layer.busY - 2));
                          const dir = cx > rootX ? 1 : -1;
                          const d =
                            dx < 1
                              ? `M ${rootX} ${layer.busY} L ${cx} ${layer.endY}`
                              : `M ${rootX} ${layer.busY} L ${cx - dir * r} ${layer.busY} Q ${cx} ${layer.busY} ${cx} ${layer.busY + r} L ${cx} ${layer.endY}`;
                          return (
                            <g key={branchIdx}>
                              <path
                                d={d}
                                stroke={treeStroke}
                                strokeWidth={1.35}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <circle cx={cx} cy={layer.endY} r={2} fill={treeDot} />
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              );
            })()}
          </div>

          {/* All tools root hub tile — scrolls to the interactive explainer below */}
          <button
            ref={allToolsBtnRef}
            type="button"
            data-tool-id="all-tools"
            onClick={() => explainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            className={`relative z-10 group flex flex-col items-center gap-2 min-w-[74px] focus-visible:outline-none focus-visible:ring-2 rounded-2xl p-1 ${isDarkSurface ? 'focus-visible:ring-white' : 'focus-visible:ring-[#18181B]'
              }`}
          >
            <span
              data-swarm-pop
              data-swarm-beat={8.45}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95 ${isDarkSurface
                ? 'bg-white/[0.06] group-hover:bg-white/15'
                : 'bg-transparent group-hover:bg-[#F4F4F6]'
                }`}
            >
              <HugeiconsIcon
                icon={DialpadSquare01Icon}
                size={23}
                color={isDarkSurface ? '#F4F4F5' : '#18181B'}
                strokeWidth={1.65}
              />
            </span>
            <span
              data-swarm-quiet
              data-swarm-beat={8.65}
              className={`text-[12px] leading-4 font-medium ${isDarkSurface ? 'text-[#F4F4F5]' : 'text-[#18181B]'
                }`}
            >
              All tools
            </span>
          </button>

          {toolsArrangement === 'workflow' ? (
            <div key="workflow" data-tools-row data-tools-arrangement="workflow" className="contents">
              {DISCOVER_TOOLS.map((tool, idx) => renderToolTile(tool, idx + 1))}
            </div>
          ) : toolsArrangement === 'dual-wing' ? (
            <div
              key="dual-wing"
              ref={toolsRowRef}
              data-tools-row
              data-tools-arrangement="dual-wing"
              className="relative z-10 w-full max-w-[820px] mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14"
            >
              {DUAL_WING_CONFIGS.map((wing) => (
                <div
                  key={wing.id}
                  data-tools-wing={wing.id}
                  className="flex flex-col items-center gap-y-7 sm:gap-y-8"
                >
                  <span
                    data-wing-badge
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.11em] border ${isDarkSurface
                      ? 'bg-white/[0.06] border-white/15 text-white/75'
                      : 'bg-[#FAFAFC] border-[#E4E4E7] text-[#52525B]'
                      }`}
                  >
                    {wing.label}
                  </span>
                  {wing.layers.map((pair, lIdx) => (
                    <div
                      key={pair.join('-')}
                      data-tools-layer={lIdx}
                      className="w-full max-w-[270px] flex items-start justify-between gap-4"
                    >
                      {pair.map((toolId, sIdx) => {
                        const tool = DISCOVER_TOOLS.find((t) => t.id === toolId);
                        return tool ? renderToolTile(tool, lIdx * 2 + sIdx + 1) : null;
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : toolsArrangement === 'radial-arc' ? (
            <div
              key="radial-arc"
              ref={toolsRowRef}
              data-tools-row
              data-tools-arrangement="radial-arc"
              className="relative z-10 w-full mt-12 sm:mt-14 pb-8 sm:pb-10 flex flex-wrap justify-center items-start gap-4 sm:gap-6 lg:gap-[clamp(14px,2.4cqw,38px)]"
            >
              {DISCOVER_TOOLS.map((tool, idx) =>
                renderToolTile(tool, idx + 1, RADIAL_ARC_OFFSETS[idx] ?? '')
              )}
            </div>
          ) : toolsArrangement === 'bento' ? (
            <div
              key="bento"
              ref={toolsRowRef}
              data-tools-row
              data-tools-arrangement="bento"
              className="relative z-10 w-full mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5"
            >
              {DISCOVER_TOOLS.map((tool, idx) => {
                const appearance = resolveToolTileAppearance(tool, toolTileColorStyle, isDarkSurface);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    data-bento-card
                    data-tool-id={tool.id}
                    onClick={() => launchTool(tool)}
                    className={`group flex items-start gap-3 rounded-2xl border p-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 ${isDarkSurface
                      ? 'bg-white/[0.04] border-white/10 hover:bg-white/[0.07] focus-visible:ring-white'
                      : 'bg-[#FAFAFC]/80 border-[#E4E4E7]/85 hover:bg-white hover:border-[#D4D4D8] focus-visible:ring-[#18181B]'
                      }`}
                  >
                    <span
                      data-swarm-pop
                      data-swarm-beat={6.8 + idx * 0.08}
                      className={`w-11 h-11 rounded-xl ${appearance.tileClass} flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5 transition-transform duration-150 group-hover:-translate-y-0.5`}
                    >
                      <HugeiconsIcon
                        icon={tool.iconDef}
                        size={20}
                        color={appearance.iconColor}
                        strokeWidth={appearance.strokeWidth}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#18181B]">
                        <span className={isDarkSurface ? 'text-[#F4F4F5] truncate' : 'truncate'}>
                          {tool.label}
                        </span>
                        {tool.badge && (
                          <span className="px-1.5 py-0.5 rounded bg-[#FCE7F3] text-[#DB2777] text-[9.5px] font-semibold leading-none shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </span>
                      <span className={`block text-[11.5px] leading-[1.45] mt-0.5 line-clamp-2 ${isDarkSurface ? 'text-[#A1A1AA]' : 'text-[#63636B]'
                        }`}>
                        {tool.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              key={toolsArrangement}
              ref={toolsRowRef}
              data-tools-row
              data-tools-arrangement={toolsArrangement}
              className={`relative z-10 w-full flex flex-col items-center ${toolsArrangement === 'horizontal'
                ? 'mt-9 sm:mt-11'
                : 'mt-14 sm:mt-16 gap-y-7 sm:gap-y-9'
                }`}
            >
              {(toolsArrangement === 'horizontal' ? HORIZONTAL_LAYER_CONFIG : TOOL_LAYER_CONFIGS).map((layerCfg, layerIdx) => (
                <div
                  key={`${toolsArrangement}-${layerIdx}`}
                  data-tools-layer={layerIdx}
                  className={`${layerCfg.rowClassName} flex items-start`}
                >
                  {layerCfg.ids.map((toolId, sideIdx) => {
                    const tool = DISCOVER_TOOLS.find((t) => t.id === toolId);
                    return tool ? renderToolTile(tool, layerIdx * 2 + sideIdx + 1) : null;
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Two-Column Tool Explainer ("Tools." / "What it does.") */}
      </div>
      <div
        ref={explainerRef}
        className={`relative w-full pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-12 ${explainerTopBorder === 'marquee-ledge'
          ? marqueeSizeSpec.topPaddingClass
          : explainerTopBorder === 'perched-crew' ||
            explainerTopBorder === 'stamped-tabs' ||
            explainerTopBorder === 'arch-portals'
            ? 'mt-8 sm:mt-12'
            : 'mt-6 sm:mt-8'
          }`}
      >
        {explainerBackdropMode === 'black-half' && (
          <div
            aria-hidden="true"
            data-explainer-backdrop
            className="pointer-events-none absolute inset-x-0 top-[44%] bottom-0 bg-[#09090B] z-0"
          />
        )}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <ExplainerTopBorderArtwork
            variant={explainerTopBorder}
            placement="outside-top"
            marqueeSize={marqueeBoxSize}
            marqueeHover={marqueeHover}
            borderWeight={borderWeight}
            isDarkSurface={isDarkSurface}
          />
          <div
            data-tools-explainer
            data-explainer-top-border={explainerTopBorder}
            data-explainer-marquee-size={marqueeBoxSize}
            data-explainer-marquee-hover={marqueeHover}
            data-explainer-theme={explainerTheme}
            data-swarm-box="card"
            data-swarm-shade={isDarkSurface ? '#1E1E24' : '#F1F2F6'}
            data-swarm-hold="0.45"
            data-swarm-beat={9.35}
            className={`rounded-[24px] sm:rounded-[28px] ${
              isDarkSurface
                ? 'border-[1.5px] bg-[#141417] border-white/15 text-[#F4F4F5]'
                : borderWeight === 'thick'
                  ? 'border-2 bg-white border-[#09090B] text-[#18181B] shadow-[0_10px_30px_rgba(9,9,11,0.06)]'
                  : borderWeight === 'thin'
                    ? 'border bg-white border-[#18181B]/45 text-[#18181B] shadow-[0_8px_24px_rgba(9,9,11,0.04)]'
                    : 'border bg-white border-[#E4E4E7] text-[#18181B] shadow-[0_6px_20px_rgba(9,9,11,0.03)]'
            }`}
          >
            <ExplainerTopBorderArtwork
              variant={explainerTopBorder}
              placement="inside-top"
              marqueeSize={marqueeBoxSize}
              marqueeHover={marqueeHover}
              borderWeight={borderWeight}
              isDarkSurface={isDarkSurface}
            />
            <div className="p-5 sm:p-8 lg:p-9">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] gap-7 lg:gap-10 items-start">
                {/* Left column: Selectable Tools list */}
                <div className="min-w-0">
                  <h3
                    className={`text-[30px] sm:text-[38px] font-extrabold tracking-[-0.03em] leading-none ${themeTokens.headingClass}`}
                  >
                    <span data-swarm-text data-swarm-beat={9.68} className="inline-block">
                      Tools.
                    </span>
                  </h3>

                  <div
                    role="listbox"
                    aria-label="Select a tool to inspect what it does"
                    className="mt-5 max-h-[304px] overflow-y-auto pe-2.5 space-y-2.5"
                  >
                    {DISCOVER_TOOLS.map((tool, rowIdx) => {
                      const isSelected = tool.id === selectedExplainerTool.id;
                      const isInitialVisibleRow = rowIdx < 5;
                      const rowBeat = 9.8 + rowIdx * 0.09;
                      const appearance = resolveToolTileAppearance(tool, toolTileColorStyle, isDarkSurface);
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          data-explainer-tool={tool.id}
                          onClick={() => setSelectedExplainerToolId(tool.id)}
                          style={isSelected ? themeTokens.selectedRowStyle : undefined}
                          {...(isInitialVisibleRow
                            ? {
                              'data-swarm-box': 'btn',
                              'data-swarm-shade': isSelected ? '#27272A' : '#ECECEF',
                              'data-swarm-beat': rowBeat,
                            }
                            : {})}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-start transition-[background-color,color,transform] duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19294F] ${isSelected ? themeTokens.selectedRowClass : themeTokens.unselectedRowClass
                            }`}
                        >
                          <span
                            {...(isInitialVisibleRow ? { 'data-swarm-row': true } : {})}
                            className="flex items-center gap-3 min-w-0"
                          >
                            <span
                              {...(isInitialVisibleRow ? { 'data-swarm-row-icon': true } : {})}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isSelected
                                ? 'bg-white/[0.14]'
                                : appearance.tileClass
                                }`}
                            >
                              <HugeiconsIcon
                                icon={tool.iconDef}
                                size={15}
                                color={isSelected ? themeTokens.selectedAccentColor : appearance.iconColor}
                                strokeWidth={1.85}
                              />
                            </span>
                            <span
                              {...(isInitialVisibleRow
                                ? { 'data-swarm-text': true, 'data-swarm-beat': rowBeat + 0.16 }
                                : {})}
                              className="text-[14px] sm:text-[14.5px] font-semibold tracking-[-0.01em] truncate"
                            >
                              {tool.label}
                            </span>
                            {tool.badge && (
                              <span
                                {...(isInitialVisibleRow
                                  ? { 'data-swarm-quiet': true, 'data-swarm-beat': rowBeat + 0.24 }
                                  : {})}
                                className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold leading-none shrink-0 ${isSelected
                                  ? themeTokens.selectedBadgeClass
                                  : 'bg-[#FCE7F3] text-[#DB2777]'
                                  }`}
                              >
                                {tool.badge}
                              </span>
                            )}
                          </span>

                          {isSelected && (
                            <span
                              {...(isInitialVisibleRow
                                ? { 'data-swarm-pop': true, 'data-swarm-beat': rowBeat + 0.3 }
                                : {})}
                              className="inline-flex shrink-0"
                            >
                              <ToolAccentVector
                                shape={resolveToolAccentShape(tool.id)}
                                fill={themeTokens.selectedAccentColor}
                                className="w-5 h-5 shrink-0"
                              />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right column: Selected tool explanation */}
                <div className="min-w-0">
                  <h3
                    className={`text-[30px] sm:text-[38px] font-extrabold tracking-[-0.03em] leading-none ${themeTokens.headingClass}`}
                  >
                    <span data-swarm-text data-swarm-beat={9.74} className="inline-block">
                      What it does.
                    </span>
                  </h3>

                  <div
                    data-explainer-detail={selectedExplainerTool.id}
                    style={detailCardDynamicStyle}
                    data-swarm-box="card"
                    data-swarm-shade={isDarkSurface ? '#22222A' : '#E6E7EC'}
                    data-swarm-hold="0.45"
                    data-swarm-beat={9.95}
                    className={`mt-5 rounded-2xl p-6 sm:p-7 min-h-[304px] flex flex-col justify-between gap-5 bg-[var(--explainer-detail-bg)] ${themeTokens.detailCardClass}`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            data-swarm-pop
                            data-swarm-beat={10.22}
                            className="inline-flex shrink-0"
                          >
                            <ToolAccentVector
                              shape={resolveToolAccentShape(selectedExplainerTool.id)}
                              fill={themeTokens.detailBurstFill}
                              className="w-6 h-6 shrink-0"
                            />
                          </span>
                          <span
                            data-swarm-text
                            data-swarm-beat={10.28}
                            className={`text-[12px] font-bold uppercase tracking-[0.08em] inline-block ${themeTokens.detailLabelClass}`}
                          >
                            {selectedExplainerTool.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-explainer-launch
                          onClick={() => launchTool(selectedExplainerTool)}
                          style={themeTokens.ctaButtonStyle}
                          data-swarm-box="btn"
                          data-swarm-shade="#27272A"
                          data-swarm-beat={10.36}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold active:scale-95 transition-[background-color,opacity,transform] cursor-pointer ${themeTokens.ctaButtonClass}`}
                        >
                          <span data-swarm-text data-swarm-beat={10.48} className="inline-block">
                            Open {selectedExplainerTool.label}
                          </span>
                          <span data-swarm-quiet data-swarm-beat={10.6} className="inline-flex">
                            <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2} />
                          </span>
                        </button>
                      </div>

                      <p
                        data-swarm-text
                        data-swarm-beat={10.45}
                        className={`text-[16px] sm:text-[18px] leading-[1.58] font-medium tracking-[-0.015em] ${themeTokens.detailBodyClass}`}
                      >
                        {selectedExplainerTool.longDescription}
                      </p>
                    </div>

                    {explainerHighlightsStyle === 'zigzag-white' ? (
                      <div
                        data-explainer-highlights="zigzag-white"
                        className={`flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-3 border-t ${themeTokens.detailDividerClass}`}
                      >
                        {selectedExplainerTool.highlights.map((item, chipIdx) => (
                          <span
                            key={item}
                            data-swarm-box="chip"
                            data-swarm-shade="transparent"
                            data-swarm-beat={11.08 + chipIdx * 0.12}
                            className="inline-flex flex-col items-start"
                          >
                            <span
                              data-swarm-text
                              data-swarm-beat={11.16 + chipIdx * 0.12}
                              className={`text-[12.5px] font-bold tracking-[-0.01em] leading-tight inline-block ${themeTokens.detailBodyClass}`}
                            >
                              {item}
                            </span>
                            <ZigzagUnderlineVector color="#FFFFFF" />
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div
                        data-explainer-highlights={explainerHighlightsStyle}
                        className={`flex flex-wrap items-center gap-2 pt-2 border-t ${themeTokens.detailDividerClass}`}
                      >
                        {selectedExplainerTool.highlights.map((item, chipIdx) => (
                          <span
                            key={item}
                            data-swarm-box="chip"
                            data-swarm-shade={
                              explainerHighlightsStyle === 'pills-ink'
                                ? '#27272A'
                                : explainerHighlightsStyle === 'pills'
                                  ? '#E6A0B5'
                                  : '#FFFFFF'
                            }
                            data-swarm-beat={11.08 + chipIdx * 0.12}
                            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors duration-150 ${resolveHighlightPillClass(
                              explainerHighlightsStyle,
                              themeTokens.detailChipClass
                            )}`}
                          >
                            <span
                              data-swarm-text
                              data-swarm-beat={11.16 + chipIdx * 0.12}
                              className="inline-block"
                            >
                              {item}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CalendarSyncModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
      />
    </section >
  );
};
