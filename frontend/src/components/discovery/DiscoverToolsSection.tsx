import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Wrench,
} from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowUpRight01Icon,
  AudioWave01Icon,
  BlockGameIcon,
  MessageMultiple02Icon,
  NotebookPenIcon,
  PresentationLineChart02Icon,
  Route01Icon,
  UserGroupIcon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { buildWorkAssets } from '../../utils/workAssets';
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
    tileClass: 'bg-[#FCEEF5] group-hover:bg-[#F9DFEC]',
    warmTileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    iconDef: Route01Icon,
    iconSize: 23,
    pastelColor: '#DB2777',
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
    pastelColor: '#B45309',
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

const TOOL_SELECTED_VECTOR_ACCENTS: Record<string, string> = {
  'idea-lab': '#C4B5FD',
  spaces: '#FBA1B9',
  'slide-deck': '#93C5FD',
  'demo-studio': '#6EE7B7',
  'pitch-coach': '#67E8F9',
  'proposal-ai': '#FDA4AF',
  'team-finder': '#86EFAC',
  community: '#FCD34D',
};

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

export type HorizontalDropStyle = 'straight' | 'curved';

export const HORIZONTAL_DROP_STYLE_OPTIONS: ReadonlyArray<{
  id: HorizontalDropStyle;
  label: string;
}> = [
    { id: 'straight', label: 'Straight' },
    { id: 'curved', label: 'Curved' },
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
 * 5-arm asterisk mark that rolls smoothly into place and optionally spins.
 */
const RollingAsterisk: React.FC<{
  className?: string;
  fill?: string;
  swarmControlled?: boolean;
  spin?: boolean;
}> = ({
  className = '',
  fill = '#F26939',
  swarmControlled = false,
  spin = true,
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
        animate={!spin || shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={!spin || shouldReduceMotion ? undefined : { repeat: Infinity, duration: 8, ease: 'linear' }}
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
  borderWeight?: 'thick' | 'thin' | 'soft' | 'borderless';
}

const TOOL_DROPDOWN_GROUPS: ReadonlyArray<{
  label: string;
  ids: ReadonlyArray<string>;
}> = [
  { label: 'Build & Pitch', ids: ['idea-lab', 'slide-deck', 'demo-studio', 'pitch-coach', 'proposal-ai'] },
  { label: 'Spaces & Team', ids: ['spaces', 'team-finder', 'community'] },
];

/**
 * Editorial toolkit header + Hairline Split two-column tool explainer
 * ("Tools." / "What it does."), giving instant access to Rally workspace tools.
 */
export const DiscoverToolsSection: React.FC<DiscoverToolsSectionProps> = ({
  headerPositionVariant = 'flush',
  sectionBreakVariant = 'none',
  connectorVariant = 'spin-hub',
  asteriskPlacement = 'off',
  asteriskColor = 'orange',
  toolTileColorStyle: _toolTileColorStyle = 'spaces-mono',
  explainerBackdropMode = 'black-half',
  explainerTopBorder = 'marquee-ledge',
  marqueeBoxSize = 'wide',
  marqueeHover = 'head-peek',
  explainerHighlightsStyle = 'pills',
  explainerTheme: _explainerTheme = 'blush-plum',
  borderWeight = 'borderless',
}) => {
  void _toolTileColorStyle;
  void _explainerTheme;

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
  const [selectedExplainerToolId, setSelectedExplainerToolId] = useState<string>(DISCOVER_TOOLS[0].id);
  const selectedExplainerIdx = Math.max(
    0,
    DISCOVER_TOOLS.findIndex((t) => t.id === selectedExplainerToolId)
  );
  const selectedExplainerTool = DISCOVER_TOOLS[selectedExplainerIdx] ?? DISCOVER_TOOLS[0];

  const detailCardDynamicStyle = {
    backgroundColor: '#FFFFFF',
    '--explainer-detail-bg': '#FFFFFF',
  } as React.CSSProperties;

  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [tryToolMenuOpen, setTryToolMenuOpen] = useState(false);
  const tryToolRef = useRef<HTMLDivElement>(null);

  const toolDraftCount = useMemo(
    () => buildWorkAssets(savedWorkspaces, allOpportunities).length,
    [savedWorkspaces, allOpportunities]
  );

  useEffect(() => {
    if (!tryToolMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (!tryToolRef.current?.contains(e.target as Node)) {
        setTryToolMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [tryToolMenuOpen]);

  const secondaryPillClass = `inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer ${
    isDarkSurface
      ? 'border-[2px] sm:border-[2.5px] border-white/25 bg-white/10 text-white hover:bg-white hover:text-[#09090B]'
      : 'border-[2px] sm:border-[2.5px] border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]'
  }`;
  const primaryPillClass = `inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer group/cta ${
    isDarkSurface
      ? 'bg-[#EC563B] border-[2px] sm:border-[2.5px] border-[#EC563B] text-white hover:bg-[#D94329]'
      : 'border-[2px] sm:border-[2.5px] border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]'
  }`;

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

  return (
    <section
      data-discover-tools
      data-break-variant={sectionBreakVariant}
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
          className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center gap-x-6 lg:gap-x-10 gap-y-3.5"
        >
          <div
            data-asterisk-placement={asteriskPlacement}
            className={`min-w-0 sm:col-start-1 sm:row-start-1 ${headerPositionVariant === 'flush'
              ? ''
              : 'lg:-ms-4 xl:-ms-7'
              } ${asteriskPlacement === 'right-title' ? 'flex items-center gap-3.5 sm:gap-4' : ''}`}
          >
            <h2
              id="discover-tools-heading"
              className={`text-[40px] sm:text-[60px] lg:text-[62px] xl:text-[80px] font-extrabold tracking-[-0.035em] leading-[0.95] ${isDarkSurface ? 'text-white' : 'text-[#09090B]'
                }`}
            >
              <span className="inline-flex items-center whitespace-nowrap">
                <span
                  data-swarm-text
                  data-swarm-beat={0.08}
                  className="inline-block"
                >
                  Tools
                </span>
                <span
                  data-swarm-media
                  data-swarm-beat={0.22}
                  className="inline-flex items-center justify-center shrink-0 select-none align-middle rounded-xl ms-3.5 sm:ms-5 w-[34px] h-[34px] sm:w-[46px] sm:h-[46px] lg:w-[48px] lg:h-[48px] xl:w-[58px] xl:h-[58px]"
                  aria-hidden="true"
                >
                  <RollingAsterisk
                    fill="#F26939"
                    swarmControlled
                    spin={false}
                    className="w-full h-full"
                  />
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

          <div className="sm:col-start-1 sm:row-start-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => launchTool(selectedExplainerTool)}
              className={`group inline-flex items-center gap-1.5 py-0.5 pe-1.5 text-left text-xs sm:text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-none cursor-pointer ${
                isDarkSurface
                  ? 'text-[#EC563B] hover:text-white focus-visible:text-white'
                  : 'text-[#09090B] hover:text-[#52525B] focus-visible:text-[#52525B] hover:underline focus-visible:underline underline-offset-4 decoration-2'
              }`}
            >
              <span
                data-swarm-pop
                data-swarm-beat={0.25}
                aria-hidden="true"
                className="inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-110"
              >
                <Wrench className="w-3.5 h-3.5 stroke-[2.15]" />
              </span>
              <span data-swarm-text data-swarm-beat={0.29} className="whitespace-nowrap">
                Open a tool in workspace
              </span>
              <ArrowRight
                data-swarm-quiet
                data-swarm-beat={0.4}
                aria-hidden="true"
                className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 shrink-0"
              />
            </button>
          </div>

          <div
            ref={tryToolRef}
            className="relative sm:col-start-2 sm:row-start-1 sm:self-center shrink-0 grid grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-[304px] sm:max-w-none sm:w-[304px] lg:w-[324px] xl:w-[356px]"
          >
            <Link
              to="/my-work"
              data-swarm-box="btn"
              data-swarm-beat={0.16}
              className={secondaryPillClass}
            >
              <span data-swarm-text data-swarm-beat={0.3}>Drafts ({toolDraftCount})</span>
            </Link>
            <button
              type="button"
              data-swarm-box="btn"
              data-swarm-shade="#27272A"
              data-swarm-beat={0.24}
              aria-expanded={tryToolMenuOpen}
              aria-haspopup="listbox"
              onClick={() => setTryToolMenuOpen((prev) => !prev)}
              className={primaryPillClass}
            >
              <span data-swarm-text data-swarm-beat={0.36}>Try tool</span>
              <ChevronDown
                data-swarm-quiet
                data-swarm-beat={0.45}
                aria-hidden="true"
                className={`w-4 h-4 stroke-[2.25] shrink-0 transition-transform duration-150 ${
                  tryToolMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {tryToolMenuOpen && (
              <div
                role="listbox"
                aria-label="Choose a tool to try"
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(92vw,264px)] rounded-xl border border-[#09090B]/15 bg-white p-1.5 shadow-[0_16px_38px_rgba(9,9,11,0.12)]"
              >
                <div className="space-y-1.5">
                  {TOOL_DROPDOWN_GROUPS.map((group, gIdx) => (
                    <div
                      key={group.label}
                      className={gIdx > 0 ? 'pt-1.5 border-t border-[#E4E4E7]' : 'pt-0.5'}
                    >
                      <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.09em] text-[#71717A]">
                        {group.label}
                      </div>
                      <div className="space-y-0.5">
                        {group.ids
                          .map((id) => DISCOVER_TOOLS.find((t) => t.id === id))
                          .filter((t): t is ToolItem => Boolean(t))
                          .map((tool) => {
                            const selected = tool.id === selectedExplainerTool.id;
                            const appearance = resolveToolTileAppearance(tool, 'pastel', false);
                            const selectedAccent = TOOL_SELECTED_VECTOR_ACCENTS[tool.id] ?? '#FFFFFF';

                            return (
                              <button
                                key={tool.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  setSelectedExplainerToolId(tool.id);
                                  setTryToolMenuOpen(false);
                                  launchTool(tool);
                                }}
                                className={`group w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#09090B] text-white'
                                    : 'text-[#18181B] hover:bg-[#F4F4F5]'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                      selected ? 'bg-white/15' : appearance.tileClass
                                    }`}
                                  >
                                    <HugeiconsIcon
                                      icon={tool.iconDef}
                                      size={14}
                                      color={selected ? selectedAccent : appearance.iconColor}
                                      strokeWidth={1.9}
                                    />
                                  </span>
                                  <span className="truncate">{tool.label}</span>
                                </span>
                                {selected && (
                                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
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
        </div>

        {/* Interactive Two-Column Tool Explainer ("Tools." / "What it does.") */}
      </div>
      <div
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
            cornerStyle="rounded"
            isDarkSurface={isDarkSurface}
          />
          <div
            data-tools-explainer
            data-explainer-top-border={explainerTopBorder}
            data-explainer-marquee-size={marqueeBoxSize}
            data-explainer-marquee-hover={marqueeHover}
            data-explainer-theme="crisp-white"
            data-explainer-layout="hairline-split"
            data-swarm-box="card"
            data-swarm-shade={isDarkSurface ? '#1E1E24' : '#F1F2F6'}
            data-swarm-hold="0.45"
            data-swarm-beat={0.55}
            className={`flow-root rounded-none ${
              isDarkSurface
                ? 'border-[1.5px] bg-[#141417] border-white/15 text-[#F4F4F5]'
                : borderWeight === 'borderless'
                  ? 'border-0 bg-white text-[#18181B] drop-shadow-[0_8px_24px_rgba(9,9,11,0.06)]'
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
              cornerStyle="rounded"
              isDarkSurface={isDarkSurface}
            />
            <div className="p-5 sm:p-8 lg:p-9">
              {(() => {
                const headingClass = isDarkSurface ? 'text-white' : 'text-[#09090B]';
                const detailAccentColor = selectedExplainerTool.pastelColor;

                const renderDetailCard = () => (
                  <div
                    data-explainer-detail={selectedExplainerTool.id}
                    style={detailCardDynamicStyle}
                    data-swarm-box="card"
                    data-swarm-shade="#E6E7EC"
                    data-swarm-hold="0.45"
                    data-swarm-beat={1.02}
                    className="relative overflow-hidden mt-5 w-full self-start rounded-2xl p-6 sm:p-7 gap-7 flex flex-col transition-colors duration-200 border-[1.5px] border-[#09090B]/15"
                  >
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            data-swarm-pop
                            data-swarm-beat={1.22}
                            className="inline-flex shrink-0"
                          >
                            <ToolAccentVector
                              shape={resolveToolAccentShape(selectedExplainerTool.id)}
                              fill={detailAccentColor}
                              className="w-6 h-6 shrink-0"
                            />
                          </span>
                          <span
                            data-swarm-text
                            data-swarm-beat={1.28}
                            className="text-[12px] font-bold uppercase tracking-[0.08em] inline-block text-[#52525B]"
                          >
                            {selectedExplainerTool.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          data-explainer-launch
                          onClick={() => launchTool(selectedExplainerTool)}
                          data-swarm-box="btn"
                          data-swarm-shade="#27272A"
                          data-swarm-beat={1.34}
                          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold active:scale-95 transition-[background-color,opacity,transform] cursor-pointer bg-[#09090B] text-white hover:bg-[#27272A]"
                        >
                          <span data-swarm-text data-swarm-beat={1.44} className="inline-block">
                            Open {selectedExplainerTool.label}
                          </span>
                          <span data-swarm-quiet data-swarm-beat={1.52} className="inline-flex">
                            <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={2} />
                          </span>
                        </button>
                      </div>

                      <p
                        data-swarm-text
                        data-swarm-beat={1.42}
                        className="text-[16px] sm:text-[18px] leading-[1.58] font-medium tracking-[-0.015em] text-[#09090B]"
                      >
                        {selectedExplainerTool.longDescription}
                      </p>
                    </div>

                    {explainerHighlightsStyle === 'zigzag-white' ? (
                      <div
                        data-explainer-highlights="zigzag-white"
                        className="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-4 border-t border-black/10"
                      >
                        {selectedExplainerTool.highlights.map((item, chipIdx) => (
                          <span
                            key={item}
                            data-swarm-box="chip"
                            data-swarm-shade="transparent"
                            data-swarm-beat={1.85 + chipIdx * 0.1}
                            className="inline-flex flex-col items-start"
                          >
                            <span
                              data-swarm-text
                              data-swarm-beat={1.93 + chipIdx * 0.1}
                              className="text-[12.5px] font-bold tracking-[-0.01em] leading-tight inline-block text-[#09090B]"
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
                        className="relative z-10 flex flex-wrap items-center gap-2 pt-4 border-t border-black/10"
                      >
                        {selectedExplainerTool.highlights.map((item, chipIdx) => (
                          <span
                            key={item}
                            data-swarm-box="chip"
                            data-swarm-shade="#ECECEF"
                            data-swarm-beat={1.85 + chipIdx * 0.1}
                            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors duration-150 ${resolveHighlightPillClass(
                              explainerHighlightsStyle,
                              'bg-[#F4F4F5] text-[#09090B]'
                            )}`}
                          >
                            <span
                              data-swarm-text
                              data-swarm-beat={1.93 + chipIdx * 0.1}
                              className="inline-block"
                            >
                              {item}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] gap-7 lg:gap-0 items-stretch">
                    {/* Left column: Selectable Tools list */}
                    <div className="min-w-0 lg:pe-8 lg:border-r lg:border-[#E4E4E7]">
                      <h3
                        className={`text-[30px] sm:text-[38px] font-extrabold tracking-[-0.035em] leading-none ${headingClass}`}
                      >
                        <span data-swarm-text data-swarm-beat={0.85} className="inline-block">
                          Tools.
                        </span>
                      </h3>

                      <div
                        role="listbox"
                        aria-label="Select a tool to inspect what it does"
                        className="mt-5 max-h-[400px] overflow-y-auto pe-2.5 space-y-2.5"
                      >
                        {DISCOVER_TOOLS.map((tool, rowIdx) => {
                          const isSelected = tool.id === selectedExplainerTool.id;
                          const isInitialVisibleRow = rowIdx < 6;
                          const rowBeat = 0.95 + rowIdx * 0.09;
                          const appearance = resolveToolTileAppearance(tool, 'pastel', isDarkSurface);
                          const selectedAccent = TOOL_SELECTED_VECTOR_ACCENTS[tool.id] ?? '#FFFFFF';

                          return (
                            <button
                              key={tool.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              data-explainer-tool={tool.id}
                              onClick={() => setSelectedExplainerToolId(tool.id)}
                              {...(isInitialVisibleRow
                                ? {
                                  'data-swarm-box': 'btn',
                                  'data-swarm-shade': isSelected ? '#27272A' : '#ECECEF',
                                  'data-swarm-beat': rowBeat,
                                }
                                : {})}
                              className={`group w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-start transition-[background-color,color,transform] duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19294F] ${
                                isSelected
                                  ? 'bg-[#09090B] text-white shadow-[0_6px_18px_rgba(9,9,11,0.12)]'
                                  : 'bg-transparent text-[#18181B] hover:bg-[#F4F4F5]'
                              }`}
                            >
                              <span
                                {...(isInitialVisibleRow ? { 'data-swarm-row': true } : {})}
                                className="flex items-center gap-3 min-w-0"
                              >
                                <span
                                  {...(isInitialVisibleRow ? { 'data-swarm-row-icon': true } : {})}
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected ? 'bg-white/[0.14]' : appearance.tileClass
                                  }`}
                                >
                                  <HugeiconsIcon
                                    icon={tool.iconDef}
                                    size={15}
                                    color={isSelected ? selectedAccent : appearance.iconColor}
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
                                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold leading-none shrink-0 ${
                                      isSelected
                                        ? 'bg-white/15 text-white'
                                        : 'bg-[#E4E4E7]/70 text-[#52525B]'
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
                                    fill={selectedAccent}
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
                    <div className="min-w-0 flex flex-col lg:ps-8">
                      <h3
                        className={`text-[30px] sm:text-[38px] font-extrabold tracking-[-0.035em] leading-none ${headingClass}`}
                      >
                        <span data-swarm-text data-swarm-beat={0.9} className="inline-block">
                          What it does.
                        </span>
                      </h3>
                      {renderDetailCard()}
                    </div>
                  </div>
                );
              })()}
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
