import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Layers } from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { buildWorkAssets, SpaceScope, WorkToolLabel } from '../utils/workAssets';

type ScopeFilter = 'all' | SpaceScope;
type ToolFilter = 'all' | WorkToolLabel;

const SCOPE_TABS: ReadonlyArray<{ id: ScopeFilter; label: string }> = [
  { id: 'all', label: 'All Spaces' },
  { id: 'solo', label: 'Solo Space' },
  { id: 'team', label: 'Team Space' },
];

const TOOL_TABS: ReadonlyArray<{ id: ToolFilter; label: string }> = [
  { id: 'all', label: 'All Tools' },
  { id: 'Idea Lab', label: 'Idea Lab' },
  { id: 'GitHub Repo', label: 'GitHub Repo' },
  { id: 'Slide Deck', label: 'Slide Deck' },
  { id: 'Proposal AI', label: 'Proposal AI' },
];

export const MyWorkPage: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [toolFilter, setToolFilter] = useState<ToolFilter>('all');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector('[data-main-surface]')?.scrollTo(0, 0);
  }, []);

  const allAssets = useMemo(
    () => buildWorkAssets(savedWorkspaces, allOpportunities),
    [savedWorkspaces, allOpportunities]
  );

  const filteredAssets = useMemo(
    () =>
      allAssets.filter((asset) => {
        if (scopeFilter !== 'all' && asset.scope !== scopeFilter) return false;
        if (toolFilter !== 'all' && asset.toolLabel !== toolFilter) return false;
        return true;
      }),
    [allAssets, scopeFilter, toolFilter]
  );

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 min-w-0">
      {/* Header */}
      <div className="space-y-3">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight flex items-center gap-2.5 flex-wrap">
            <span>My work</span>
            <span className="text-sm font-medium text-[#63636B] font-mono tabular-nums">
              ({filteredAssets.length})
            </span>
          </h1>
          <p className="text-sm text-[#52525B] leading-relaxed max-w-[65ch]">
            Jump directly into active Idea Lab notes, connected GitHub repos, slide decks, and submission checklists across your Spaces.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter work by space type"
          className="flex items-center gap-1.5 flex-wrap"
        >
          {SCOPE_TABS.map((tab) => {
            const isSelected = scopeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setScopeFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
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

        <div
          role="tablist"
          aria-label="Filter work by tool"
          className="flex items-center gap-1.5 flex-wrap"
        >
          {TOOL_TABS.map((tab) => {
            const isSelected = toolFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setToolFilter(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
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
      </div>

      {/* Deliverables Grid */}
      {filteredAssets.length === 0 ? (
        <div className="surface-card p-10 sm:p-16 rounded-2xl text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-[#F4F4F6] flex items-center justify-center text-[#52525B] mx-auto">
            <Layers aria-hidden="true" className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181B]">
              No matching deliverables found
            </h2>
            <p className="text-sm text-[#52525B] max-w-sm mx-auto">
              Clear your filters or create a Space on Home to start tracking Idea Lab notes, repos, and submission decks.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {(scopeFilter !== 'all' || toolFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setScopeFilter('all');
                  setToolFilter('all');
                }}
                className="px-4 py-2 rounded-xl border border-[#E4E4E7] bg-white text-xs font-semibold text-[#18181B] hover:bg-[#F4F4F6] cursor-pointer"
              >
                Reset filters
              </button>
            )}
            <Link
              to="/discover"
              className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[40px]"
            >
              <Compass aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>Go to Home</span>
            </Link>
          </div>
        </div>
      ) : (
        <div
          data-my-work-grid
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
        >
          {filteredAssets.map((asset) => (
            <Link
              key={asset.id}
              to={`/workspaces/${asset.spaceId}?tab=${asset.section}`}
              className="rounded-xl p-4 flex flex-col justify-between gap-3 bg-white border border-[#18181B]/45 hover:-translate-y-0.5 hover:border-[#09090B] transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: asset.accentColor }}
                      className="w-2 h-2 rounded-full shrink-0"
                    />
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#52525B]">
                      {asset.toolLabel}
                    </span>
                  </div>
                  <p className="text-[13.5px] font-semibold text-[#18181B] truncate">
                    {asset.title}
                  </p>
                  <p className="text-[11.5px] text-[#71717A] truncate">{asset.spaceTitle}</p>
                </div>

                <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#F4F4F6] text-[10.5px] font-semibold text-[#18181B]">
                  {asset.statusLabel}
                </span>
              </div>

              <div className="pt-2 border-t border-[#F4F4F6] flex items-center justify-between text-[11px] text-[#71717A]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                      asset.scope === 'team'
                        ? 'bg-[#FBA1B9] text-[#09090B]'
                        : 'bg-[#FAECC4] text-[#09090B]'
                    }`}
                  >
                    {asset.scope}
                  </span>
                  <span className="font-mono">{asset.updatedLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                  Open
                  <ArrowRight
                    aria-hidden="true"
                    className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
