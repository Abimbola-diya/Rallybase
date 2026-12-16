import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { LayoutGroup } from 'framer-motion';
import { ArrowRight, SlidersHorizontal, X } from 'lucide-react';
import { Opportunity, OpportunityType } from '../types';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { OpportunityGroupTabs } from '../components/discovery/OpportunityGroupTabs';
import {
  computeOpportunityGroupCounts,
  OpportunityGroupTab,
} from '../utils/opportunityGroups';
import { OpportunityCarousel } from '../components/discovery/OpportunityCarousel';
import { CursorRevealSection } from '../components/discovery/CursorRevealSection';
import {
  DiscoverToolsSection,
  EXPLAINER_BACKDROP_OPTIONS,
  EXPLAINER_TOP_BORDER_OPTIONS,
  ExplainerTopBorderThumb,
  TOOL_TILE_COLOR_OPTIONS,
  TREE_LINE_COLOR_OPTIONS,
  type ExplainerBackdropMode,
  type ExplainerTopBorderVariant,
  type ToolTileColorStyle,
  type TreeLineColor,
} from '../components/discovery/DiscoverToolsSection';
import { HackathonSectionHeader, type PlanarCategory } from '../components/discovery/HackathonSectionHeader';
import { pickDiscoverGreeting } from '../utils/discoverGreetings';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';

interface SectionConfig {
  type: OpportunityType;
  title: string;
  description: string;
}

const SECTIONS: SectionConfig[] = [
  {
    type: 'hackathon',
    title: 'Tech Hackathons',
    description: 'Sprint-based engineering competitions, prototype buildathons, and protocol bounties.',
  },
  {
    type: 'event',
    title: 'Tech Events & Conferences',
    description: 'Demo days, open source summits, and developer conferences with pitch competitions.',
  },
  {
    type: 'grant',
    title: 'Tech Grants & Ecosystem Funds',
    description: 'Non-dilutive micro-grants, public goods funding, and open-source project bounties.',
  },
  {
    type: 'venture_hub',
    title: 'Venture Hub Applications',
    description: 'Tier-1 accelerator cohorts, venture studios, and early-stage startup fellowships.',
  },
];

const VALID_GROUPS = new Set<OpportunityGroupTab>(['all', 'hackathon', 'event', 'grant', 'venture_hub']);

export const DiscoverPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredPlanar, setFeaturedPlanar] = useState<PlanarCategory>('hackathon');
  const [treeLineColor, setTreeLineColor] = useState<TreeLineColor>('subtle');
  const [toolTileColorStyle, setToolTileColorStyle] = useState<ToolTileColorStyle>('berry-mono');
  const [explainerBackdropMode, setExplainerBackdropMode] = useState<ExplainerBackdropMode>('black-half');
  const [explainerTopBorder, setExplainerTopBorder] = useState<ExplainerTopBorderVariant>('frieze-flush');
  const [isControlsOpen, setIsControlsOpen] = useState(true);
  const [heroGreeting] = useState<string>(() => pickDiscoverGreeting());
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const customOpportunities = useWorkspaceStore((state) => state.customOpportunities);
  const allOpportunities = useAllOpportunities();

  const rawGroup = searchParams.get('group') as OpportunityGroupTab | null;
  const activeGroup: OpportunityGroupTab =
    rawGroup && VALID_GROUPS.has(rawGroup) ? rawGroup : 'all';

  const handleSelectGroup = (group: OpportunityGroupTab) => {
    if (group === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ group });
    }
  };

  const customIds = useMemo(
    () => new Set(customOpportunities.map((c) => c.id)),
    [customOpportunities]
  );

  const sortSectionOpportunities = (items: Opportunity[]) => {
    return [...items].sort((a, b) => {
      if (selectedInterests.length > 0) {
        const aMatches = a.tags.some((tag) => selectedInterests.includes(tag));
        const bMatches = b.tags.some((tag) => selectedInterests.includes(tag));

        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
      }

      const aCustom = customIds.has(a.id);
      const bCustom = customIds.has(b.id);
      if (aCustom && !bCustom) return -1;
      if (!aCustom && bCustom) return 1;

      return new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime();
    });
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchFilteredOpportunities = useMemo(() => {
    if (!trimmedQuery) return allOpportunities;
    return allOpportunities.filter((opp) => {
      const haystack = [
        opp.title,
        opp.summary,
        opp.organizerName,
        opp.location,
        opp.prizePool,
        opp.format,
        ...opp.tags,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [allOpportunities, trimmedQuery]);

  const opportunitiesByType = useMemo(() => {
    const grouped: Record<OpportunityType, Opportunity[]> = {
      hackathon: [],
      event: [],
      grant: [],
      venture_hub: [],
    };

    searchFilteredOpportunities.forEach((opp) => {
      if (grouped[opp.type]) {
        grouped[opp.type].push(opp);
      }
    });

    return grouped;
  }, [searchFilteredOpportunities]);

  const groupCounts = useMemo(
    () => computeOpportunityGroupCounts(searchFilteredOpportunities),
    [searchFilteredOpportunities]
  );

  const baseSections =
    activeGroup === 'all'
      ? trimmedQuery
        ? SECTIONS
        : SECTIONS.filter((s) => s.type === 'hackathon')
      : SECTIONS.filter((s) => s.type === activeGroup);

  const visibleSections = trimmedQuery
    ? baseSections.filter((s) => (opportunitiesByType[s.type]?.length ?? 0) > 0)
    : baseSections;

  return (
    <div className="flex-1 flex flex-col w-full min-w-0">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-10 space-y-8 sm:space-y-10 min-w-0">
        {/* Page Header & Controls (Shares 6-cursor initial viewport pool with Sidebar + Section 0) */}
        <div data-initial-swarm className="relative space-y-4">
          <div className="pt-1 pb-0.5 text-center">
            <h1
              data-discover-greeting
              data-swarm-text
              data-swarm-beat="0.0"
              className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight"
            >
              {heroGreeting}
            </h1>
          </div>

          {/* Group Category Bento Cards */}
          <OpportunityGroupTabs
            activeGroup={activeGroup}
            onSelectGroup={handleSelectGroup}
            counts={groupCounts}
            idPrefix="discover-groups"
            layoutId="discover-group-active-pill"
            variant="cards"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            opportunities={allOpportunities}
          />
        </div>

        {/* Active Tab Panel */}
        <div
          id="discover-groups-panel"
          role="tabpanel"
          aria-labelledby={activeGroup === 'all' ? undefined : `discover-groups-tab-${activeGroup}`}
          className="space-y-10 sm:space-y-12"
        >
          <LayoutGroup>
            {visibleSections.length === 0 ? (
              <div className="surface-card p-10 rounded-2xl text-center space-y-3">
                <p className="text-sm font-semibold text-[#18181B]">
                  No opportunities match “{searchQuery.trim()}”
                </p>
                <p className="text-xs text-[#52525B]">
                  Try a different keyword, organizer, track tag, or reset your category filter.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="btn-tactile-secondary px-4 py-2 rounded-xl text-xs font-medium"
                    >
                      Clear search
                    </button>
                  )}
                  {activeGroup !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handleSelectGroup('all')}
                      className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-medium"
                    >
                      Show all groups
                    </button>
                  )}
                </div>
              </div>
            ) : (
              visibleSections.map((section, secIdx) => {
                const isFeaturedSection = section.type === 'hackathon' && activeGroup === 'all';
                const activeCategoryType: OpportunityType = isFeaturedSection
                  ? featuredPlanar
                  : section.type;
                const rawItems = opportunitiesByType[activeCategoryType] || [];
                const sortedItems = sortSectionOpportunities(rawItems);
                const isCarouselMode = activeGroup === 'all' && !trimmedQuery;
                const theme = CATEGORY_THEMES[section.type];
                const SectionIcon = theme.icon;
                const isFirstInitial = secIdx === 0 && activeGroup === 'all';
                const headerBeat = isFirstInitial ? 4.1 : 0.0;
                const cardBaseBeat = isFirstInitial ? 4.7 : 0.65;
                const categoryLabelMap: Record<OpportunityType, string> = {
                  hackathon: 'Hackathons',
                  event: 'Events',
                  grant: 'Grants',
                  venture_hub: 'Venture Hubs',
                };

                return (
                  <CursorRevealSection
                    key={`${section.type}-${activeGroup}`}
                    joinInitialViewport={isFirstInitial}
                    initialBeat={headerBeat}
                    className="space-y-5 min-w-0"
                  >
                    {/* Rail Header */}
                    {isFeaturedSection ? (
                      <HackathonSectionHeader
                        headerBeat={headerBeat}
                        activePlanar={featuredPlanar}
                        onSelectPlanar={setFeaturedPlanar}
                        colorSyncMode="match_bento"
                        headerPositionVariant="flush"
                      />
                    ) : (
                      <div data-cursor-header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div data-cursor-header-title className="flex items-start gap-3 min-w-0">
                          <div
                            data-swarm-pop
                            data-swarm-beat={headerBeat}
                            aria-hidden="true"
                            className={`w-9 h-9 rounded-xl ${theme.badgeClasses} flex items-center justify-center flex-shrink-0 mt-0.5`}
                          >
                            <SectionIcon className="w-4 h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-lg font-semibold tracking-tight text-[#18181B] flex items-center gap-2 flex-wrap">
                              <span data-swarm-text data-swarm-beat={headerBeat + 0.08}>{section.title}</span>
                              <span data-swarm-quiet data-swarm-beat={headerBeat + 0.25} className="text-xs font-medium text-[#63636B] font-mono tabular-nums">
                                ({rawItems.length})
                              </span>
                            </h2>
                            <p data-swarm-text data-swarm-beat={headerBeat + 0.24} className="text-[13px] text-[#52525B] mt-0.5 max-w-[65ch]">
                              {section.description}
                            </p>
                          </div>
                        </div>

                        {activeGroup === 'all' ? (
                          <button
                            type="button"
                            data-cursor-header-action
                            data-swarm-box="btn"
                            data-swarm-beat={headerBeat + 0.16}
                            onClick={() => handleSelectGroup(section.type)}
                            className="btn-tactile-secondary inline-flex items-center gap-1.5 ps-3.5 pe-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap self-start sm:self-auto min-h-[36px] group/rail"
                          >
                            <span data-swarm-text data-swarm-beat={headerBeat + 0.3}>View all {section.title.split(' ')[1] || ''}</span>
                            <ArrowRight
                              data-swarm-quiet
                              data-swarm-beat={headerBeat + 0.4}
                              aria-hidden="true"
                              className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75] rtl:-scale-x-100 transition-transform duration-150 group-hover/rail:translate-x-0.5"
                            />
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-cursor-header-action
                            data-swarm-box="btn"
                            data-swarm-beat={headerBeat + 0.16}
                            onClick={() => handleSelectGroup('all')}
                            className="btn-tactile-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap self-start sm:self-auto min-h-[36px]"
                          >
                            <span data-swarm-text data-swarm-beat={headerBeat + 0.3}>Show all groups</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* 3-up Scrollable Carousel / Filtered Grid */}
                    <OpportunityCarousel
                      key={isFeaturedSection ? `featured-${featuredPlanar}` : section.type}
                      opportunities={sortedItems}
                      selectedInterests={selectedInterests}
                      cardBaseBeat={cardBaseBeat}
                      categoryLabel={categoryLabelMap[activeCategoryType]}
                      mode={isCarouselMode ? 'carousel' : 'grid'}
                      cardStyle="bento_ticket"
                      colorSyncMode="match_bento"
                      bentoVector="mix_alternating"
                      layoutRhythm="full_prize_rows"
                      heroStyle="rounded_inset"
                      borderStyle="hairline_1px"
                      footerStyle="match_solid"
                      accentBarColorMode="category_theme"
                    />
                  </CursorRevealSection>
                );
              })
            )}
          </LayoutGroup>
        </div>
      </div>

      <DiscoverToolsSection
        headerPositionVariant="flush"
        sectionBreakVariant="none"
        connectorVariant="spin-hub"
        asteriskPlacement="off"
        asteriskColor="orange"
        puzzleVariant="flat-black"
        toolsArrangement="radial-arc"
        rightCopyDesign="blueprint-spec"
        specMarkStyle="equal"
        treeLineColor={treeLineColor}
        toolTileColorStyle={toolTileColorStyle}
        explainerBackdropMode={explainerBackdropMode}
        explainerTopBorder={explainerTopBorder}
      />

      {typeof document !== 'undefined' &&
        createPortal(
          isControlsOpen ? (
            <div
              data-tools-line-toggle
              style={{ right: 20, bottom: 20 }}
              className="fixed z-[9999] flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 select-none max-w-[min(92vw,760px)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 flex-1 min-w-0">
                  <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[46px]">
                    Tiles
                  </span>
                  {TOOL_TILE_COLOR_OPTIONS.map((opt) => {
                    const isActive = toolTileColorStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-tool-tile-choice={opt.id}
                        onClick={() => setToolTileColorStyle(opt.id)}
                        aria-pressed={isActive}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-white text-[#18181B]'
                            : 'text-white/75 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{ background: opt.swatch }}
                          className={`w-2 h-2 rounded-full shrink-0 border ${
                            isActive ? 'border-[#18181B]/25' : 'border-white/30'
                          }`}
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  data-controls-close
                  onClick={() => setIsControlsOpen(false)}
                  aria-label="Close style controls"
                  title="Close style controls"
                  className="ms-0.5 rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/10">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[46px]">
                  Lines
                </span>
                {TREE_LINE_COLOR_OPTIONS.map((opt) => {
                  const isActive = treeLineColor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-tree-line-choice={opt.id}
                      onClick={() => setTreeLineColor(opt.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ background: opt.swatch }}
                        className={`w-2 h-2 rounded-full shrink-0 border ${
                          isActive ? 'border-[#18181B]/25' : 'border-white/30'
                        }`}
                      />
                      {opt.label}
                    </button>
                );
              })}
            </div>

              <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/10">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[46px]">
                  Bg
                </span>
                {EXPLAINER_BACKDROP_OPTIONS.map((opt) => {
                  const isActive = explainerBackdropMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-explainer-bg-choice={opt.id}
                      onClick={() => setExplainerBackdropMode(opt.id)}
                      aria-pressed={isActive}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/10">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[46px]">
                  Top
                </span>
                {EXPLAINER_TOP_BORDER_OPTIONS.map((opt) => {
                  const isActive = explainerTopBorder === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-explainer-top-choice={opt.id}
                      onClick={() => setExplainerTopBorder(opt.id)}
                      aria-pressed={isActive}
                      title={opt.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <ExplainerTopBorderThumb variant={opt.id} isActive={isActive} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
  ) : (
    <button
      type="button"
      data-controls-open
      onClick={() => setIsControlsOpen(true)}
      aria-label="Open style controls"
      style={{ right: 20, bottom: 20 }}
      className="fixed z-[9999] inline-flex items-center gap-1.5 rounded-full bg-[#18181B] text-white px-3 py-1.5 text-[11px] font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 hover:bg-[#27272A] transition-colors cursor-pointer"
    >
      <SlidersHorizontal className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
      Style
    </button>
  ),
    document.body
        )}
    </div >
  );
};
