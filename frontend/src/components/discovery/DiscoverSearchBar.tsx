import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Lightbulb,
  Search,
  X,
} from 'lucide-react';
import { Opportunity } from '../../types';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { GROUP_CARDS, OpportunityGroupTab } from '../../utils/opportunityGroups';
import { SearchPaletteArtwork } from './SearchPaletteArtwork';

interface DiscoverSearchBarProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  activeGroup?: OpportunityGroupTab;
  onSelectGroup?: (group: OpportunityGroupTab) => void;
  counts?: Record<OpportunityGroupTab, number>;
  opportunities?: Opportunity[];
  placeholder?: string;
}

interface ScopeOption {
  id: OpportunityGroupTab;
  label: string;
  badgeClass: string;
  icon: typeof Search;
}

const FEATURED_GROUP_IDS: ReadonlySet<OpportunityGroupTab> = new Set([
  'hackathon',
  'event',
  'grant',
]);

const SCOPE_OPTIONS: ScopeOption[] = GROUP_CARDS.filter((card) =>
  FEATURED_GROUP_IDS.has(card.id)
).map((card) => ({
  id: card.id,
  label: card.label,
  badgeClass: `${card.backlayClass} text-white`,
  icon: card.icon,
}));

/**
 * Full-width sharp-cornered search bar that expands into a two-part light-themed palette:
 * top half for the search input, 3 category sections, and hints/matches; bottom half for the
 * full-bleed 5x2 illustrated character grid.
 */
export const DiscoverSearchBar: React.FC<DiscoverSearchBarProps> = ({
  id,
  value,
  onChange,
  activeGroup = 'all',
  onSelectGroup,
  counts,
  opportunities = [],
  placeholder = 'Search hackathons, grants, events...',
}) => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(() => {
    const idx = SCOPE_OPTIONS.findIndex((o) => o.id === activeGroup);
    return idx >= 0 ? idx : 0;
  });

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideMouseDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideMouseDown);
    return () => document.removeEventListener('mousedown', handleOutsideMouseDown);
  }, [isOpen]);

  const trimmedQuery = value.trim().toLowerCase();

  const matchingOpportunities = useMemo(() => {
    if (!trimmedQuery) return [];
    const pool =
      activeGroup === 'all'
        ? opportunities
        : opportunities.filter((opp) => opp.type === activeGroup);

    return pool
      .filter((opp) => {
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
      })
      .slice(0, 3);
  }, [activeGroup, opportunities, trimmedQuery]);

  const handleOpen = () => {
    setIsOpen(true);
    const idx = SCOPE_OPTIONS.findIndex((o) => o.id === activeGroup);
    setHighlightedIdx(idx >= 0 ? idx : 0);
  };

  const handleSelectScope = (scopeId: OpportunityGroupTab) => {
    const nextGroup = activeGroup === scopeId && !trimmedQuery ? 'all' : scopeId;
    onSelectGroup?.(nextGroup);
    if (!trimmedQuery) {
      setIsOpen(false);
    } else {
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleOpen();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % SCOPE_OPTIONS.length);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + SCOPE_OPTIONS.length) % SCOPE_OPTIONS.length);
      return;
    }

    if (e.key === 'Enter') {
      if (
        trimmedQuery &&
        matchingOpportunities.length > 0 &&
        document.activeElement === inputRef.current
      ) {
        e.preventDefault();
        const firstMatch = matchingOpportunities[0];
        setIsOpen(false);
        navigate(`/opportunities/${firstMatch.slug}`);
        return;
      }

      if (!trimmedQuery) {
        e.preventDefault();
        const chosen = SCOPE_OPTIONS[highlightedIdx];
        if (chosen) {
          handleSelectScope(chosen.id);
        }
      }
    }
  };

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-[#090319]/10 backdrop-blur-[1px]"
        />
      )}

      <div
        ref={wrapperRef}
        onKeyDown={handleKeyDown}
        onBlurCapture={(e) => {
          const nextTarget = e.relatedTarget as Node | null;
          if (nextTarget && !wrapperRef.current?.contains(nextTarget)) {
            setIsOpen(false);
          }
        }}
        className={`relative flex-1 min-w-0 ${isOpen ? 'z-40' : 'z-10'}`}
      >
        {/* Preserves the 49px flow slot so cards below never shift when palette expands */}
        {isOpen && <div aria-hidden="true" className="h-[49px]" />}

        <div
          className={
            isOpen
              ? 'absolute -top-2.5 -inset-x-2 sm:-top-4 sm:-inset-x-4 z-40 bg-[#FEFEFE] border-[3px] border-black rounded-2xl shadow-[0_24px_56px_-12px_rgba(9,3,25,0.18)] overflow-hidden'
              : 'relative w-full'
          }
        >
          {/* Top Half: Search Bar + 3 Category Sections + Guidance / Live Matches */}
          <div className={isOpen ? 'p-2.5 sm:p-3.5' : ''}>
            {/* Persistent full-width sharp-cornered search bar */}
            <div
              data-swarm-box="tray"
              data-swarm-beat="1.85"
              className={`relative w-full bg-white border-[2.5px] border-black rounded-none overflow-hidden transition-colors duration-150 focus-within:bg-[#FAFAFC] ${
                isOpen ? '!opacity-100' : ''
              }`}
            >
              <label htmlFor={id} className="sr-only">
                Search opportunities
              </label>
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#52525B] absolute start-4 top-1/2 -translate-y-1/2 stroke-[1.9] pointer-events-none z-10"
              />
              <input
                ref={inputRef}
                id={id}
                type="search"
                enterKeyHint="search"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={placeholder}
                value={value}
                onFocus={handleOpen}
                onClick={handleOpen}
                onChange={(e) => {
                  if (!isOpen) setIsOpen(true);
                  onChange(e.target.value);
                }}
                className={`relative z-10 w-full rounded-none bg-transparent text-[#18181B] placeholder:text-[#63636B] ps-11 py-2.5 sm:py-3 text-base sm:text-[13.5px] min-h-[44px] [&::-webkit-search-cancel-button]:appearance-none focus-visible:outline-none ${
                  isOpen ? 'pe-20' : 'pe-10'
                }`}
              />

              <div className="absolute end-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 z-20">
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-none inline-flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-black/5 transition-colors"
                  >
                    <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                  </button>
                )}

                {isOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      inputRef.current?.blur();
                    }}
                    className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#52525B] bg-[#F4F4F6] border border-[#D4D4D8] rounded hover:text-[#18181B] hover:border-black transition-colors"
                  >
                    Esc
                  </button>
                )}
              </div>
            </div>

            {isOpen && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mt-2.5 sm:mt-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch"
              >
                {/* Left Column: 3 Sections Only (Hackathons, Tech Events, Funding & Rewards) */}
                <div
                  role="listbox"
                  aria-label="Filter search by category"
                  className="md:col-span-5 lg:col-span-4 flex flex-col justify-center gap-1.5"
                >
                  {SCOPE_OPTIONS.map((opt, idx) => {
                    const Icon = opt.icon;
                    const isHighlighted = highlightedIdx === idx;
                    const isSelectedScope = activeGroup === opt.id;
                    const count = counts?.[opt.id];

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={isSelectedScope}
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => handleSelectScope(opt.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border-2 text-start transition-colors duration-150 ${
                          isHighlighted
                            ? 'bg-[#F5F0FF] border-black text-[#18181B]'
                            : 'bg-white border-[#E4E4E7] text-[#3F3F46] hover:border-[#A1A1AA] hover:bg-[#FAFAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${opt.badgeClass}`}
                          >
                            <Icon aria-hidden="true" className="w-4 h-4 stroke-[1.9]" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-semibold text-[#18181B] truncate">
                              {opt.label}
                            </span>
                            {typeof count === 'number' && (
                              <span className="block text-[11px] text-[#71717A] leading-tight">
                                {count} {count === 1 ? 'listing' : 'listings'}
                              </span>
                            )}
                          </span>
                        </span>

                        <ChevronRight
                          aria-hidden="true"
                          className={`w-4 h-4 shrink-0 rtl:-scale-x-100 transition-transform duration-150 ${
                            isHighlighted ? 'text-[#18181B] translate-x-0.5' : 'text-[#A1A1AA]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Right Top Column: Light Guidance Cards or Live Search Results */}
                <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center gap-2.5 min-w-0">
                  {trimmedQuery ? (
                    <>
                      <div className="flex items-center justify-between gap-2 px-0.5">
                        <span className="text-xs font-semibold text-[#18181B]">
                          Matching opportunities
                        </span>
                        <span className="text-[11px] font-medium text-[#52525B] bg-[#F4F4F6] border border-[#E4E4E7] px-2 py-0.5 rounded-md">
                          {matchingOpportunities.length === 0
                            ? '0 found'
                            : `Top ${matchingOpportunities.length}`}
                        </span>
                      </div>

                      {matchingOpportunities.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {matchingOpportunities.map((opp) => {
                            const theme = CATEGORY_THEMES[opp.type];
                            return (
                              <button
                                key={opp.id}
                                type="button"
                                onClick={() => {
                                  setIsOpen(false);
                                  navigate(`/opportunities/${opp.slug}`);
                                }}
                                className="group/res w-full bg-white border-2 border-[#E4E4E7] hover:border-black rounded-xl px-3.5 py-2 flex items-center justify-between gap-3 text-start transition-colors"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${theme.badgeClasses}`}
                                    >
                                      {theme.label}
                                    </span>
                                    <span className="text-[11px] text-[#71717A] truncate">
                                      {opp.organizerName}
                                    </span>
                                  </div>
                                  <p className="text-[13px] font-semibold text-[#18181B] truncate mt-0.5">
                                    {opp.title}
                                  </p>
                                </div>
                                <ArrowRight
                                  aria-hidden="true"
                                  className="w-4 h-4 text-[#71717A] group-hover/res:text-[#18181B] group-hover/res:translate-x-0.5 shrink-0 transition-all rtl:-scale-x-100"
                                />
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="bg-[#FAFAFC] border-2 border-[#E4E4E7] rounded-xl p-4 space-y-2">
                          <p className="text-[13px] font-semibold text-[#18181B]">
                            No results for “{value.trim()}”
                          </p>
                          <p className="text-xs text-[#52525B] leading-relaxed">
                            Try another keyword or clear your search to browse all listings.
                          </p>
                          <div className="flex items-center gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                onChange('');
                                inputRef.current?.focus();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white border-2 border-black text-[11px] font-semibold text-[#18181B] hover:bg-[#F4F4F6] transition-colors"
                            >
                              Clear search
                            </button>
                            {activeGroup !== 'all' && (
                              <button
                                type="button"
                                onClick={() => onSelectGroup?.('all')}
                                className="px-3 py-1.5 rounded-lg bg-[#18181B] text-[11px] font-semibold text-white hover:bg-[#27272A] transition-colors"
                              >
                                Search all groups
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="bg-[#FAFAFC] border-2 border-[#E4E4E7] rounded-xl p-3 sm:p-3.5 flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="w-8 h-8 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center shrink-0"
                        >
                          <Lightbulb className="w-4 h-4 stroke-[2]" />
                        </span>
                        <p className="text-[12.5px] sm:text-[13px] text-[#3F3F46] leading-snug">
                          Search throughout <span className="font-semibold text-[#18181B]">Rally</span> using the search field above, or choose a specific filter from the left.
                        </p>
                      </div>

                      <div className="bg-[#FAFAFC] border-2 border-[#E4E4E7] rounded-xl p-3 sm:p-3.5 flex items-center gap-3.5">
                        <div aria-hidden="true" className="flex flex-col items-center gap-1 shrink-0">
                          <span className="w-6 h-6 rounded-md bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                            <ArrowUp className="w-3 h-3 stroke-[2.2]" />
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="w-6 h-6 rounded-md bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                              <ArrowLeft className="w-3 h-3 stroke-[2.2]" />
                            </span>
                            <span className="w-6 h-6 rounded-md bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                              <ArrowDown className="w-3 h-3 stroke-[2.2]" />
                            </span>
                            <span className="w-6 h-6 rounded-md bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                              <ArrowRight className="w-3 h-3 stroke-[2.2]" />
                            </span>
                          </div>
                        </div>
                        <p className="text-[12.5px] sm:text-[13px] text-[#3F3F46] leading-snug">
                          Navigate the options using the arrow keys, or press{' '}
                          <span className="font-semibold text-[#18181B]">Enter</span> to select a category filter.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Second Half of the Box: Full-Bleed Divided 5x2 Illustrated Grid */}
          {isOpen && (
            <div className="border-t-[3px] border-black w-full bg-black overflow-hidden">
              <SearchPaletteArtwork className="w-full aspect-[1121/380] block" />
            </div>
          )}
        </div>
      </div>
    </>
  );
};
