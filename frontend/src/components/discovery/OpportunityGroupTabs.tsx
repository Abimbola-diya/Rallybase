import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Layers, Rocket, Trophy, Users, Wallet } from 'lucide-react';
import { Opportunity, OpportunityType } from '../../types';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';

export type OpportunityGroupTab = 'all' | OpportunityType;

export function computeOpportunityGroupCounts(
  opportunities: Opportunity[]
): Record<OpportunityGroupTab, number> {
  const counts: Record<OpportunityGroupTab, number> = {
    all: opportunities.length,
    hackathon: 0,
    event: 0,
    grant: 0,
    venture_hub: 0,
  };
  opportunities.forEach((opp) => {
    if (counts[opp.type] !== undefined) {
      counts[opp.type] += 1;
    }
  });
  return counts;
}

export interface GroupTabMeta {
  id: OpportunityGroupTab;
  label: string;
}

export const OPPORTUNITY_GROUP_TABS: GroupTabMeta[] = [
  { id: 'all', label: 'All Groups' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'event', label: 'Tech Events' },
  { id: 'grant', label: 'Grants' },
  { id: 'venture_hub', label: 'Venture Hubs' },
];

interface GroupCardMeta {
  id: OpportunityType;
  label: string;
  description: string;
  backlayClass: string;
  icon: typeof Trophy;
  avatarSrc?: string;
}

const GROUP_CARDS: GroupCardMeta[] = [
  {
    id: 'hackathon',
    label: 'Hackathons',
    description: 'Sprint-based buildathons, prototypes and protocol bounties.',
    backlayClass: 'bg-[#8A0B48]',
    icon: Trophy,
    avatarSrc: '/avatars/hackathon-avatar.png',
  },
  {
    id: 'event',
    label: 'Tech Events',
    description: 'Demo days, open source summits and developer conferences.',
    backlayClass: 'bg-[#C2410C]',
    icon: Users,
  },
  {
    id: 'grant',
    label: 'Grants',
    description: 'Non-dilutive micro-grants, public goods funds and bounties.',
    backlayClass: 'bg-[#065F46]',
    icon: Wallet,
  },
  {
    id: 'venture_hub',
    label: 'Venture Hubs',
    description: 'Tier-1 accelerator cohorts, venture studios and fellowships.',
    backlayClass: 'bg-[#3730A3]',
    icon: Rocket,
  },
];

interface OpportunityGroupTabsProps {
  activeGroup: OpportunityGroupTab;
  onSelectGroup: (group: OpportunityGroupTab) => void;
  counts: Record<OpportunityGroupTab, number>;
  idPrefix?: string;
  layoutId?: string;
  variant?: 'cards' | 'tabs';
}

/**
 * Accessible APG tablist / bento category cards for switching between opportunity groups
 * with animated flat surface selection and keyboard navigation.
 */
export const OpportunityGroupTabs: React.FC<OpportunityGroupTabsProps> = ({
  activeGroup,
  onSelectGroup,
  counts,
  idPrefix = 'group',
  layoutId = 'opportunity-group-active-pill',
  variant = 'tabs',
}) => {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const shouldReduceMotion = useReducedMotion();

  const handleKeyDown = (e: React.KeyboardEvent, idx: number, keys: OpportunityGroupTab[]) => {
    const isRtl =
      typeof document !== 'undefined' &&
      (document.dir === 'rtl' || getComputedStyle(document.documentElement).direction === 'rtl');
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (e.key === nextKey) {
      targetIndex = (idx + 1) % keys.length;
    } else if (e.key === prevKey) {
      targetIndex = (idx - 1 + keys.length) % keys.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = keys.length - 1;
    }

    if (targetIndex === null) return;
    e.preventDefault();
    const targetId = keys[targetIndex];
    onSelectGroup(targetId);
    requestAnimationFrame(() => tabRefs.current[targetId]?.focus());
  };

  if (variant === 'cards') {
    const cardKeys: OpportunityGroupTab[] = ['all', ...GROUP_CARDS.map((c) => c.id)];

    return (
      <div className="space-y-3 min-w-0">
        {/* All Groups toggle chip */}
        <div
          role="tablist"
          aria-label="Opportunity groups"
          className="flex items-center justify-between gap-3 flex-wrap"
        >
          <button
            ref={(el) => {
              tabRefs.current.all = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-all`}
            aria-selected={activeGroup === 'all'}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={activeGroup === 'all' ? 0 : -1}
            onKeyDown={(e) => handleKeyDown(e, 0, cardKeys)}
            onClick={() => onSelectGroup('all')}
            data-swarm-box="btn"
            data-swarm-beat="1.85"
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs transition-colors duration-150 active:scale-[0.96] min-h-[34px] ${
              activeGroup === 'all'
                ? 'bg-[#18181B] text-white font-semibold'
                : 'bg-[#EAEAEF] text-[#52525B] hover:text-[#18181B] font-medium'
            }`}
          >
            <Layers data-swarm-quiet data-swarm-beat="1.92" aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
            <span data-swarm-text data-swarm-beat="1.95">All Groups</span>
            <span
              data-swarm-quiet
              data-swarm-beat="2.02"
              className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums ${
                activeGroup === 'all' ? 'bg-white/15 text-white' : 'bg-[#DFDFE6] text-[#18181B]'
              }`}
            >
              {counts.all ?? 0}
            </span>
          </button>

          {activeGroup !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectGroup('all')}
              className="text-xs font-medium text-[#52525B] hover:text-[#18181B] transition-colors"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* 2x2 Avatar-paired Category Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {GROUP_CARDS.map((card, idx) => {
            const isActive = activeGroup === card.id;
            const Icon = card.icon;
            const count = counts[card.id] ?? 0;
            const beat = 2.0 + idx * 0.14;

            return (
              <button
                key={card.id}
                ref={(el) => {
                  tabRefs.current[card.id] = el;
                }}
                type="button"
                role="tab"
                id={`${idPrefix}-tab-${card.id}`}
                aria-selected={isActive}
                aria-controls={`${idPrefix}-panel`}
                tabIndex={isActive ? 0 : -1}
                onKeyDown={(e) => handleKeyDown(e, idx + 1, cardKeys)}
                onClick={() => onSelectGroup(isActive ? 'all' : card.id)}
                data-swarm-box="card"
                data-swarm-beat={beat}
                className={`group relative overflow-hidden rounded-none p-4 sm:p-5 flex items-stretch justify-between gap-3 text-start text-white transition-[transform,filter,box-shadow,opacity] duration-150 hover:brightness-[1.06] active:scale-[0.99] min-w-0 min-h-[138px] ${card.backlayClass} ${
                  isActive
                    ? 'ring-2 ring-[#18181B] ring-offset-2 ring-offset-[#F3F3F6]'
                    : activeGroup !== 'all'
                      ? 'opacity-85 hover:opacity-100'
                      : ''
                }`}
              >
                {/* Left Content */}
                <div className="relative z-10 flex-1 flex flex-col justify-between min-w-0 py-0.5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        data-swarm-pop
                        data-swarm-beat={beat + 0.14}
                        className="inline-flex items-center justify-center flex-shrink-0 text-white"
                      >
                        <Icon aria-hidden="true" className="w-7 h-7 stroke-[1.75]" />
                      </span>
                      <span
                        data-swarm-quiet
                        data-swarm-beat={beat + 0.24}
                        className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold tabular-nums bg-white/15 text-white"
                      >
                        {count}
                      </span>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-white text-[#18181B]">
                          Active
                        </span>
                      )}
                    </div>

                    <h3
                      data-swarm-text
                      data-swarm-beat={beat + 0.18}
                      className="text-[15px] sm:text-base font-semibold text-white tracking-tight mt-2.5"
                    >
                      {card.label}
                    </h3>

                    <p
                      data-swarm-text
                      data-swarm-beat={beat + 0.26}
                      className="text-[12.5px] sm:text-[13px] text-white/80 leading-snug mt-1 line-clamp-2"
                    >
                      {card.description}
                    </p>
                  </div>

                  <div
                    data-swarm-quiet
                    data-swarm-beat={beat + 0.36}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white"
                  >
                    <span>{isActive ? 'Show all' : 'Explore'}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="w-3.5 h-3.5 stroke-[2] rtl:-scale-x-100 transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </div>
                </div>

                {/* Right Avatar sitting directly on the colored card background */}
                <div
                  data-swarm-pop
                  data-swarm-beat={beat + 0.18}
                  className="relative z-10 w-[86px] sm:w-[100px] -mb-4 sm:-mb-5 -me-1 flex-shrink-0 flex items-end justify-center select-none"
                >
                  {card.avatarSrc ? (
                    <img
                      src={card.avatarSrc}
                      alt=""
                      aria-hidden="true"
                      className="w-full h-[112px] sm:h-[124px] object-contain object-bottom pointer-events-none transition-transform duration-200 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="mb-4 sm:mb-5 w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <Icon aria-hidden="true" className="w-7 h-7 text-white stroke-[1.75]" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const tabKeys = OPPORTUNITY_GROUP_TABS.map((t) => t.id);

  return (
    <div data-swarm-box="blue" data-swarm-beat="2.0" className="bg-[#EAEAEF] p-1.5 rounded-2xl max-w-full min-w-0">
      <div
        role="tablist"
        aria-label="Opportunity groups"
        className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain snap-x snap-proximity md:snap-none md:overflow-visible md:flex-wrap no-scrollbar"
      >
        {OPPORTUNITY_GROUP_TABS.map((tab, idx) => {
          const isActive = activeGroup === tab.id;
          const Icon = tab.id === 'all' ? Layers : CATEGORY_THEMES[tab.id].icon;
          const count = counts[tab.id] ?? 0;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => handleKeyDown(e, idx, tabKeys)}
              onClick={() => onSelectGroup(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] whitespace-nowrap snap-start min-h-[38px] flex-shrink-0 transition-colors duration-150 active:scale-[0.96] ${
                isActive
                  ? 'text-[#18181B] font-semibold'
                  : 'text-[#52525B] font-medium hover:text-[#18181B]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 460, damping: 34 }
                  }
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#FFFFFF] rounded-xl"
                />
              )}
              <Icon
                data-swarm-quiet
                data-swarm-beat={2.15 + idx * 0.14}
                aria-hidden="true"
                className={`relative z-10 w-3.5 h-3.5 flex-shrink-0 ${
                  isActive ? 'text-[#18181B] stroke-[2]' : 'text-[#52525B] stroke-[1.75]'
                }`}
              />
              <span data-swarm-text data-swarm-beat={2.2 + idx * 0.16} className="relative z-10">{tab.label}</span>
              <span
                data-swarm-quiet
                data-swarm-beat={2.3 + idx * 0.14}
                className={`relative z-10 px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums ${
                  isActive
                    ? 'bg-[#EFE6FF] text-[#3B0764] font-semibold'
                    : 'bg-[#DFDFE6] text-[#52525B]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
