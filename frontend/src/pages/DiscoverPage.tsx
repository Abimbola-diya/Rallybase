import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGroup } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Opportunity, OpportunityType } from '../types';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { OpportunityGroupTabs } from '../components/discovery/OpportunityGroupTabs';
import {
  computeOpportunityGroupCounts,
  OpportunityGroupTab,
} from '../utils/opportunityGroups';
import { OpportunityCarousel } from '../components/discovery/OpportunityCarousel';
import {
  CARD1_VECTOR_COLOR_OPTIONS,
  CARD_ACCENT_BAR_COLOR_OPTIONS,
  CARD_BORDER_STYLE_OPTIONS,
  CARD_FOOTER_STYLE_OPTIONS,
  CARD_HERO_STYLE_OPTIONS,
  CardAccentBarColorMode,
  CardBorderStyleId,
  CardFooterStyleId,
  CardHeroStyleId,
} from '../components/discovery/cardThemePresets';
import { CursorRevealSection } from '../components/discovery/CursorRevealSection';
import { DiscoverClosingSection } from '../components/discovery/DiscoverClosingSection';
import { DraggableSwitcherPanel } from '../components/discovery/DraggableSwitcherPanel';
import { HackathonSectionHeader, type PlanarCategory } from '../components/discovery/HackathonSectionHeader';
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
  const [heroStyle, setHeroStyle] = useState<CardHeroStyleId>('photo_bento_band');
  const [borderStyle, setBorderStyle] = useState<CardBorderStyleId>('hairline_1px');
  const [footerStyle, setFooterStyle] = useState<CardFooterStyleId>('match_solid');
  const [card1VectorColor, setCard1VectorColor] = useState<string>(
    CARD1_VECTOR_COLOR_OPTIONS[0].hex
  );
  const [accentBarColorMode, setAccentBarColorMode] =
    useState<CardAccentBarColorMode>('category_theme');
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
    activeGroup === 'all' ? SECTIONS : SECTIONS.filter((s) => s.type === activeGroup);

  const visibleSections = trimmedQuery
    ? baseSections.filter((s) => (opportunitiesByType[s.type]?.length ?? 0) > 0)
    : baseSections;

  return (
    <div className="flex-1 flex flex-col w-full min-w-0">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-10 pb-8 sm:pb-10 space-y-8 sm:space-y-10 min-w-0">
        {/* Page Header & Controls (Shares 6-cursor initial viewport pool with Sidebar + Section 0) */}
        <div data-initial-swarm className="relative space-y-4">
          <div className="space-y-2">
            <h1 data-swarm-text data-swarm-beat="0.0" className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
              Go for everything worth going for.
            </h1>
            <p className="text-sm text-[#52525B] max-w-[65ch] leading-relaxed">
              <span className="inline-flex items-baseline whitespace-nowrap">
                <span data-swarm-text data-swarm-beat="0.85" className="font-bold text-[#090319]">
                  Rally
                </span>
                {/* Scaled Chowdeck-yellow (#FFC501) 5-arm tilted vector asterisk sitting beside top edge of Rally */}
                <svg
                  data-swarm-pop
                  data-swarm-beat="1.05"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="w-[8.5px] h-[8.5px] self-start mt-[1px] ms-[1.5px] me-[3.5px] flex-shrink-0"
                >
                  <circle cx="50" cy="50" r="12" fill="#FFC501" />
                  <line x1="50" y1="50" x2="92" y2="51.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="64.4" y2="10.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="16.9" y2="24.1" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="15.2" y2="73.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="61.6" y2="90.4" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                </svg>
              </span>{' '}
              <span data-swarm-text data-swarm-beat="1.1">
                gives techies one place to bring it all together and see things through, without losing track along the way.
              </span>
            </p>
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
                      heroStyle={heroStyle}
                      borderStyle={borderStyle}
                      footerStyle={footerStyle}
                      accentBarColorMode={accentBarColorMode}
                      firstVectorColor={
                        activeCategoryType === 'hackathon'
                          ? card1VectorColor
                          : undefined
                      }
                    />
                  </CursorRevealSection>
                );
              })
            )}
          </LayoutGroup>
        </div>
      </div>

      <DiscoverClosingSection />

      {/* Temporary draggable & collapsible visual controls */}
      <DraggableSwitcherPanel title="Visual Controls">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Card Top Photo &amp; Bento Tryout
              </span>
              <span className="text-[11px] text-white/85 truncate block">
                {CARD_HERO_STYLE_OPTIONS.find((opt) => opt.id === heroStyle)?.shortDesc}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const idx = CARD_HERO_STYLE_OPTIONS.findIndex((opt) => opt.id === heroStyle);
                const next =
                  CARD_HERO_STYLE_OPTIONS[(idx + 1) % CARD_HERO_STYLE_OPTIONS.length];
                setHeroStyle(next.id);
              }}
              className="shrink-0 rounded-lg bg-[#FFC501] text-[#09090B] px-2.5 py-1 text-[11px] font-bold hover:brightness-95 active:scale-[0.97] transition"
            >
              Next layout →
            </button>
          </div>

          <div data-hero-picker-list className="flex items-center gap-1.5 flex-wrap">
            {CARD_HERO_STYLE_OPTIONS.map((opt) => {
              const active = heroStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHeroStyle(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${active
                    ? 'bg-white text-[#09090B] font-semibold'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
            Card Boundary
          </span>
          <div data-border-picker-list className="flex items-center gap-1.5 flex-wrap">
            {CARD_BORDER_STYLE_OPTIONS.map((opt) => {
              const active = borderStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBorderStyle(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${active
                    ? 'bg-white text-[#09090B] font-semibold'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/15 pt-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Footer Button Colors (Saved Cards)
              </span>
              <span className="text-[11px] text-white/85 truncate block">
                {CARD_FOOTER_STYLE_OPTIONS.find((opt) => opt.id === footerStyle)?.shortDesc}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const idx = CARD_FOOTER_STYLE_OPTIONS.findIndex((opt) => opt.id === footerStyle);
                const next =
                  CARD_FOOTER_STYLE_OPTIONS[(idx + 1) % CARD_FOOTER_STYLE_OPTIONS.length];
                setFooterStyle(next.id);
              }}
              className="shrink-0 rounded-lg bg-[#FFC501] text-[#09090B] px-2.5 py-1 text-[11px] font-bold hover:brightness-95 active:scale-[0.97] transition"
            >
              Next buttons →
            </button>
          </div>

          <div data-footer-picker-list className="flex items-center gap-1.5 flex-wrap">
            {CARD_FOOTER_STYLE_OPTIONS.map((opt) => {
              const active = footerStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFooterStyle(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${active
                    ? 'bg-white text-[#09090B] font-semibold'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/15 pt-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Card 1 Vector Color
              </span>
              <span className="text-[11px] text-white/85 truncate block">
                {CARD1_VECTOR_COLOR_OPTIONS.find((opt) => opt.hex === card1VectorColor)?.label} ({card1VectorColor})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const idx = CARD1_VECTOR_COLOR_OPTIONS.findIndex(
                  (opt) => opt.hex === card1VectorColor
                );
                const next =
                  CARD1_VECTOR_COLOR_OPTIONS[(idx + 1) % CARD1_VECTOR_COLOR_OPTIONS.length];
                setCard1VectorColor(next.hex);
              }}
              className="shrink-0 rounded-lg bg-[#FFC501] text-[#09090B] px-2.5 py-1 text-[11px] font-bold hover:brightness-95 active:scale-[0.97] transition"
            >
              Next color →
            </button>
          </div>

          <div data-vector-color-picker className="flex items-center gap-1.5 flex-wrap">
            {CARD1_VECTOR_COLOR_OPTIONS.map((opt) => {
              const active = card1VectorColor === opt.hex;
              return (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => setCard1VectorColor(opt.hex)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${active
                    ? 'bg-white text-[#09090B] font-semibold'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: opt.hex }}
                    className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
            Accent Line Color
          </span>
          <div data-accent-line-picker className="flex items-center gap-1.5 flex-wrap">
            {CARD_ACCENT_BAR_COLOR_OPTIONS.map((opt) => {
              const active = accentBarColorMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccentBarColorMode(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${active
                    ? 'bg-white text-[#09090B] font-semibold'
                    : 'bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </DraggableSwitcherPanel>
    </div>
  );
};
