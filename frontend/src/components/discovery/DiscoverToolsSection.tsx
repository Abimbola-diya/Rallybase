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
 * Hugeicons BlockGameIcon tweaked so the detached top-left away block (key "3")
 * renders in a darker shade than the three clustered L-blocks.
 */
const IDEA_LAB_BLOCK_GAME_ICON: IconSvgElement = BlockGameIcon.map(([tag, attrs]) => {
  const isAwayBlock = attrs.key === '3';
  if (isAwayBlock) {
    return [
      tag,
      {
        ...attrs,
        fill: '#5B21B6',
        fillOpacity: 0.3,
        'data-away-block': 'true',
      },
    ];
  }

  return [
    tag,
    {
      ...attrs,
      opacity: 1,
      fill: '#C4B5FD',
      fillOpacity: 0.25,
    },
  ];
});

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
        strokeWidth={1.6}
        primaryColor="#3B0764"
        secondaryColor="#7C3AED"
        disableSecondaryOpacity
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

/**
 * Magnific-style centered quick-launch tool bar placed right after the
 * Hackathons showcase, giving instant access to Rally workspace tools.
 */
export const DiscoverToolsSection: React.FC = () => {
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
      <div className="text-center max-w-4xl mx-auto space-y-2">
        <h2
          id="discover-tools-heading"
          data-swarm-text
          data-swarm-beat="6.1"
          className="text-2xl sm:text-[32px] sm:leading-[1.18] font-bold tracking-tight text-[#18181B]"
        >
          Tools for the work behind the big ideas.
        </h2>
        <p
          data-swarm-text
          data-swarm-beat="6.45"
          className="text-sm sm:text-[15px] leading-relaxed text-[#52525B] max-w-4xl mx-auto"
        >
          There&apos;s quite a bit between having an idea and making it happen. Because having a good idea is only half the work.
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
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95 ${
              showAllTools ? 'bg-[#EDEDEF]' : 'bg-transparent group-hover:bg-[#F4F4F6]'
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
