import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    fill: '#18181B',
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

interface DiscoverToolsSectionProps {
  headerPositionVariant?: 'wide-left' | 'flush';
}

/**
 * Magnific-style centered quick-launch tool bar placed right after the
 * Hackathons showcase, giving instant access to Rally workspace tools.
 */
  export const DiscoverToolsSection: React.FC<DiscoverToolsSectionProps> = ({
    headerPositionVariant = 'wide-left',
  }) => {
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
        data-initial-swarm
        aria-labelledby="discover-tools-heading"
        className="pt-4 sm:pt-6 space-y-6 sm:space-y-7"
      >
        <div
          data-tools-header-row
          data-position-variant={headerPositionVariant}
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-7 ${headerPositionVariant === 'flush'
              ? 'lg:gap-10 xl:gap-16 pt-5 pb-4 sm:pt-7 sm:pb-6'
              : 'lg:gap-14 xl:gap-24 pt-2 pb-2 sm:pt-3 sm:pb-3'
            }`}
        >
            <div
              className={
                headerPositionVariant === 'flush'
                  ? 'shrink-0'
                  : 'shrink-0 lg:-ms-4 xl:-ms-7'
              }
            >
              <h2
                id="discover-tools-heading"
                className="text-[34px] sm:text-[46px] lg:text-[48px] xl:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.0] text-[#09090B]"
              >
                <span
                  data-swarm-text
                  data-swarm-beat="6.1"
                  className="block"
                >
                  Tools behind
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
            </div>

            <p
              data-swarm-text
              data-swarm-beat="6.45"
              className="text-[16px] sm:text-[18px] lg:text-[19px] xl:text-[21px] leading-[1.5] font-medium tracking-[-0.015em] text-[#18181B] lg:max-w-[445px] xl:max-w-[520px] text-start"
            >
              There&apos;s quite a bit between having an idea and making it happen. Because having a good idea is only half the work. We&apos;ve put together a few tools to make that part a whole lot easier.
            </p>
          </div>

          {/* Centered horizontal Magnific-inspired tool row */}
          <div className="flex flex-wrap items-start justify-center gap-4 sm:gap-7">
            {DISCOVER_TOOLS.map((tool, idx) => (
              <button
                key={tool.id}
                type="button"
                data-tool-id={tool.id}
                onClick={() => launchTool(tool)}
                title={tool.description}
                className="group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded-xl p-1"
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
                  className="inline-flex items-center gap-1 text-[12px] leading-4 font-medium text-[#18181B]"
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
              className="group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded-xl p-1"
            >
              <span
                data-swarm-pop
                data-swarm-beat={6.8 + DISCOVER_TOOLS.length * 0.12}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95 ${showAllTools ? 'bg-[#EDEDEF]' : 'bg-transparent group-hover:bg-[#F4F4F6]'
                  }`}
              >
                <HugeiconsIcon
                  icon={ALL_TOOLS_GRID_ICON}
                  size={20}
                  color="#18181B"
                  strokeWidth={1.5}
                />
              </span>
              <span
                data-swarm-quiet
                data-swarm-beat={6.92 + DISCOVER_TOOLS.length * 0.12}
                className="text-[12px] leading-4 font-medium text-[#18181B]"
              >
                All tools
              </span>
            </button>
          </div>

          {/* Expanded tools index when "All tools" is toggled */}
          {showAllTools && (
            <div
              data-all-tools-drawer
              className="max-w-5xl mx-auto rounded-2xl bg-[#FAFAFC] border border-[#E4E4E7] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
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
          )}

          <ReusableVaultModal
            isOpen={vaultModalOpen}
            onClose={() => setVaultModalOpen(false)}
          />
          <CalendarSyncModal
            isOpen={calendarModalOpen}
            onClose={() => setCalendarModalOpen(false)}
          />
      </section>
    );
  };
