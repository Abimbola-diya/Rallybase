import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  X,
} from 'lucide-react';
import { Opportunity } from '../../types';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { GROUP_CARDS, OpportunityGroupTab } from '../../utils/opportunityGroups';
import { runSwarmChoreography, type SwarmPhase } from '../swarm/swarmEngine';
import { SwarmCursorLayer } from '../swarm/SwarmReveal';
import { AnimatedSearchPlaceholder } from './AnimatedSearchPlaceholder';
import { ThinkingFaceSearchIcon } from './ThinkingFaceSearchIcon';
import { SearchPaletteArtwork } from './SearchPaletteArtwork';
import { useShellVisualStore } from '../../store/useShellVisualStore';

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

interface ScopeVectorIcon {
  viewBox: string;
  d: string;
  fill: string;
  sizeClass: string;
  highlightBgClass: string;
}

const SCOPE_VECTOR_ICONS: Partial<Record<OpportunityGroupTab, ScopeVectorIcon>> = {
  hackathon: {
    viewBox: '23 34 74 75',
    d: 'M59.5488 35.4702C59.5721 35.4669 59.5953 35.4637 59.6185 35.4605C66.7514 34.8362 65.4075 43.6644 69.0497 46.5508C73.2502 49.6936 77.2742 44.9404 81.4277 44.3963C84.0515 44.0525 86.4125 45.993 87.0586 48.4213C88.1939 52.6653 83.5759 56.0451 84.0719 60.109C84.9161 67.0262 95.5147 63.7336 96.0782 70.7285C96.1765 71.9485 96.0528 73.0113 95.4476 74.1087C93.3499 77.9133 87.8992 76.8971 85.2613 80.0192C80.68 85.4616 90.562 90.9314 86.0997 96.3034C85.4247 97.1285 84.5308 97.7466 83.5207 98.0871C79.3809 99.4396 75.7784 95.0605 71.9271 95.1673C71.2336 95.2136 70.6582 95.5375 70.0376 95.7944C65.1484 97.8185 67.258 106.787 60.9586 107.373C60.5309 107.38 59.6057 107.412 59.2276 107.339C53.3003 106.185 55.205 99.0147 51.3008 96.2169C47.1256 93.2248 43.7986 97.5868 39.6875 98.2233C38.1846 98.456 36.7181 98.279 35.4575 97.3918C34.6262 96.7978 33.9772 95.9836 33.5835 95.0409C31.7405 90.6393 36.8988 87.1048 36.4004 82.7848C35.6033 75.877 25.5052 79.0225 24.4258 72.6308C23.0972 64.7625 32.0215 66.5852 35.3469 62.604C39.6228 57.4844 30.0112 51.6643 34.2929 46.5628C38.9969 40.7577 44.0554 48.2534 49.0247 47.5702C55.7506 46.6454 52.4065 36.5184 59.5488 35.4702Z',
    fill: '#FE894E',
    sizeClass: 'w-9 h-9',
    highlightBgClass: 'bg-[#FFF2EB]',
  },
  event: {
    viewBox: '0 0 77 44',
    d: 'M36.822 0.00479977C46.7726 -0.151294 56.4058 3.50499 63.7468 10.2241C70.6505 16.6007 75.0111 25.262 76.0218 34.6055C76.3396 37.5518 76.1996 40.1584 76.2944 43.0861L39.4977 43.095L0.0185002 43.0838C0.0228244 40.4024 -0.0777925 36.6115 0.149704 33.9891C0.907497 25.7338 4.42351 17.9743 10.1307 11.9616C17.067 4.56158 26.6825 0.254128 36.822 0.00479977Z',
    fill: '#FBA6FF',
    sizeClass: 'w-8 h-[19px]',
    highlightBgClass: 'bg-[#FDF0FF]',
  },
  grant: {
    viewBox: '0 0 70 69',
    d: 'M34.7692 0C34.966 0.222943 35.0542 1.52067 35.1039 1.87887C35.2515 2.99001 35.4662 4.09119 35.7464 5.17652C39.2058 18.6941 49.8747 28.323 62.8674 32.5654C64.9863 33.2572 67.1874 33.783 69.245 34.4731C65.1401 34.954 60.7355 36.5299 56.8949 38.0816C54.7215 38.9597 52.5051 40.502 50.5888 41.8259C44.3259 46.1525 39.6574 52.5273 37.0045 59.6313C36.2556 61.5268 35.6523 63.4482 35.1542 65.423C34.9862 66.0894 34.9295 68.0525 34.6504 68.4866C34.002 67.6156 33.3042 64.0429 32.9473 62.7535C28.9429 48.289 17.6052 37.2223 2.65434 34.608C1.87085 34.4711 0.819747 34.4963 0 34.4695C1.58245 33.9278 3.51411 33.6784 5.16202 33.2403C18.3308 29.7394 27.5467 21.7873 32.4281 8.91619C32.8002 7.91749 33.1116 6.89732 33.3605 5.86101C33.6047 4.86482 34.3521 0.512209 34.7692 0Z',
    fill: '#FACC15',
    sizeClass: 'w-8 h-8',
    highlightBgClass: 'bg-[#FEF8DC]',
  },
};

interface ScopeOption {
  id: OpportunityGroupTab;
  label: string;
  vectorIcon: ScopeVectorIcon;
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
  vectorIcon: SCOPE_VECTOR_ICONS[card.id]!,
}));

/**
 * Full-width sharp-cornered search bar that expands upward to the top of the canvas
 * with spacious category buttons, navigation guidance cards, live search results,
 * and the right-side illustration.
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
  const searchEdge = useShellVisualStore((state) => state.searchEdge);
  const searchLength = useShellVisualStore((state) => state.searchLength);
  const searchBorder = useShellVisualStore((state) => state.searchBorder);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const paletteRootRef = useRef<HTMLDivElement | null>(null);
  const paletteOverlayRef = useRef<HTMLDivElement | null>(null);
  const paletteCursorRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [isOpen, setIsOpen] = useState(false);
  const [paletteSwarmPhase, setPaletteSwarmPhase] = useState<SwarmPhase>(() =>
    shouldReduceMotion ? 'done' : 'idle'
  );
  const [highlightedIdx, setHighlightedIdx] = useState(() => {
    const idx = SCOPE_OPTIONS.findIndex((o) => o.id === activeGroup);
    return idx >= 0 ? idx : 0;
  });

  const closePalette = () => {
    setIsOpen(false);
    setPaletteSwarmPhase(shouldReduceMotion ? 'done' : 'idle');
  };

  useLayoutEffect(() => {
    if (!isOpen || shouldReduceMotion) return;
    if ((inputRef.current?.value ?? '').trim().length > 0) return;

    const rootEl = paletteRootRef.current;
    const overlayEl = paletteOverlayRef.current;
    if (!rootEl || !overlayEl) return;

    let cancelled = false;
    const teardown = runSwarmChoreography({
      rootEl,
      overlayEl,
      cursorEls: paletteCursorRefs.current,
      beatStep: 0.34,
      startDelay: 0.03,
      maxCursors: 4,
      onComplete: () => {
        if (!cancelled) {
          setPaletteSwarmPhase('done');
        }
      },
    });

    setPaletteSwarmPhase('animating');

    return () => {
      cancelled = true;
      teardown();
    };
  }, [isOpen, shouldReduceMotion]);

  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(true);
        const idx = SCOPE_OPTIONS.findIndex((o) => o.id === activeGroup);
        setHighlightedIdx(idx >= 0 ? idx : 0);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [activeGroup]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideMouseDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setPaletteSwarmPhase(shouldReduceMotion ? 'done' : 'idle');
      }
    };

    document.addEventListener('mousedown', handleOutsideMouseDown);
    return () => document.removeEventListener('mousedown', handleOutsideMouseDown);
  }, [isOpen, shouldReduceMotion]);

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
    if (shouldReduceMotion || value.trim().length > 0) {
      setPaletteSwarmPhase('done');
    }
    const idx = SCOPE_OPTIONS.findIndex((o) => o.id === activeGroup);
    setHighlightedIdx(idx >= 0 ? idx : 0);
  };

  const handleSelectScope = (scopeId: OpportunityGroupTab) => {
    const nextGroup = activeGroup === scopeId && !trimmedQuery ? 'all' : scopeId;
    onSelectGroup?.(nextGroup);
    if (!trimmedQuery) {
      closePalette();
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
      closePalette();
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
        closePalette();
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

  const searchRadiusClass =
    searchEdge === 'pill'
      ? 'rounded-full'
      : searchEdge === 'rounded'
        ? 'rounded-xl'
        : 'rounded-none';

  const searchLengthClass =
    !isOpen && searchLength === 'compact' ? 'max-w-[820px] mx-auto' : '';

  const searchBorderClass =
    searchBorder === 'light'
      ? 'border border-[#E5E5EA] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#D4D4DC] focus-within:border-[#A1A1AA]'
      : searchBorder === 'medium'
        ? 'border border-[#3F3F46] hover:border-[#18181B] focus-within:border-black'
        : 'border-[2.5px] border-black';

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={closePalette}
          className="fixed inset-0 z-30 bg-[#090319]/10 backdrop-blur-[1px]"
        />
      )}

      <div
        ref={wrapperRef}
        onKeyDown={handleKeyDown}
        onBlurCapture={(e) => {
          const nextTarget = e.relatedTarget as Node | null;
          if (nextTarget && !wrapperRef.current?.contains(nextTarget)) {
            closePalette();
          }
        }}
        className={`flex-1 min-w-0 ${isOpen ? 'static z-40' : 'relative z-10'}`}
      >
        {/* Preserves the 49px flow slot so cards below never shift when palette lifts to top */}
        {isOpen && <div aria-hidden="true" className="h-[49px]" />}

        <div
          ref={isOpen ? paletteRootRef : undefined}
          data-swarm-phase={isOpen ? paletteSwarmPhase : undefined}
          className={
            isOpen
              ? 'absolute -top-3 -inset-x-2 sm:-top-5 sm:-inset-x-4 z-40 rounded-2xl p-4 sm:p-6 shadow-[0_24px_56px_-12px_rgba(9,3,25,0.18)]'
              : 'relative w-full'
          }
        >
          {isOpen && (
            <div
              aria-hidden="true"
              data-swarm-box="card"
              data-swarm-beat="0"
              data-swarm-shade="#D6DAE5"
              data-swarm-hold="0.5"
              className={`pointer-events-none absolute inset-0 rounded-2xl bg-[#FEFEFE] ${
                searchBorder === 'light'
                  ? 'border border-[#E4E4E7]'
                  : searchBorder === 'medium'
                    ? 'border border-[#3F3F46]'
                    : 'border-[3px] border-black'
              }`}
            />
          )}

          {/* Persistent search bar (edge, length, and border toggleable via compare controls) */}
          <div
            data-search-bar-container
            data-search-edge={searchEdge}
            data-search-length={searchLength}
            data-search-border={searchBorder}
            data-swarm-box={isOpen ? undefined : 'tray'}
            data-swarm-beat={isOpen ? undefined : '1.85'}
            className={`relative z-10 w-full ${searchLengthClass} bg-white ${searchBorderClass} ${searchRadiusClass} overflow-hidden transition-[max-width,border-radius,border-color,background-color,box-shadow] duration-200 focus-within:bg-[#FAFAFC] ${isOpen ? '!opacity-100' : ''
              }`}
          >
            <label htmlFor={id} className="sr-only">
              Search opportunities
            </label>
            <ThinkingFaceSearchIcon
              className={`w-9 h-9 sm:w-[40px] sm:h-[40px] absolute top-1/2 -translate-y-1/2 pointer-events-none z-10 ${searchEdge === 'pill' ? 'start-3.5 sm:start-4' : 'start-2.5 sm:start-3'
                }`}
            />
            <AnimatedSearchPlaceholder
              active={!isOpen && !value && !shouldReduceMotion}
              initialDelayMs={1400}
            />
            <input
              ref={inputRef}
              id={id}
              type="search"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={isOpen || shouldReduceMotion ? placeholder : ''}
              aria-label="Search hackathons, grants, and tech events"
              value={value}
              onFocus={handleOpen}
              onClick={handleOpen}
              onChange={(e) => {
                if (!isOpen) setIsOpen(true);
                if (e.target.value.trim()) setPaletteSwarmPhase('done');
                onChange(e.target.value);
              }}
              className={`relative z-10 w-full ${searchRadiusClass} bg-transparent text-[#18181B] placeholder:text-[#63636B] ps-[56px] sm:ps-[62px] py-2.5 sm:py-3 text-base sm:text-[13.5px] min-h-[44px] [&::-webkit-search-cancel-button]:appearance-none focus-visible:outline-none ${isOpen ? 'pe-20' : value ? 'pe-10' : 'pe-10 sm:pe-28'
                }`}
            />

            <div
              className={`absolute top-1/2 -translate-y-1/2 flex items-center gap-1.5 z-20 ${searchEdge === 'pill' ? 'end-3.5' : 'end-2.5'
                }`}
            >
              {!isOpen && !value && (
                <div
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#52525B] pointer-events-none select-none me-1"
                >
                  <kbd className="px-1.5 py-0.5 rounded bg-[#F4F4F6] border border-[#D4D4D8] text-[#18181B] font-mono text-[10.5px]">
                    Ctrl
                  </kbd>
                  <span>+</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#F4F4F6] border border-[#D4D4D8] text-[#18181B] font-mono text-[10.5px]">
                    K
                  </kbd>
                </div>
              )}

              {value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className={`w-7 h-7 ${searchEdge === 'square' ? 'rounded-none' : 'rounded-full'
                    } inline-flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-black/5 transition-colors`}
                >
                  <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                </button>
              )}

              {isOpen && (
                <button
                  type="button"
                  onClick={() => {
                    closePalette();
                    inputRef.current?.blur();
                  }}
                  className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#52525B] bg-[#F4F4F6] border border-[#D4D4D8] rounded hover:text-[#18181B] hover:border-black transition-colors"
                >
                  Esc
                </button>
              )}
            </div>
          </div>

          {/* Spacious Expanded Light Body */}
          {isOpen && (
            <div className="relative mt-4 sm:mt-5 flex flex-col md:flex-row items-stretch gap-4 sm:gap-6 min-h-[252px]">
              {/* Left Column: 3 Spacious Category Buttons */}
              <div
                role="listbox"
                aria-label="Filter search by category"
                className="relative z-10 w-full md:w-[260px] lg:w-[278px] shrink-0 flex flex-col justify-between gap-2.5 sm:gap-3"
              >
                {SCOPE_OPTIONS.map((opt, idx) => {
                  const isHighlighted = highlightedIdx === idx;
                  const isSelectedScope = activeGroup === opt.id;
                  const count = counts?.[opt.id];
                  const cardBeat = 0.9 + idx * 0.28;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={isSelectedScope}
                      data-swarm-box="card"
                      data-swarm-beat={cardBeat}
                      data-swarm-shade="#CFD3DF"
                      data-swarm-hold="0.58"
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => handleSelectScope(opt.id)}
                      className={`w-full flex-1 min-h-[68px] sm:min-h-[74px] flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border-2 text-start transition-colors duration-150 ${isHighlighted
                        ? `${opt.vectorIcon.highlightBgClass} border-black text-[#18181B]`
                        : 'bg-white border-[#E4E4E7] text-[#3F3F46] hover:border-[#A1A1AA] hover:bg-[#FAFAFC]'
                        }`}
                    >
                      <span className="flex items-center gap-3.5 min-w-0">
                        <span
                          data-swarm-media
                          data-swarm-beat={cardBeat + 0.44}
                          className="w-10 h-10 flex items-center justify-center shrink-0"
                        >
                          <svg
                            viewBox={opt.vectorIcon.viewBox}
                            fill="none"
                            aria-hidden="true"
                            className={opt.vectorIcon.sizeClass}
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path d={opt.vectorIcon.d} fill={opt.vectorIcon.fill} />
                          </svg>
                        </span>
                        <span className="min-w-0 space-y-0.5">
                          <span
                            data-swarm-text
                            data-swarm-beat={cardBeat + 0.54}
                            className="block text-[14px] font-semibold text-[#18181B] truncate"
                          >
                            {opt.label}
                          </span>
                          {typeof count === 'number' && (
                            <span
                              data-swarm-quiet
                              data-swarm-beat={cardBeat + 0.7}
                              className="block text-[11.5px] text-[#71717A] leading-tight"
                            >
                              {count} {count === 1 ? 'listing' : 'listings'}
                            </span>
                          )}
                        </span>
                      </span>

                      <span data-swarm-quiet data-swarm-beat={cardBeat + 0.7} className="shrink-0">
                        <ChevronRight
                          aria-hidden="true"
                          className={`w-4 h-4 rtl:-scale-x-100 transition-transform duration-150 ${isHighlighted ? 'text-[#18181B] translate-x-0.5' : 'text-[#A1A1AA]'
                            }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Middle Column: Spacious Guidance Cards or Live Search Results */}
              <div className="relative z-10 flex-1 min-w-0 md:max-w-[385px] lg:max-w-[420px] flex flex-col justify-center gap-3.5">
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
                      <div className="flex flex-col gap-2.5">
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
                              className="group/res w-full bg-white border-2 border-[#E4E4E7] hover:border-black rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-start transition-colors"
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
                                <p className="text-[13.5px] font-semibold text-[#18181B] truncate mt-1">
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
                      <div className="bg-white border-2 border-[#E4E4E7] rounded-xl p-5 space-y-2.5">
                        <p className="text-[13.5px] font-semibold text-[#18181B]">
                          No results for “{value.trim()}”
                        </p>
                        <p className="text-xs text-[#52525B] leading-relaxed">
                          Try another keyword or clear your search to browse all listings.
                        </p>
                        <div className="flex items-center gap-2 pt-1">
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
                    <div
                      data-swarm-box="card"
                      data-swarm-beat="1.02"
                      data-swarm-shade="#CFD3DF"
                      data-swarm-hold="0.58"
                      className="bg-white border-2 border-[#E4E4E7] rounded-xl p-4 sm:p-5 flex items-center gap-4"
                    >
                      <span
                        aria-hidden="true"
                        data-swarm-media
                        data-swarm-beat="1.44"
                        className="w-12 h-12 flex items-center justify-center shrink-0"
                      >
                        <svg
                          viewBox="25 16 158 180"
                          fill="none"
                          aria-hidden="true"
                          className="w-12 h-12"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M85.5273 154.909C84.6718 130.897 62.4781 119.664 62.1274 95.5844C61.9619 84.2163 65.0268 73.9 72.8902 65.4596C80.1841 57.6169 90.3199 53.0288 101.026 52.7237C125.805 51.94 143.695 67.518 144.951 92.6425C146.07 115.041 129.145 125.978 122.883 145.575C120.961 151.622 122.006 161.288 121.766 167.828C121.714 169.25 121.893 172.261 121.71 173.49C121.261 189.366 101.768 196.526 90.614 185.648C84.9366 180.112 85.5097 174.101 85.5117 166.777L85.5273 154.909Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M110.453 154.92C110.436 151.649 110.272 146.156 110.606 143.088C110.71 145.084 110.35 153.936 110.852 154.936C111.193 154.94 111.522 154.949 111.862 154.926C115.101 154.93 118.442 154.889 121.672 154.944C121.699 160.996 121.556 167.515 121.71 173.49C121.262 189.366 101.769 196.526 90.6145 185.649C84.937 180.112 85.5101 174.101 85.5121 166.777L85.5277 154.909C89.2321 154.946 92.9364 154.945 96.6408 154.903C96.6907 152.229 96.7089 149.553 96.6953 146.878L96.7273 147.07C96.9697 148.61 96.6879 154.286 97.0306 154.901C97.3689 154.911 97.7406 154.932 98.0761 154.923L110.453 154.92Z"
                            fill="#333B46"
                          />
                          <path
                            d="M94.1738 104.521C95.4931 104.481 97.9627 104.039 99.0479 103.326C101.308 101.839 101.416 103.982 103.649 103.932L103.777 103.928C104.778 103.901 107.72 102.823 107.857 102.869C109.8 103.53 110.612 104.107 112.985 104.131C112.332 108.557 112.017 113.331 111.612 117.806C111.151 122.906 110.647 127.967 110.606 133.088C110.272 136.156 110.436 141.649 110.453 144.92L98.0763 144.923C98.1039 138.825 98.2894 131.987 97.6064 125.962C96.8307 119.121 95.9916 111.107 94.1738 104.521Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M92.877 114.484C88.8491 113.918 86.5821 113.212 83.9647 109.918C80.9186 106.084 81.1732 98.8923 87.4759 99.7349C90.4596 100.134 91.7884 104.253 92.4105 106.702C92.9837 108.959 93.6257 111.183 94.1811 113.435C95.7744 113.007 98.1469 112.551 99.3228 111.521C99.1069 110.925 98.6925 110.31 98.495 109.928C98.1655 109.293 98.2783 106.199 98.6567 105.77C101.783 102.226 102.947 107.74 101.943 110.046C101.593 110.849 101.92 111.552 102.269 112.016C103.185 112.501 106.06 112.495 106.57 111.543L106.511 111.404C105.6 109.214 105.279 106.347 106.187 104.155C107.363 101.313 109.879 103.547 110.591 105.566C111.45 108.002 108.205 110.622 110.12 112.173C110.85 112.612 112.471 112.64 113.341 112.701C113.95 108.905 114.529 103.425 117.965 101.154C121.791 98.6257 124.111 101.07 125.196 104.561C124.257 109.712 119.267 113.229 114.323 113.981C113.419 121.787 112.474 130.584 112.155 138.394C112.014 141.957 111.924 145.522 111.885 149.087C111.869 150.866 111.959 153.214 111.862 154.926C111.521 154.949 111.192 154.94 110.851 154.936C110.349 153.936 110.709 145.084 110.605 143.088C110.647 137.967 111.15 132.906 111.612 127.806C112.017 123.33 112.332 118.557 112.984 114.131C110.612 114.107 109.799 113.53 107.856 112.869C107.719 112.822 104.777 113.901 103.776 113.928L103.648 113.932C101.415 113.982 101.307 111.839 99.0472 113.326C97.962 114.039 95.4924 114.48 94.1731 114.521C95.9909 121.107 96.83 129.121 97.6057 135.962C98.2887 141.987 98.1032 148.825 98.0756 154.923C97.7401 154.932 97.3684 154.911 97.0301 154.901C96.6874 154.285 96.9692 148.61 96.7268 147.07L96.6948 146.878C96.5025 140.366 96.2461 133.659 95.209 127.228C94.5312 123.026 94.0199 118.576 92.877 114.484Z"
                            fill="black"
                          />
                          <path
                            d="M85.7483 100.842C85.9953 100.833 86.2428 100.844 86.4882 100.873C87.848 101.028 88.2598 101.586 89.1429 102.487C90.5415 103.912 92.5649 111.179 92.3434 112.894C91.9929 113.034 90.9523 112.766 90.5129 112.679C89.9727 112.516 89.381 112.345 88.8593 112.134C84.6379 110.419 80.7221 104.021 85.7483 100.842Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M119.866 101.658C122.344 101.568 124.365 102.838 123.74 105.714C123.201 108.193 119.872 110.267 117.713 111.476C116.701 111.923 115.621 112.181 114.553 112.473C115.671 108.181 115.478 104.102 119.866 101.658Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M108.01 104.149C109.049 104.712 109.2 105.85 109.474 106.914C109.089 108.485 108.842 109.075 108.174 110.536C105.938 109.095 106.289 105.981 108.01 104.149Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M100.007 105.898C101.623 106.571 100.916 109.025 100.48 110.228L100.057 110.118C99.3619 109.141 99.6391 106.977 100.007 105.898Z"
                            fill="#FBC741"
                          />
                          <path
                            d="M102.855 21.3079C103.251 21.3286 104.203 21.3328 104.165 21.8658C103.976 24.5082 104.711 40.6293 103.884 42.0329C103.511 41.9556 103.206 41.8449 102.844 41.7247C102.59 41.2552 102.599 22.9932 102.855 21.3079Z"
                            fill="#020202"
                          />
                          <path
                            d="M148.816 120.157C150.297 120.07 153.535 122.246 154.963 123.073L163.492 127.984C164.662 128.663 166.899 129.828 167.242 131.119C165.192 130.977 151.913 122.78 149.289 121.26C148.777 120.963 148.862 120.687 148.816 120.157Z"
                            fill="#020202"
                          />
                          <path
                            d="M67.0643 30.4921C67.3856 30.6728 67.4639 30.7273 67.7201 31.1577C71.083 36.8092 74.7111 42.662 77.6358 48.53C77.5785 48.7982 77.5309 49.0203 77.4932 49.1958C76.9338 48.9584 76.7645 48.9602 76.3788 48.3467C72.9984 42.9686 69.8147 37.3127 66.7154 31.7646C66.5023 31.383 66.8828 30.8264 67.0643 30.4921Z"
                            fill="#020202"
                          />
                          <path
                            d="M40.0127 57.5013C42.0361 57.4739 55.1345 65.7865 57.5679 66.9814C58.1315 67.2582 58.1107 67.7702 58.2252 68.3466C57.5558 68.4009 56.9956 68.2046 56.4218 67.8549C51.0904 64.6045 45.3129 61.8607 40.2304 58.2566C40.2304 58.2566 40.0289 57.5572 40.0127 57.5013Z"
                            fill="#020202"
                          />
                          <path
                            d="M57.3605 120.184C57.8324 120.197 57.8454 120.203 58.2388 120.484L58.1551 120.941C57.1779 121.829 53.5523 123.798 52.2338 124.554L40.9042 131.012C40.5595 131.255 40.7492 131.201 40.3103 131.154C40.1417 130.772 40.201 130.879 40.3346 130.368C41.7286 128.689 54.6538 121.63 57.3605 120.184Z"
                            fill="#020202"
                          />
                          <path
                            d="M166.805 57.521C167.081 57.6564 166.957 57.5901 167.159 57.9158C166.637 58.9104 151.396 67.4888 149.432 68.4472C149.112 68.1788 149.109 68.1005 148.943 67.7019L149.107 67.3496C151.737 65.5265 164.163 58.3348 166.805 57.521Z"
                            fill="#020202"
                          />
                          <path
                            d="M139.916 30.6866C140.138 30.825 140.184 30.9928 140.299 31.2308C140.036 32.9046 131.441 47.6957 130.09 49.0265C129.746 48.7899 129.858 48.8975 129.695 48.4454C130.076 46.7862 138.686 32.0097 139.916 30.6866Z"
                            fill="#020202"
                          />
                          <path
                            d="M155.979 93.6999C160.984 93.534 170.841 93.6027 176.256 93.7553C176.509 93.7623 176.604 94.448 176.686 94.775C174.533 94.9519 170.682 94.8564 168.398 94.864C164.597 94.8762 160.274 94.9929 156.512 94.8205C156.022 94.4277 156.157 94.45 155.979 93.6999Z"
                            fill="#020202"
                          />
                          <path
                            d="M30.3066 93.6771C32.8891 93.6689 50.1791 93.3913 51.0264 94.054L51.067 94.6158C49.1444 94.9257 44.1633 94.8824 41.9516 94.8644C38.4964 94.8364 34.158 95.019 30.7791 94.8125C30.3046 94.465 30.4317 94.4045 30.3066 93.6771Z"
                            fill="#020202"
                          />
                        </svg>
                      </span>
                      <p
                        data-swarm-text
                        data-swarm-beat="1.56"
                        className="flex-1 min-w-0 text-[13px] text-[#3F3F46] leading-relaxed"
                      >
                        Search throughout <span className="font-semibold text-[#18181B]">Rally</span> using the search field above, or choose a category from the left.
                      </p>
                    </div>

                    <div
                      data-swarm-box="card"
                      data-swarm-beat="1.3"
                      data-swarm-shade="#CFD3DF"
                      data-swarm-hold="0.58"
                      className="bg-white border-2 border-[#E4E4E7] rounded-xl p-4 sm:p-5 flex items-center gap-4"
                    >
                      <div
                        aria-hidden="true"
                        data-swarm-media
                        data-swarm-beat="1.72"
                        className="flex flex-col items-center gap-1.5 shrink-0"
                      >
                        <span className="w-8 h-8 rounded-lg bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                          <ArrowUp className="w-3.5 h-3.5 stroke-[2.2]" />
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="w-8 h-8 rounded-lg bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                            <ArrowLeft className="w-3.5 h-3.5 stroke-[2.2]" />
                          </span>
                          <span className="w-8 h-8 rounded-lg bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                            <ArrowDown className="w-3.5 h-3.5 stroke-[2.2]" />
                          </span>
                          <span className="w-8 h-8 rounded-lg bg-white border-2 border-black text-[#18181B] shadow-[0_2px_0_0_#000] flex items-center justify-center">
                            <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
                          </span>
                        </div>
                      </div>
                      <p
                        data-swarm-text
                        data-swarm-beat="1.84"
                        className="flex-1 min-w-0 text-[13px] text-[#3F3F46] leading-relaxed"
                      >
                        Navigate the options using the arrow keys, or press{' '}
                        <span className="font-semibold text-[#18181B]">Enter</span> to jump to a category.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Right Edge Illustration Backdrop (behind cards) + Cartoon Avatar (atop card) */}
              <div
                aria-hidden="true"
                data-swarm-media
                data-swarm-beat="1.34"
                className="hidden md:block pointer-events-none select-none absolute -top-5 -bottom-[21px] -end-[21px] w-[300px] lg:w-[355px] z-0 rounded-ee-[13px] overflow-hidden"
              >
                <SearchPaletteArtwork layer="backdrop" className="w-full h-full rtl:-scale-x-100" />
              </div>
              <div
                aria-hidden="true"
                className="hidden md:block pointer-events-none select-none absolute -top-5 -bottom-[21px] -end-[21px] w-[300px] lg:w-[355px] z-20 rounded-ee-[13px] overflow-hidden"
              >
                <SearchPaletteArtwork
                  layer="avatar"
                  avatarSwarmBeat={2.08}
                  className="w-full h-full rtl:-scale-x-100"
                />
              </div>
            </div>
          )}

          {isOpen && paletteSwarmPhase !== 'done' && (
            <SwarmCursorLayer
              cursorRefs={paletteCursorRefs}
              overlayRef={paletteOverlayRef}
              count={4}
            />
          )}
        </div>
      </div>
    </>
  );
};
