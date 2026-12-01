import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Layers, Search, X } from 'lucide-react';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import {
  GROUP_CARDS,
  OPPORTUNITY_GROUP_TABS,
  OpportunityGroupTab,
} from '../../utils/opportunityGroups';
import { ScratchpadCounter } from '../ui/ScratchpadCounter';

interface OpportunityGroupTabsProps {
  activeGroup: OpportunityGroupTab;
  onSelectGroup: (group: OpportunityGroupTab) => void;
  counts: Record<OpportunityGroupTab, number>;
  idPrefix?: string;
  layoutId?: string;
  variant?: 'cards' | 'tabs';
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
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
  searchQuery = '',
  onSearchChange,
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
    const cardKeys: OpportunityGroupTab[] = GROUP_CARDS.map((c) => c.id);

    return (
      <div className="space-y-5 sm:space-y-6 pt-3 sm:pt-4 min-w-0">
        {/* Full-width elongated search bar & Reset filter */}
        <div className="flex items-center gap-3 w-full">
          <div
            data-swarm-box="tray"
            data-swarm-beat="1.85"
            className="relative flex-1 min-w-0"
          >
            <label htmlFor={`${idPrefix}-search`} className="sr-only">
              Search opportunities
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#63636B] absolute start-4 top-1/2 -translate-y-1/2 stroke-[1.75] pointer-events-none"
            />
            <input
              id={`${idPrefix}-search`}
              type="search"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search hackathons, grants, events..."
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full rounded-none bg-white text-[#18181B] placeholder:text-[#63636B] ps-11 pe-10 py-2.5 sm:py-3 text-base sm:text-[13.5px] min-h-[44px] [&::-webkit-search-cancel-button]:appearance-none focus-visible:outline-2 focus-visible:outline-[#18181B] focus-visible:outline-offset-2"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Clear search"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-none inline-flex items-center justify-center text-[#63636B] hover:text-[#18181B] hover:bg-[#EFEFF2] transition-colors"
              >
                <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              </button>
            )}
          </div>

          {activeGroup !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectGroup('all')}
              className="text-xs font-medium text-[#52525B] hover:text-[#18181B] whitespace-nowrap transition-colors"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* 2x2 Avatar-paired Category Bento Cards */}
        <div
          role="tablist"
          aria-label="Opportunity groups"
          className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4"
        >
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
                tabIndex={isActive || (activeGroup === 'all' && idx === 0) ? 0 : -1}
                onKeyDown={(e) => handleKeyDown(e, idx, cardKeys)}
                onClick={() => onSelectGroup(isActive ? 'all' : card.id)}
                data-swarm-box="card"
                data-swarm-beat={beat}
                className={`group relative overflow-hidden rounded-2xl border-[3px] border-black p-4 sm:p-5 flex items-stretch justify-between gap-3 text-start text-white transition-[transform,filter,opacity] duration-150 hover:brightness-[1.06] active:scale-[0.99] min-w-0 min-h-[138px] ${card.backlayClass} ${
                  !isActive && activeGroup !== 'all' ? 'opacity-85 hover:opacity-100' : ''
                }`}
              >
                {/* Black horizontal & vertical grid layer behind content and avatar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(0, 0, 0, 0.26) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.26) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                    backgroundPosition: '-1px -1px',
                  }}
                />

                {/* Top-right Scratchpad Opportunity Counter */}
                <ScratchpadCounter
                  count={count}
                  data-swarm-quiet=""
                  data-swarm-beat={beat + 0.24}
                  className="absolute top-3 end-3.5 sm:top-3.5 sm:end-4 z-20 w-[34px] h-[42px]"
                />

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
                  className="relative z-10 w-[86px] sm:w-[100px] -mb-4 sm:-mb-5 me-5 sm:me-6 flex-shrink-0 flex items-end justify-center select-none"
                >
                  {card.avatarSrc ? (
                    <img
                      src={card.avatarSrc}
                      alt=""
                      aria-hidden="true"
                      className="w-full h-[106px] sm:h-[116px] object-contain object-bottom pointer-events-none transition-transform duration-200 group-hover:scale-[1.04]"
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
              <ScratchpadCounter
                count={count}
                data-swarm-quiet=""
                data-swarm-beat={2.3 + idx * 0.14}
                className="relative z-10 w-[22px] h-[27px]"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
