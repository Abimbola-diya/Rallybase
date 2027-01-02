import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutGroup } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  History,
} from 'lucide-react';
import { Opportunity, OpportunityType } from '../types';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { OpportunityGroupTabs } from '../components/discovery/OpportunityGroupTabs';
import {
  computeOpportunityGroupCounts,
  OpportunityGroupTab,
} from '../utils/opportunityGroups';
import { OpportunityCarousel } from '../components/discovery/OpportunityCarousel';
import { CursorRevealSection } from '../components/discovery/CursorRevealSection';
import { DiscoverCommunitySection } from '../components/discovery/DiscoverCommunitySection';
import { DiscoverOrganizerBanner } from '../components/discovery/DiscoverOrganizerBanner';
import { DiscoverToolsSection } from '../components/discovery/DiscoverToolsSection';
import { HackathonSectionHeader, type PlanarCategory } from '../components/discovery/HackathonSectionHeader';
import { CalendarSyncModal } from '../components/calendar/CalendarSyncModal';
import { SpacesMascotIllustration } from '../components/workspace/SpacesMascotIllustration';
import { WorkspaceSpacesHub } from '../components/workspace/WorkspaceSpacesHub';
import { pickDiscoverGreeting } from '../utils/discoverGreetings';
import { rankOpportunities } from '../utils/recommendationScoring';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { useLayoutShellStore } from '../store/useLayoutShellStore';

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
  const [isSpacesCalendarOpen, setIsSpacesCalendarOpen] = useState(false);
  const [heroGreeting] = useState<string>(() => pickDiscoverGreeting());
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const recommendationFormat = useWorkspaceStore((state) => state.recommendationFormat);
  const recommendationPriority = useWorkspaceStore((state) => state.recommendationPriority);
  const recommendationTypes = useWorkspaceStore((state) => state.recommendationTypes);
  const customOpportunities = useWorkspaceStore((state) => state.customOpportunities);
  const formatFilters = useLayoutShellStore((state) => state.formatFilters);
  const rewardFilters = useLayoutShellStore((state) => state.rewardFilters);
  const readinessFilters = useLayoutShellStore((state) => state.readinessFilters);
  const roleFilters = useLayoutShellStore((state) => state.roleFilters);
  const teamSetupFilters = useLayoutShellStore((state) => state.teamSetupFilters);
  const regionFilters = useLayoutShellStore((state) => state.regionFilters);
  const calendarPanelOpen = useLayoutShellStore((state) => state.calendarPanelOpen);
  const toggleCalendarPanel = useLayoutShellStore((state) => state.toggleCalendarPanel);
  const sectionPadClass = 'px-4 sm:px-6 lg:px-8';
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

  const sortSectionOpportunities = (items: Opportunity[]) =>
    rankOpportunities(
      items,
      {
        interests: selectedInterests,
        format: recommendationFormat,
        formats: formatFilters,
        priority: recommendationPriority,
        types: recommendationTypes,
        rewards: rewardFilters,
        readiness: readinessFilters,
        roles: roleFilters,
        teamSetups: teamSetupFilters,
        regions: regionFilters,
      },
      customIds
    );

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
      {/* Greeting, Search & Category Bento Cards */}
      <div className="w-full bg-white pt-3 sm:pt-5 pb-12 sm:pb-16 min-w-0">
        <div className={`w-full max-w-7xl mx-auto ${sectionPadClass} min-w-0`}>
          {/* Page Header & Controls (Shares 6-cursor initial viewport pool with Sidebar + Section 0) */}
          <div data-initial-swarm className="relative space-y-4">
            <div className="pt-1 pb-0.5 flex items-center justify-center relative">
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
        </div>
      </div>

      {/* Picks / Category Carousels */}
      <div className="w-full bg-white py-10 sm:py-14 min-w-0">
        <div className={`w-full max-w-7xl mx-auto ${sectionPadClass} min-w-0`}>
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
                  const isFundingGroup = isFeaturedSection && activeCategoryType === 'grant';
                  const rawItems = isFundingGroup
                    ? [
                      ...(opportunitiesByType.grant || []),
                      ...(opportunitiesByType.venture_hub || []),
                    ]
                    : opportunitiesByType[activeCategoryType] || [];
                  const sortedItems = sortSectionOpportunities(rawItems);
                  const isCarouselMode = activeGroup === 'all' && !trimmedQuery;
                  const theme = CATEGORY_THEMES[section.type];
                  const SectionIcon = theme.icon;
                  const isFirstInitial = secIdx === 0 && activeGroup === 'all';
                  const headerBeat = isFirstInitial ? 2.1 : 0.0;
                  const cardBaseBeat = isFirstInitial ? 2.45 : 0.65;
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
                        categoryLabel={
                          isFundingGroup
                            ? 'Funding'
                            : categoryLabelMap[activeCategoryType]
                        }
                        mode={isCarouselMode ? 'carousel' : 'grid'}
                        cardStyle="bento_ticket"
                        colorSyncMode="match_bento"
                        bentoVector="none"
                        layoutRhythm="full_prize_rows"
                        heroStyle="rounded_inset"
                        borderStyle="borderless"
                        cornerStyle="square"
                        bentoVariant="flush_photo"
                        metaVariant="dark_chip"
                        vectorRenderMode="colored"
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
      </div>

      {/* Spaces Hub */}
      <div className="w-full bg-white py-12 sm:py-16 min-w-0">
        <div id="home-spaces-hub" className={`w-full max-w-7xl mx-auto ${sectionPadClass} min-w-0`}>
          <CursorRevealSection className="space-y-5 min-w-0">
            <div className="cq-editorial-header">
              <div className="min-w-0 cq-header-title-cell">
                <div className="inline-flex items-center gap-3 sm:gap-4">
                  <h2 className="cq-section-title font-extrabold tracking-[-0.035em] text-[#09090B]">
                    <span data-swarm-text data-swarm-beat={0.08} className="block whitespace-nowrap">Spaces</span>
                  </h2>
                  <span
                    data-swarm-media
                    data-swarm-beat={0.22}
                    aria-hidden="true"
                    className="cq-spaces-mascot inline-flex items-center justify-center w-auto shrink-0"
                  >
                    <SpacesMascotIllustration className="h-full w-auto max-w-none" />
                  </span>
                </div>
              </div>

              <div className="cq-header-sub-cell">
                <button
                  type="button"
                  aria-expanded={calendarPanelOpen}
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
                      toggleCalendarPanel();
                    } else {
                      setIsSpacesCalendarOpen(true);
                    }
                  }}
                  className="group inline-flex items-center gap-1.5 py-0.5 pe-1.5 text-left text-xs sm:text-[13px] font-semibold text-[#DC2626] hover:text-[#991B1B] focus-visible:text-[#991B1B] hover:underline focus-visible:underline underline-offset-4 decoration-2 transition-colors duration-150 focus-visible:outline-none cursor-pointer"
                >
                  <span
                    data-swarm-pop
                    data-swarm-beat={0.25}
                    aria-hidden="true"
                    className="inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-110"
                  >
                    <Calendar className="w-3.5 h-3.5 stroke-[2.15]" />
                  </span>
                  <span data-swarm-text data-swarm-beat={0.29} className="whitespace-nowrap">
                    Sync deadlines to calendar
                  </span>
                  <ArrowRight
                    data-swarm-quiet
                    data-swarm-beat={0.4}
                    aria-hidden="true"
                    className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 shrink-0"
                  />
                </button>
              </div>

              <CalendarSyncModal
                isOpen={isSpacesCalendarOpen}
                onClose={() => setIsSpacesCalendarOpen(false)}
              />

              <div className="cq-header-pills grid grid-cols-2 shrink-0">
                <Link
                  to="/recents"
                  data-swarm-box="btn"
                  data-swarm-beat={0.16}
                  className="cq-header-pill inline-flex items-center justify-center gap-2 rounded-full border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5] font-bold whitespace-nowrap transition-colors"
                >
                  <History data-swarm-quiet data-swarm-beat={0.26} className="cq-header-pill-icon text-[#09090B] stroke-[2.25] shrink-0" aria-hidden="true" />
                  <span data-swarm-text data-swarm-beat={0.3}>Recents</span>
                </Link>
                <Link
                  to="/saved"
                  data-swarm-box="btn"
                  data-swarm-shade="#27272A"
                  data-swarm-beat={0.24}
                  className="cq-header-pill inline-flex items-center justify-center gap-2 rounded-full border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A] font-bold whitespace-nowrap transition-colors group/allspaces"
                >
                  <span data-swarm-text data-swarm-beat={0.36}>All spaces</span>
                  <ArrowRight
                    data-swarm-quiet
                    data-swarm-beat={0.45}
                    aria-hidden="true"
                    className="cq-header-pill-icon text-white stroke-[2.25] shrink-0 transition-transform duration-150 group-hover/allspaces:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>

            <WorkspaceSpacesHub
              dockPlacement="none"
              direction="editorial-comic"
              borderWeight="thin"
              cornerStyle="square"
              solidBorderInk={false}
              borderless
            />
          </CursorRevealSection>
        </div>
      </div>

      {/* Community Pulse (Squads) */}
      <div className="w-full bg-white py-12 sm:py-16 min-w-0">
        <div className={`w-full max-w-7xl mx-auto ${sectionPadClass} min-w-0`}>
          <CursorRevealSection as="div" className="min-w-0">
            <DiscoverCommunitySection />
          </CursorRevealSection>
        </div>
      </div>

      {/* Tools Section */}
      <div className="w-full bg-white py-10 sm:py-14 min-w-0">
        <CursorRevealSection as="div" className="min-w-0">
          <DiscoverToolsSection
            headerPositionVariant="flush"
            sectionBreakVariant="none"
            connectorVariant="none"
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
            marqueeHover="accordion"
            explainerHighlightsStyle="pills"
            explainerTheme="blush-plum"
            borderWeight="borderless"
          />
        </CursorRevealSection>
      </div>

      {/* Organizer Host Banner */}
      <div className="w-full bg-white pt-10 sm:pt-14 pb-16 sm:pb-24 min-w-0">
        <div className={`w-full max-w-7xl mx-auto ${sectionPadClass} min-w-0`}>
          <CursorRevealSection as="div" className="min-w-0">
            <DiscoverOrganizerBanner />
          </CursorRevealSection>
        </div>
      </div>
    </div>
  );
};
