import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  AudioWave01Icon,
  BlockGameIcon,
  Calendar03Icon,
  CubeIcon,
  DialpadSquare01Icon,
  NotebookPenIcon,
  PresentationLineChart02Icon,
  ShapesIcon,
  UserGroupIcon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { ArrowUpRight } from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ReusableVaultModal } from '../vault/ReusableVaultModal';
import { CalendarSyncModal } from '../calendar/CalendarSyncModal';

interface ToolItem {
  id: string;
  label: string;
  description: string;
  tileClass: string;
  badge?: string;
  workspaceTab?: string;
  modalAction?: 'vault' | 'calendar';
  icon: React.ReactNode;
}

/**
 * Hugeicons BlockGameIcon with a uniform soft purple fill across all four blocks.
 */
const IDEA_LAB_BLOCK_GAME_ICON: IconSvgElement = BlockGameIcon.map(([tag, attrs]) => [
  tag,
  {
    ...attrs,
    fill: '#C4B5FD',
    fillOpacity: 0.25,
  },
]);

const ALL_TOOLS_GRID_ICON: IconSvgElement = DialpadSquare01Icon.map(([tag, attrs]) => [
  tag,
  {
    ...attrs,
    fill: 'currentColor',
  },
]);

const DISCOVER_TOOLS: ToolItem[] = [
  {
    id: 'idea-lab',
    label: 'Idea Lab',
    description: 'Generate winning project angles tailored to hackathon tracks and judging criteria.',
    tileClass: 'bg-[#F3EEFE] group-hover:bg-[#EAE1FD]',
    workspaceTab: 'ideas',
    icon: (
      <HugeiconsIcon
        icon={IDEA_LAB_BLOCK_GAME_ICON}
        size={22}
        color="#7C3AED"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'slide-deck',
    label: 'Slide Deck',
    description: 'Build structured pitch deck outlines from competition templates.',
    tileClass: 'bg-[#EBF0FF] group-hover:bg-[#E0E8FF]',
    workspaceTab: 'pitch_documents',
    icon: (
      <HugeiconsIcon
        icon={PresentationLineChart02Icon}
        size={21}
        color="#3B5BDB"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'demo-studio',
    label: 'Demo Studio',
    description: 'Plan walkthrough scenes, timecaps, and demo video recordings.',
    tileClass: 'bg-[#E6F7F0] group-hover:bg-[#D5F2E6]',
    workspaceTab: 'showcase',
    icon: (
      <HugeiconsIcon
        icon={Video01Icon}
        size={21}
        color="#158059"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'pitch-coach',
    label: 'Pitch Coach',
    description: 'Rehearse live delivery with pacing telemetry and speaker cues.',
    tileClass: 'bg-[#E6F6F9] group-hover:bg-[#D4EFF4]',
    workspaceTab: 'pitch_documents',
    icon: (
      <HugeiconsIcon
        icon={AudioWave01Icon}
        size={21}
        color="#0E7490"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'proposal-ai',
    label: 'Proposal AI',
    description: 'Draft tailored grant responses and submission answers quickly.',
    tileClass: 'bg-[#F6EBE9] group-hover:bg-[#EFE0DD]',
    workspaceTab: 'application',
    icon: (
      <HugeiconsIcon
        icon={NotebookPenIcon}
        size={21}
        color="#B85353"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'team-finder',
    label: 'Team Finder',
    description: 'Find teammates with complementary engineering, design, and pitch skills.',
    tileClass: 'bg-[#E8F6EE] group-hover:bg-[#D8EFE2]',
    badge: 'New',
    workspaceTab: 'team',
    icon: (
      <HugeiconsIcon
        icon={UserGroupIcon}
        size={21}
        color="#047857"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'build-log',
    label: 'Build Log',
    description: 'Track architecture decisions, milestones, and shipped deliverables.',
    tileClass: 'bg-[#F5EFEA] group-hover:bg-[#EDE3DB]',
    workspaceTab: 'build',
    icon: (
      <HugeiconsIcon
        icon={CubeIcon}
        size={21}
        color="#8C6239"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'reusable-vault',
    label: 'Reusable Vault',
    description: 'Store founder bios, problem statements, and copy snippets to reuse anywhere.',
    tileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    modalAction: 'vault',
    icon: (
      <HugeiconsIcon
        icon={ShapesIcon}
        size={20}
        color="#18181B"
        strokeWidth={1.7}
      />
    ),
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

export type ToolsConnectorVariant = 'gold-pin' | 'solid' | 'ring' | 'dashed' | 'none';

export const TOOLS_CONNECTOR_OPTIONS: ReadonlyArray<{
  id: ToolsConnectorVariant;
  label: string;
}> = [
    { id: 'gold-pin', label: 'Gold + Ink' },
    { id: 'solid', label: 'Coral Pin' },
    { id: 'ring', label: 'Halo Nodes' },
    { id: 'dashed', label: 'Dashed' },
    { id: 'none', label: 'Off' },
  ];

const CoralNodeLine: React.FC<{
  variant: Exclude<ToolsConnectorVariant, 'none'>;
  isDarkSurface: boolean;
  className?: string;
  svgClassName?: string;
}> = ({ variant, isDarkSurface, className = '', svgClassName }) => {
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

/**
 * Animated orange 5-arm asterisk that rolls smoothly into place and spins continuously.
 */
const RollingAsterisk: React.FC<{ className?: string }> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.span
      data-tools-asterisk
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      initial={shouldReduceMotion ? false : { x: 24, rotate: 140, opacity: 0 }}
      whileInView={{ x: 0, rotate: 0, opacity: 1 }}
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
          fill="#F26939"
        />
      </motion.svg>
    </motion.span>
  );
};

interface DiscoverToolsSectionProps {
  headerPositionVariant?: 'wide-left' | 'flush';
  sectionBreakVariant?: ToolsBreakVariant;
  connectorVariant?: ToolsConnectorVariant;
  asteriskPlacement?: ToolsAsteriskPlacement;
}

/**
 * Magnific-style centered quick-launch tool bar placed right after the
 * Hackathons showcase, giving instant access to Rally workspace tools.
 */
export const DiscoverToolsSection: React.FC<DiscoverToolsSectionProps> = ({
  headerPositionVariant = 'wide-left',
  sectionBreakVariant = 'soft-card',
  connectorVariant = 'solid',
  asteriskPlacement = 'right-1',
}) => {
  const isDarkSurface = sectionBreakVariant === 'dark-studio';
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const [showAllTools, setShowAllTools] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);

  const launchTool = (tool: ToolItem) => {
    if (tool.modalAction === 'vault') {
      setVaultModalOpen(true);
      return;
    }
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
      className={SECTION_CONTAINER_CLASSES[sectionBreakVariant]}
    >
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
            svgClassName="w-[54px] h-auto"
          />
        </div>
      )}

      <div
        data-tools-header-row
        data-position-variant={headerPositionVariant}
        data-connector-variant={connectorVariant}
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-7 ${connectorVariant !== 'none'
            ? 'lg:gap-3 xl:gap-4 pt-2 pb-2 sm:pt-3 sm:pb-3'
            : headerPositionVariant === 'flush'
              ? 'lg:gap-10 xl:gap-16 pt-2 pb-4 sm:pt-3 sm:pb-6'
              : 'lg:gap-14 xl:gap-24 pt-2 pb-2 sm:pt-3 sm:pb-3'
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
          className={`text-[34px] sm:text-[46px] lg:text-[48px] xl:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.0] ${isDarkSurface ? 'text-white' : 'text-[#09090B]'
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
              <RollingAsterisk className="ms-3 sm:ms-3.5 w-[32px] h-[32px] sm:w-[40px] sm:h-[40px] xl:w-[46px] xl:h-[46px] -my-1" />
            )}
          </span>
          <span className="mt-2 sm:mt-2.5 flex items-center">
            <span
              data-swarm-text
              data-swarm-beat="6.22"
              className="inline-block"
            >
              big ideas
            </span>
            <span
              data-swarm-media
              data-swarm-beat="6.3"
              className="inline-block shrink-0 select-none align-middle ms-4 sm:ms-5 w-[48px] h-[48px] sm:w-[62px] sm:h-[62px] xl:w-[72px] xl:h-[72px] -my-1.5 sm:-my-2 translate-y-0.5"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 1083 1072"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full"
              >
                <path
                  d="M416.206 0.105998C416.815 0.0704025 417.424 0.0355957 418.033 0C466.532 0.551338 511.047 27.6334 531.115 71.7491C551.523 116.619 545.749 161.669 523.252 204.004C514.396 220.676 495.678 233.884 513.881 252.548C517.502 256.21 520.062 256.067 525.063 256.509C538.4 256.985 551.879 256.517 565.247 256.354L632.135 255.795L832.579 253.608C828.086 333.06 825.468 412.606 824.724 492.18C824.344 516.294 823.087 541.738 825.373 565.571C825.009 571.544 837.784 583.361 843.155 579.952C876.915 558.539 903.746 540.354 946.303 539.096C984.438 537.965 1014.66 552.085 1043.3 578.148C1095.14 625.333 1093.84 694.151 1046.97 744.467C1004.85 789.033 934.272 796.92 879.075 771.742C872.003 768.562 865.177 764.86 858.651 760.668C850.63 755.447 838.298 743.771 829.771 753.232C826.812 756.507 826.559 759.418 826.527 763.776C826.29 801.152 828.086 838.488 828.908 875.831L832.769 1027.87C833.204 1042.6 832.927 1057.24 833.599 1071.92C786.771 1071.9 739.943 1071.53 693.123 1070.8C645.369 1070.69 597.623 1069.93 549.893 1068.53C576.029 1017.66 580.901 966.11 556.079 913.436C535.893 869.883 499.194 836.17 454.098 819.717C420.634 809.426 384.543 811.894 352.79 826.638C314.893 844.341 285.576 876.369 271.284 915.683C252.29 966.656 259.268 1016.16 281.279 1064.56C205.196 1063.1 129.097 1062.72 53.0036 1063.44C35.2041 1063.73 17.8556 1063.52 0 1064.2C0.0640723 1052.86 1.38744 1041.32 1.62633 1029.94C2.00048 1012.12 3.28191 994.302 3.83088 976.496C5.60434 915.912 6.68566 855.312 7.07484 794.705C57.8399 823.672 112.433 833.749 166.487 806.222C247.193 765.129 285.155 676.859 242.741 593.352C222.841 554.212 188.111 524.652 146.291 511.276C97.7529 495.683 50.6163 503.525 5.94923 526.266C6.19365 436.022 3.73279 346.016 4.53014 255.404C29.1497 256.95 56.6636 256.867 81.3259 256.924L180.204 257.094L272.93 257.274C288.052 257.236 303.037 257.238 318.212 256.841C329.348 258.512 332.237 239.205 327.526 232.662C304.233 200.651 284.01 161.75 289.843 120.727C298.794 57.771 352.785 4.86791 416.206 0.105998Z"
                  fill="#E65E5D"
                />
              </svg>
            </span>
          </span>
        </h2>
        {asteriskPlacement === 'right-title' && (
          <RollingAsterisk className="w-[42px] h-[42px] sm:w-[54px] sm:h-[54px] xl:w-[62px] xl:h-[62px]" />
        )}
      </div>

      {connectorVariant !== 'none' && (
        <div
          data-tools-connector
          data-swarm-quiet
          data-swarm-beat="6.36"
          className="hidden lg:flex flex-1 items-center justify-center min-w-[32px] px-0.5 xl:px-1"
        >
          <CoralNodeLine
            variant={connectorVariant}
            isDarkSurface={isDarkSurface}
            className={
              connectorVariant === 'solid' || connectorVariant === 'gold-pin'
                ? 'w-full justify-center'
                : 'w-full'
            }
          />
        </div>
      )}

      <div className={asteriskPlacement === 'right-copy' ? 'flex items-center gap-3.5 sm:gap-4 lg:shrink-0' : 'lg:shrink-0'}>
        <p
          data-swarm-text
          data-swarm-beat="6.45"
          className={`text-[16px] sm:text-[18px] lg:text-[19px] xl:text-[21px] leading-[1.5] font-medium tracking-[-0.015em] text-start ${asteriskPlacement === 'right-copy'
              ? 'lg:max-w-[390px] xl:max-w-[445px]'
              : 'lg:max-w-[445px] xl:max-w-[520px]'
            } ${isDarkSurface ? 'text-[#D4D4D8]' : 'text-[#18181B]'}`}
        >
          There&apos;s quite a bit between having an idea and making it happen. Because having a good idea is only half the work. We&apos;ve put together a few tools to make that part a whole lot easier.
        </p>
        {asteriskPlacement === 'right-copy' && (
          <RollingAsterisk className="w-[38px] h-[38px] sm:w-[46px] sm:h-[46px] xl:w-[54px] xl:h-[54px]" />
        )}
      </div>
    </div>

          {/* Centered horizontal Magnific-inspired tool row */ }
  <div className="flex flex-wrap items-start justify-center gap-4 sm:gap-7">
    {DISCOVER_TOOLS.map((tool, idx) => (
      <button
        key={tool.id}
        type="button"
        data-tool-id={tool.id}
        onClick={() => launchTool(tool)}
        title={tool.description}
        className={`group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 rounded-xl p-1 ${isDarkSurface ? 'focus-visible:ring-white' : 'focus-visible:ring-[#18181B]'
          }`}
      >
        <span
          data-swarm-pop
          data-swarm-beat={6.8 + idx * 0.12}
          className={`w-12 h-12 rounded-xl ${tool.tileClass} flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95`}
        >
          {tool.icon}
        </span>
        <span
          data-swarm-quiet
          data-swarm-beat={6.92 + idx * 0.12}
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
    ))}

    {/* All tools expander tile */}
    <button
      type="button"
      data-tool-id="all-tools"
      aria-expanded={showAllTools}
      onClick={() => setShowAllTools((prev) => !prev)}
      className={`group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 rounded-xl p-1 ${isDarkSurface ? 'focus-visible:ring-white' : 'focus-visible:ring-[#18181B]'
        }`}
    >
      <span
        data-swarm-pop
        data-swarm-beat={6.8 + DISCOVER_TOOLS.length * 0.12}
        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95 ${showAllTools
            ? isDarkSurface
              ? 'bg-white/15'
              : 'bg-[#EDEDEF]'
            : isDarkSurface
              ? 'bg-white/[0.06] group-hover:bg-white/15'
              : 'bg-transparent group-hover:bg-[#F4F4F6]'
          }`}
      >
        <HugeiconsIcon
          icon={ALL_TOOLS_GRID_ICON}
          size={20}
          color={isDarkSurface ? '#F4F4F5' : '#18181B'}
          strokeWidth={1.5}
        />
      </span>
      <span
        data-swarm-quiet
        data-swarm-beat={6.92 + DISCOVER_TOOLS.length * 0.12}
        className={`text-[12px] leading-4 font-medium ${isDarkSurface ? 'text-[#F4F4F5]' : 'text-[#18181B]'
          }`}
      >
        All tools
      </span>
    </button>
  </div>

  {/* Expanded tools index when "All tools" is toggled */ }
  {
    showAllTools && (
      <div
        data-all-tools-drawer
        className={`max-w-5xl mx-auto rounded-2xl border p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${isDarkSurface
            ? 'bg-white/[0.04] border-white/10'
            : 'bg-[#FAFAFC] border-[#E4E4E7]'
          }`}
      >
        {[
          ...DISCOVER_TOOLS,
          {
            id: 'calendar-sync',
            label: 'Calendar Sync',
            description: 'Subscribe to deadline feeds and reminder checkpoints across tools.',
            tileClass: 'bg-[#FEF3C7] group-hover:bg-[#FDE68A]',
            modalAction: 'calendar' as const,
            icon: (
              <HugeiconsIcon
                icon={Calendar03Icon}
                size={20}
                color="#B45309"
                strokeWidth={1.65}
              />
            ),
          },
        ].map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => launchTool(tool)}
            className="group flex items-start gap-3 rounded-xl bg-white border border-black/[0.06] p-3 text-start hover:border-black/20 transition-colors"
          >
            <span
              className={`w-10 h-10 rounded-lg ${tool.tileClass} flex items-center justify-center flex-shrink-0`}
            >
              {tool.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#18181B]">
                <span className="truncate">{tool.label}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#18181B] flex-shrink-0 transition-colors"
                />
              </span>
              <span className="block text-[11px] leading-snug text-[#63636B] mt-0.5 line-clamp-2">
                {tool.description}
              </span>
            </span>
          </button>
        ))}
      </div>
    )
  }

          <ReusableVaultModal
            isOpen={vaultModalOpen}
            onClose={() => setVaultModalOpen(false)}
          />
          <CalendarSyncModal
            isOpen={calendarModalOpen}
            onClose={() => setCalendarModalOpen(false)}
          />
      </section >
    );
  };
