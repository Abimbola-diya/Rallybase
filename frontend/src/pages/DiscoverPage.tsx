import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Opportunity, OpportunityType } from '../types';
import { CATEGORY_THEMES } from '../utils/categoryTheme';
import { InterestBoostBar } from '../components/discovery/InterestBoostBar';
import {
  computeOpportunityGroupCounts,
  OpportunityGroupTab,
  OpportunityGroupTabs,
} from '../components/discovery/OpportunityGroupTabs';
import { OpportunityCard } from '../components/discovery/OpportunityCard';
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

  const opportunitiesByType = useMemo(() => {
    const grouped: Record<OpportunityType, Opportunity[]> = {
      hackathon: [],
      event: [],
      grant: [],
      venture_hub: [],
    };

    allOpportunities.forEach((opp) => {
      if (grouped[opp.type]) {
        grouped[opp.type].push(opp);
      }
    });

    return grouped;
  }, [allOpportunities]);

  const groupCounts = useMemo(
    () => computeOpportunityGroupCounts(allOpportunities),
    [allOpportunities]
  );

  const visibleSections =
    activeGroup === 'all' ? SECTIONS : SECTIONS.filter((s) => s.type === activeGroup);

  return (
    <div className="space-y-8 sm:space-y-10 min-w-0">
      {/* Page Header & Controls */}
      <div className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            Go for everything worth going for.
          </h1>
          <p className="text-sm text-[#52525B] max-w-[65ch] leading-relaxed">
            There&apos;s money to be won, ideas to be built, places to be and opportunities to chase.{' '}
            <span className="inline-flex items-baseline whitespace-nowrap">
              <span className="relative inline-block px-1.5 ms-0.5 text-[#18181B] font-semibold">
                {/* Uneven organic marker brush highlight behind Rally only */}
                <svg
                  viewBox="0 0 120 36"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-0.5 -inset-y-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] z-0"
                >
                  <path
                    d="M 3 5 L 18 4 L 24 2.5 L 32 4.2 L 56 3.5 L 63 2 L 71 3.8 L 94 3 L 101 1.6 L 108 3.2 L 117 2.8 C 119 9, 119 22, 117.5 31 L 103 31.6 L 96 33.2 L 89 31.8 L 65 32.4 L 58 34 L 51 32.5 L 25 33.2 L 18 34.8 L 12 33.4 L 4 34 C 2 25, 2 13, 3 5 Z"
                    fill="#C49BFF"
                  />
                </svg>
                <span className="relative z-10">Rally</span>
              </span>
              {/* Scaled pure-black 5-arm tilted vector asterisk sitting beside top edge of Rally */}
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="w-[8.5px] h-[8.5px] self-start mt-[1px] ms-[2px] me-[3px] flex-shrink-0"
              >
                <circle cx="50" cy="50" r="12" fill="#000000" />
                <line x1="50" y1="50" x2="92" y2="51.5" stroke="#000000" strokeWidth="20" strokeLinecap="butt" />
                <line x1="50" y1="50" x2="64.4" y2="10.5" stroke="#000000" strokeWidth="20" strokeLinecap="butt" />
                <line x1="50" y1="50" x2="16.9" y2="24.1" stroke="#000000" strokeWidth="20" strokeLinecap="butt" />
                <line x1="50" y1="50" x2="15.2" y2="73.5" stroke="#000000" strokeWidth="20" strokeLinecap="butt" />
                <line x1="50" y1="50" x2="61.6" y2="90.4" stroke="#000000" strokeWidth="20" strokeLinecap="butt" />
              </svg>
            </span>{' '}
            gives techies one place to bring it all together and see things through, without losing track along the way.
          </p>
        </div>

        {/* Group Tab Selector */}
        <OpportunityGroupTabs
          activeGroup={activeGroup}
          onSelectGroup={handleSelectGroup}
          counts={groupCounts}
          idPrefix="discover-groups"
          layoutId="discover-group-active-pill"
        />

        {/* Domain Filter Strip */}
        <InterestBoostBar />
      </div>

      {/* Active Tab Panel */}
      <div
        id="discover-groups-panel"
        role="tabpanel"
        aria-labelledby={`discover-groups-tab-${activeGroup}`}
        className="space-y-10 sm:space-y-12"
      >
        <LayoutGroup>
          {visibleSections.map((section) => {
            const rawItems = opportunitiesByType[section.type] || [];
            const sortedItems = sortSectionOpportunities(rawItems);
            const displayItems =
              activeGroup === 'all' ? sortedItems.slice(0, 3) : sortedItems;
            const theme = CATEGORY_THEMES[section.type];
            const SectionIcon = theme.icon;

            return (
              <section key={section.type} className="space-y-5 min-w-0">
                {/* Rail Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className={`w-9 h-9 rounded-xl ${theme.badgeClasses} flex items-center justify-center flex-shrink-0 mt-0.5`}
                    >
                      <SectionIcon className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold tracking-tight text-[#18181B] flex items-center gap-2 flex-wrap">
                        <span>{section.title}</span>
                        <span className="text-xs font-medium text-[#63636B] font-mono tabular-nums">
                          ({rawItems.length})
                        </span>
                      </h2>
                      <p className="text-[13px] text-[#52525B] mt-0.5 max-w-[65ch]">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  {activeGroup === 'all' ? (
                    <button
                      type="button"
                      onClick={() => handleSelectGroup(section.type)}
                      className="btn-tactile-secondary inline-flex items-center gap-1.5 ps-3.5 pe-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap self-start sm:self-auto min-h-[36px] group/rail"
                    >
                      <span>View all {section.title.split(' ')[1] || ''}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75] rtl:-scale-x-100 transition-transform duration-150 group-hover/rail:translate-x-0.5"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectGroup('all')}
                      className="btn-tactile-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap self-start sm:self-auto min-h-[36px]"
                    >
                      <span>Show all groups</span>
                    </button>
                  )}
                </div>

                {/* Grid Cards */}
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                  {displayItems.map((opportunity) => {
                    const isMatched =
                      selectedInterests.length > 0 &&
                      opportunity.tags.some((tag) => selectedInterests.includes(tag));

                    return (
                      <OpportunityCard
                        key={opportunity.id}
                        opportunity={opportunity}
                        isMatched={isMatched}
                      />
                    );
                  })}
                </motion.div>
              </section>
            );
          })}
        </LayoutGroup>
      </div>
    </div>
  );
};
