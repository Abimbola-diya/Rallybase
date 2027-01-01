import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { Opportunity, OpportunityType } from '../../types';
import {
  GROUP_CARDS,
  OPPORTUNITY_GROUP_TABS,
  OpportunityGroupTab,
} from '../../utils/opportunityGroups';
import { ScratchpadCounter } from '../ui/ScratchpadCounter';
import { DiscoverSearchBar } from './DiscoverSearchBar';

interface OpportunityGroupTabsProps {
  activeGroup: OpportunityGroupTab;
  onSelectGroup: (group: OpportunityGroupTab) => void;
  counts: Record<OpportunityGroupTab, number>;
  idPrefix?: string;
  layoutId?: string;
  variant?: 'cards' | 'tabs';
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  opportunities?: Opportunity[];
}

const STAGE_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(0, 0, 0, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.24) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
  backgroundPosition: '-1px -1px',
};

const CATEGORY_STAGE_TOKENS: Record<
  OpportunityType,
  { cardBgClass: string }
> = {
  hackathon: { cardBgClass: 'bg-[#8A0B48]' },
  event: { cardBgClass: 'bg-[#C2410C]' },
  grant: { cardBgClass: 'bg-[#065F46]' },
  venture_hub: { cardBgClass: 'bg-[#3730A3]' },
};

/**
 * Accessible APG tablist / category bento cards for switching between opportunity groups,
 * featuring full-bleed deep colors, architectural gridlines, and mascot illustrations.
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
  opportunities = [],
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
    return (
      <div className="space-y-5 sm:space-y-6 pt-3 sm:pt-4 min-w-0">
        {/* Full-width elongated search bar */}
        <div className="w-full">
          <DiscoverSearchBar
            id={`${idPrefix}-search`}
            value={searchQuery}
            onChange={(q) => onSearchChange?.(q)}
            activeGroup={activeGroup}
            onSelectGroup={onSelectGroup}
            counts={counts}
            opportunities={opportunities}
          />
        </div>

        {/* 2x2 Editorial Stage Category Bento Cards */}
        <nav
          aria-label="Explore opportunity categories"
          className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4"
        >
          {GROUP_CARDS.map((card, idx) => {
            const Icon = card.icon;
            const count = counts[card.id] ?? 0;
            const beat = 2.0 + idx * 0.14;
            const stageTokens = CATEGORY_STAGE_TOKENS[card.id];

            return (
              <Link
                key={card.id}
                to={`/discover/${card.id}`}
                id={`${idPrefix}-card-${card.id}`}
                data-swarm-box="card"
                data-swarm-beat={beat}
                className={`group relative overflow-hidden rounded-2xl border border-[#09090B] shadow-[0_4px_14px_rgba(9,9,11,0.06)] ${stageTokens.cardBgClass} p-4 sm:p-5 flex items-stretch justify-between gap-3 text-start text-white transition-[transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:brightness-[1.06] active:translate-y-0 min-w-0 min-h-[124px]`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] group-hover:translate-x-1"
                  style={STAGE_GRID_STYLE}
                />

                <ScratchpadCounter
                  count={count}
                  data-swarm-quiet=""
                  data-swarm-beat={beat + 0.24}
                  className="absolute top-3.5 end-4 z-20 w-[34px] h-[42px]"
                />

                <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <span
                      data-swarm-pop
                      data-swarm-beat={beat + 0.14}
                      className="inline-flex items-center gap-2 text-white"
                    >
                      <span className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6">
                        <Icon aria-hidden="true" className="w-6 h-6 stroke-[1.85]" />
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-white/75">
                        0{idx + 1}
                      </span>
                    </span>

                    <h3
                      data-swarm-text
                      data-swarm-beat={beat + 0.18}
                      className="rally-bento-title font-bold tracking-tight text-white mt-2"
                    >
                      {card.label}
                    </h3>
                    <p
                      data-swarm-text
                      data-swarm-beat={beat + 0.26}
                      className="rally-bento-desc leading-snug mt-0.5 line-clamp-2 text-white/80"
                    >
                      {card.description}
                    </p>
                  </div>

                  <div
                    data-swarm-quiet
                    data-swarm-beat={beat + 0.36}
                    className="pt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white"
                  >
                    <span className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5">
                      Explore
                    </span>
                    <span className="relative inline-flex w-4 h-3.5 overflow-hidden items-center">
                      <ArrowRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 stroke-[2.25] rtl:-scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-5"
                      />
                      <ArrowRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 stroke-[2.25] rtl:-scale-x-100 absolute start-0 -translate-x-5 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0"
                      />
                    </span>
                  </div>
                </div>

                {/* Right avatar sitting directly over the full-card colored grid */}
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
                      className="w-full h-[106px] sm:h-[118px] object-contain object-bottom origin-bottom pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.09] group-hover:-translate-y-1 group-hover:-rotate-2"
                    />
                  ) : (
                    <div className="mb-4 sm:mb-5 w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <Icon aria-hidden="true" className="w-7 h-7 text-white stroke-[1.75]" />
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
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
