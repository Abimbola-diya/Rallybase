import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  FolderKanban,
  Lightbulb,
  Presentation,
  FileText,
  Code2,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import type { OpportunityType, WorkspaceSectionId } from '../types';

type RecentToolKind = 'all' | 'application' | 'idea' | 'pitch' | 'notes';

interface RecentActivityEntry {
  id: string;
  title: string;
  subtitle: string;
  toolLabel: string;
  kind: Exclude<RecentToolKind, 'all'>;
  opportunityType: OpportunityType;
  to: string;
  updatedAt: string;
  icon: typeof FolderKanban;
  badgeStyle: string;
}

const FILTER_TABS: Array<{ id: RecentToolKind; label: string }> = [
  { id: 'all', label: 'All Activity' },
  { id: 'application', label: 'Workspaces' },
  { id: 'idea', label: 'Idea Lab' },
  { id: 'pitch', label: 'Pitch & Slides' },
  { id: 'notes', label: 'Notes & Build' },
];

function buildWorkspaceLink(opportunityId: string, tab: WorkspaceSectionId): string {
  return tab === 'overview'
    ? `/workspaces/${opportunityId}`
    : `/workspaces/${opportunityId}?tab=${tab}`;
}

export const RecentsPage: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const [activeFilter, setActiveFilter] = useState<RecentToolKind>('all');

  const entries = useMemo<RecentActivityEntry[]>(() => {
    const items: RecentActivityEntry[] = [];

    Object.values(savedWorkspaces).forEach((ws) => {
      const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
      if (!opp) return;

      const oppBadge = CATEGORY_THEMES[opp.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';

      if (ws.slideDeck && ws.slideDeck.slides.length > 0) {
        items.push({
          id: `${ws.id}-pitch`,
          title: ws.slideDeck.title || `${opp.title} Pitch Deck`,
          subtitle: `${opp.title} · ${ws.slideDeck.slides.length} slides (${ws.slideDeck.targetTimeMinutes}m)`,
          toolLabel: 'Pitch & Slides',
          kind: 'pitch',
          opportunityType: opp.type,
          to: buildWorkspaceLink(ws.opportunityId, 'pitch_documents'),
          updatedAt: ws.savedAt,
          icon: Presentation,
          badgeStyle: 'bg-[#FFE4F1] text-[#9D174D]',
        });
      }

      if (ws.selectedIdeaId) {
        const idea = opp.researchedIdeas?.find((r) => r.id === ws.selectedIdeaId);
        items.push({
          id: `${ws.id}-idea`,
          title: idea?.title || 'Selected Project Concept',
          subtitle: `${opp.title} · Idea Lab`,
          toolLabel: 'Idea Lab',
          kind: 'idea',
          opportunityType: opp.type,
          to: buildWorkspaceLink(ws.opportunityId, 'ideas'),
          updatedAt: ws.savedAt,
          icon: Lightbulb,
          badgeStyle: 'bg-[#FEF3C7] text-[#92400E]',
        });
      }

      if (ws.notes && ws.notes.trim().length > 0) {
        items.push({
          id: `${ws.id}-notes`,
          title: `${opp.title} Scratchpad`,
          subtitle: ws.notes.trim().slice(0, 72) + (ws.notes.trim().length > 72 ? '…' : ''),
          toolLabel: 'Notes',
          kind: 'notes',
          opportunityType: opp.type,
          to: buildWorkspaceLink(ws.opportunityId, 'notes'),
          updatedAt: ws.savedAt,
          icon: FileText,
          badgeStyle: 'bg-[#E0F2FE] text-[#075985]',
        });
      }

      if (ws.githubRepoUrl) {
        items.push({
          id: `${ws.id}-build`,
          title: `${opp.title} Repository`,
          subtitle: ws.githubRepoUrl.replace(/^https?:\/\//, ''),
          toolLabel: 'Build Space',
          kind: 'notes',
          opportunityType: opp.type,
          to: buildWorkspaceLink(ws.opportunityId, 'build'),
          updatedAt: ws.savedAt,
          icon: Code2,
          badgeStyle: 'bg-[#DCFCE7] text-[#166534]',
        });
      }

      items.push({
        id: `${ws.id}-workspace`,
        title: opp.title,
        subtitle: `Stage: ${ws.stage.charAt(0).toUpperCase() + ws.stage.slice(1)} · ${opp.organizerName || opp.format}`,
        toolLabel: 'Workspace',
        kind: 'application',
        opportunityType: opp.type,
        to: buildWorkspaceLink(ws.opportunityId, 'overview'),
        updatedAt: ws.savedAt,
        icon: FolderKanban,
        badgeStyle: oppBadge,
      });
    });

    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [savedWorkspaces, allOpportunities]);

  const filteredEntries = useMemo(
    () => (activeFilter === 'all' ? entries : entries.filter((e) => e.kind === activeFilter)),
    [entries, activeFilter]
  );

  return (
    <div className="space-y-7 sm:space-y-9 pb-16 min-w-0">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight flex items-center gap-2.5 flex-wrap">
          <span>Recents</span>
          <span className="text-sm font-medium text-[#63636B] font-mono tabular-nums">
            ({filteredEntries.length})
          </span>
        </h1>
        <p className="text-sm text-[#52525B] leading-relaxed max-w-[65ch]">
          Jump back into recent work across Idea Lab, pitch decks, notes, builds, and active workspaces.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter recent items by tool"
        className="flex items-center gap-1.5 flex-wrap"
      >
        {FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                isSelected
                  ? 'bg-[#18181B] text-white font-semibold'
                  : 'bg-white text-[#52525B] hover:text-[#18181B] hover:bg-[#EBECEF]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Entries List / Empty State */}
      {filteredEntries.length === 0 ? (
        <div className="surface-card p-10 sm:p-16 rounded-2xl text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[#F4F4F6] flex items-center justify-center text-[#52525B] mx-auto">
            <History aria-hidden="true" className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181B]">No recent cross-board activity yet</h2>
            <p className="text-sm text-[#52525B] max-w-sm mx-auto">
              Open a workspace, sketch an idea, or generate a pitch deck to see your recent surfaces here.
            </p>
          </div>
          <Link
            to="/discover"
            className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[40px]"
          >
            <Compass aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>Explore Home</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEntries.map((entry) => {
            const Icon = entry.icon;
            return (
              <Link
                key={entry.id}
                to={entry.to}
                className="surface-card p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-4 group hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl ${entry.badgeStyle} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon aria-hidden="true" className="w-[18px] h-[18px] stroke-[1.85]" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm font-semibold text-[#18181B] truncate">
                        {entry.title}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F4F4F6] text-[#52525B]">
                        {entry.toolLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#63636B] truncate">{entry.subtitle}</p>
                  </div>
                </div>

                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 text-[#63636B] group-hover:text-[#18181B] group-hover:translate-x-0.5 transition-all flex-shrink-0"
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
