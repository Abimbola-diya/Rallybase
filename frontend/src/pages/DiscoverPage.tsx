import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { LayoutGroup } from 'framer-motion';
import { ArrowRight, GripHorizontal, SlidersHorizontal, X } from 'lucide-react';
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
  EXPLAINER_HIGHLIGHTS_OPTIONS,
  ExplainerHighlightsThumb,
  MARQUEE_HOVER_OPTIONS,
  MarqueeHoverThumb,
  type ExplainerHighlightsStyle,
  type MarqueeHoverVariant,
} from '../components/discovery/DiscoverToolsSection';
import { HackathonSectionHeader, type PlanarCategory } from '../components/discovery/HackathonSectionHeader';
import {
  SPACES_HUB_DIRECTIONS,
  SpacesDirectionThumb,
  WorkspaceSpacesHub,
  type SpacesHubDirection,
} from '../components/workspace/WorkspaceSpacesHub';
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
  const [marqueeHover, setMarqueeHover] = useState<MarqueeHoverVariant>('head-peek');
  const [highlightsStyle, setHighlightsStyle] = useState<ExplainerHighlightsStyle>('pills-white');
  const [spacesDirection, setSpacesDirection] = useState<SpacesHubDirection>('clean-launcher');
  const [isHoverControlsOpen, setIsHoverControlsOpen] = useState(true);
  const [dockOffset, setDockOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const dockRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLButtonElement | null>(null);
  const didDragDockRef = useRef(false);
  const [heroGreeting] = useState<string>(() => pickDiscoverGreeting());

  const startDockDrag = (e: React.PointerEvent<HTMLElement>, el: HTMLElement | null) => {
    if (e.button !== 0 || !el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origDx = dockOffset.dx;
    const origDy = dockOffset.dy;
    const minDx = 12 - rect.left + origDx;
    const maxDx = window.innerWidth - 12 - rect.right + origDx;
    const minDy = 12 - rect.top + origDy;
    const maxDy = window.innerHeight - 12 - rect.bottom + origDy;
    didDragDockRef.current = false;

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        didDragDockRef.current = true;
      }
      const nextDx = Math.min(maxDx, Math.max(minDx, origDx + deltaX));
      const nextDy = Math.min(maxDy, Math.max(minDy, origDy + deltaY));
      setDockOffset({ dx: nextDx, dy: nextDy });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };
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
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-3 sm:pt-5 space-y-8 sm:space-y-10 min-w-0">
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
        treeLineColor="subtle"
        toolTileColorStyle="vivid-white"
        explainerBackdropMode="plain"
        explainerTopBorder="marquee-ledge"
        marqueeBoxSize="wide"
        marqueeHover={marqueeHover}
        explainerHighlightsStyle={highlightsStyle}
        explainerTheme="blush-plum"
      />

      {/* Spaces Hub after Tools section on Home */}
      <div
        id="home-spaces-hub"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-24 min-w-0"
      >
        <WorkspaceSpacesHub
          dockPlacement="none"
          direction={spacesDirection}
          onDirectionChange={setSpacesDirection}
        />
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          isHoverControlsOpen ? (
            <div
              ref={dockRef}
              data-marquee-hover-toggle
              data-spaces-direction-dock
              style={{
                left: '50%',
                bottom: 20,
                transform: `translate(calc(-50% + ${dockOffset.dx}px), ${dockOffset.dy}px)`,
              }}
              className="fixed z-[9999] flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-3 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.26)] border border-white/10 select-none w-max max-w-[min(94vw,760px)]"
            >
              {/* Drag handle bar */}
              <div
                data-visual-dock-drag
                onPointerDown={(e) => startDockDrag(e, dockRef.current)}
                onDoubleClick={() => setDockOffset({ dx: 0, dy: 0 })}
                title="Drag to move · Double-click to center"
                className="flex items-center justify-between gap-2 pb-1 border-b border-white/10 cursor-grab active:cursor-grabbing touch-none"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">
                  <GripHorizontal className="w-3.5 h-3.5 text-white/50" aria-hidden="true" />
                  <span>Visual Controls</span>
                  <span className="hidden sm:inline text-white/35 normal-case font-normal">
                    · drag to move
                  </span>
                </div>
                <button
                  type="button"
                  data-hover-controls-close
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setIsHoverControlsOpen(false)}
                  aria-label="Collapse visual controls"
                  title="Collapse visual controls"
                  className="rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[52px]">
                  Hover
                </span>
                {MARQUEE_HOVER_OPTIONS.map((opt) => {
                  const isActive = marqueeHover === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-marquee-hover-choice={opt.id}
                      onClick={() => setMarqueeHover(opt.id)}
                      aria-pressed={isActive}
                      title={opt.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <MarqueeHoverThumb variant={opt.id} isActive={isActive} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[52px]">
                  Tags
                </span>
                {EXPLAINER_HIGHLIGHTS_OPTIONS.map((opt) => {
                  const isActive = highlightsStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-explainer-highlights-choice={opt.id}
                      onClick={() => setHighlightsStyle(opt.id)}
                      aria-pressed={isActive}
                      title={opt.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <ExplainerHighlightsThumb variant={opt.id} isActive={isActive} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[52px]">
                  Spaces
                </span>
                {SPACES_HUB_DIRECTIONS.map((opt) => {
                  const isActive = spacesDirection === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-spaces-direction-choice={opt.id}
                      onClick={() => setSpacesDirection(opt.id)}
                      aria-pressed={isActive}
                      title={opt.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <SpacesDirectionThumb variant={opt.id} isActive={isActive} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              ref={pillRef}
              type="button"
              data-hover-controls-open
              onPointerDown={(e) => startDockDrag(e, pillRef.current)}
              onClick={() => {
                if (didDragDockRef.current) {
                  didDragDockRef.current = false;
                  return;
                }
                setIsHoverControlsOpen(true);
              }}
              aria-label="Open visual controls (drag to move)"
              title="Click to open · Drag to move"
              style={{
                left: '50%',
                bottom: 20,
                transform: `translate(calc(-50% + ${dockOffset.dx}px), ${dockOffset.dy}px)`,
              }}
              className="fixed z-[9999] inline-flex items-center gap-1.5 rounded-full bg-[#18181B] text-white px-3.5 py-1.5 text-[11px] font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 hover:bg-[#27272A] transition-colors cursor-grab active:cursor-grabbing touch-none select-none"
            >
              <GripHorizontal className="w-3.5 h-3.5 text-white/55" aria-hidden="true" />
              <SlidersHorizontal className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
              <span>Visual Controls</span>
            </button>
          ),
          document.body
        )}
    </div >
  );
};
