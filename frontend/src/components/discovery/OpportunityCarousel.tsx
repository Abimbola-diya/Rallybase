import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Opportunity, OpportunityType } from '../../types';
import { useSequentialEyeSlot } from '../../lib/use-icon-animation';
import { OpportunityCard } from './OpportunityCard';
import {
  BentoVectorStyleId,
  CATEGORY_PLAYFUL_PALETTE,
  CardLayoutRhythmId,
  CardStyleId,
  CarouselEdgeModeId,
  HackathonColorSyncMode,
} from './cardThemePresets';

interface OpportunityCarouselProps {
  opportunities: Opportunity[];
  selectedInterests: string[];
  cardBaseBeat: number;
  categoryLabel: string;
  mode: 'carousel' | 'grid';
  cardStyle?: CardStyleId;
  colorSyncMode?: HackathonColorSyncMode;
  bentoVector?: BentoVectorStyleId;
  layoutRhythm?: CardLayoutRhythmId;
  edgeMode?: CarouselEdgeModeId;
}

interface ScrollState {
  activeIndex: number;
  visibleCount: number;
  canPrev: boolean;
  canNext: boolean;
}

function getTrackMetrics(track: HTMLDivElement, total: number) {
  const children = Array.from(track.children) as HTMLElement[];
  if (children.length === 0) {
    return {
      stepPx: 1,
      perView: 1,
      maxStart: 0,
      activeIndex: 0,
      maxScrollLeft: 0,
    };
  }

  const cs = getComputedStyle(track);
  const padX = parseFloat(cs.paddingLeft || '0') + parseFloat(cs.paddingRight || '0');
  const contentWidth = Math.max(1, track.clientWidth - padX);
  const stepPx =
    children.length >= 2
      ? Math.max(1, children[1].offsetLeft - children[0].offsetLeft)
      : Math.max(1, children[0].offsetWidth);
  const perView = Math.max(1, Math.min(total, Math.floor((contentWidth + 24) / stepPx) || 1));
  const maxStart = Math.max(0, total - perView);
  const activeIndex = Math.max(0, Math.min(maxStart, Math.round(track.scrollLeft / stepPx)));
  const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);

  return { stepPx, perView, maxStart, activeIndex, maxScrollLeft };
}

function measureTrackState(track: HTMLDivElement, total: number): ScrollState {
  const { perView, activeIndex, maxScrollLeft } = getTrackMetrics(track, total);

  return {
    activeIndex,
    visibleCount: Math.min(perView, total),
    canPrev: track.scrollLeft > 4,
    canNext: track.scrollLeft < maxScrollLeft - 4,
  };
}

interface CarouselArrowButtonProps {
  direction: 'prev' | 'next';
  disabled: boolean;
  label: string;
  bgColor: string;
  iconColor: string;
  onClick: () => void;
}

const CarouselArrowButton: React.FC<CarouselArrowButtonProps> = ({
  direction,
  disabled,
  label,
  bgColor,
  iconColor,
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [pulseCount, setPulseCount] = useState(0);
  const sign = direction === 'next' ? 1 : -1;
  const Icon = direction === 'next' ? ArrowRight : ArrowLeft;

  const handlePress = () => {
    if (!prefersReducedMotion) {
      setPulseCount((prev) => prev + 1);
    }
    onClick();
  };

  return (
    <button
      type="button"
      data-carousel-nav={direction}
      onClick={handlePress}
      disabled={disabled}
      aria-label={label}
      style={{ backgroundColor: bgColor, color: iconColor }}
      className="group/nav relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full overflow-hidden disabled:opacity-35 disabled:pointer-events-none transition-[transform,opacity,filter] duration-150 hover:scale-[1.05] hover:brightness-105 active:scale-[0.94] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className={`relative w-6 h-6 inline-flex items-center justify-center transition-transform duration-200 ease-out ${
          direction === 'next'
            ? 'group-hover/nav:translate-x-0.5'
            : 'group-hover/nav:-translate-x-0.5'
        }`}
      >
        <AnimatePresence initial={false} mode="sync">
          <motion.span
            key={pulseCount}
            initial={prefersReducedMotion ? false : { x: -24 * sign, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { x: 24 * sign, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 inline-flex items-center justify-center"
          >
            <Icon className="w-6 h-6 stroke-[2.75] rtl:-scale-x-100" />
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
};

/**
 * Renders 3 OpportunityCards per desktop viewport (2 on tablet, 1 on mobile) in a horizontal
 * snap-scroll carousel with Next/Prev controls, or a 3-column grid when filtered.
 */
export const OpportunityCarousel: React.FC<OpportunityCarouselProps> = ({
  opportunities,
  selectedInterests,
  cardBaseBeat,
  categoryLabel,
  mode,
  cardStyle = 'bento_ticket',
  colorSyncMode = 'match_bento',
  bentoVector = 'mix_alternating',
  layoutRhythm = 'full_prize_rows',
  edgeMode = 'current',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const depthRafRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const initialPerView =
    typeof window !== 'undefined'
      ? window.innerWidth >= 1280
        ? 3
        : window.innerWidth >= 768
          ? 2
          : 1
      : 3;
  const [scrollState, setScrollState] = useState<ScrollState>({
    activeIndex: 0,
    visibleCount: Math.min(initialPerView, opportunities.length || initialPerView),
    canPrev: false,
    canNext: opportunities.length > initialPerView,
  });
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotDirection, setSlotDirection] = useState<-1 | 1>(1);
  const [slotPerView, setSlotPerView] = useState(initialPerView);

  const isSlotSwap = mode === 'carousel' && edgeMode === 'slot_swap';
  const usesBleed =
    edgeMode === 'bleed' ||
    edgeMode === 'fade' ||
    edgeMode === 'depth' ||
    edgeMode === 'peek';
  const showsEdgeFade = edgeMode === 'fade' || edgeMode === 'peek';

  const applyDepthStyles = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];

    if (edgeMode !== 'depth' || mode !== 'carousel') {
      for (const child of children) {
        child.style.transform = '';
        child.style.opacity = '';
      }
      return;
    }

    const padLeft = parseFloat(getComputedStyle(track).paddingLeft || '0');
    const padRight = parseFloat(getComputedStyle(track).paddingRight || '0');
    const viewLeft = track.scrollLeft + padLeft;
    const viewRight = track.scrollLeft + track.clientWidth - padRight;

    for (const child of children) {
      const left = child.offsetLeft;
      const width = Math.max(1, child.offsetWidth);
      const right = left + width;
      const visiblePx = Math.max(0, Math.min(right, viewRight) - Math.max(left, viewLeft));
      const ratio = Math.max(0, Math.min(1, visiblePx / width));
      const eased = 1 - Math.pow(1 - ratio, 2);
      const scale = 0.93 + 0.07 * eased;
      const opacity = 0.28 + 0.72 * eased;

      child.style.transform = `scale(${scale.toFixed(4)})`;
      child.style.opacity = `${opacity.toFixed(3)}`;
    }
  }, [edgeMode, mode]);

  const syncMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track || mode !== 'carousel' || isSlotSwap) return;
    setScrollState(measureTrackState(track, opportunities.length));

    if (edgeMode === 'depth') {
      if (depthRafRef.current !== null) cancelAnimationFrame(depthRafRef.current);
      depthRafRef.current = requestAnimationFrame(() => {
        applyDepthStyles();
        depthRafRef.current = null;
      });
    }
  }, [mode, isSlotSwap, opportunities.length, edgeMode, applyDepthStyles]);

  useEffect(() => {
    if (typeof window === 'undefined' || !isSlotSwap) return;
    const updatePerView = () => {
      const next =
        window.innerWidth >= 1280 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      setSlotPerView(next);
      setSlotIndex((prev) =>
        Math.max(0, Math.min(prev, Math.max(0, opportunities.length - next)))
      );
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, [isSlotSwap, opportunities.length]);

  const effectiveVisibleCount = isSlotSwap
    ? Math.min(slotPerView, opportunities.length || slotPerView)
    : scrollState.visibleCount;
  const effectiveActiveIndex = isSlotSwap
    ? Math.max(0, Math.min(slotIndex, Math.max(0, opportunities.length - slotPerView)))
    : scrollState.activeIndex;

  const slotCount =
    mode === 'carousel'
      ? Math.max(1, effectiveVisibleCount)
      : Math.max(1, opportunities.length);
  const activeEyeSlot = useSequentialEyeSlot(
    slotCount,
    opportunities.length > 0
  );
  const activeEyeCardIdx =
    mode === 'carousel'
      ? Math.min(opportunities.length - 1, effectiveActiveIndex + activeEyeSlot)
      : activeEyeSlot;

  useEffect(() => {
    if (mode !== 'carousel' || isSlotSwap) return;
    const track = trackRef.current;
    if (!track) return;

    track.scrollTo({ left: 0, behavior: 'auto' });
    const raf = requestAnimationFrame(() => {
      syncMetrics();
      applyDepthStyles();
    });
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncMetrics();
            applyDepthStyles();
          })
        : null;
    resizeObserver?.observe(track);

    return () => {
      cancelAnimationFrame(raf);
      if (depthRafRef.current !== null) cancelAnimationFrame(depthRafRef.current);
      resizeObserver?.disconnect();
    };
  }, [mode, isSlotSwap, opportunities.length, categoryLabel, edgeMode, syncMetrics, applyDepthStyles]);

  const scrollByCard = (delta: -1 | 1) => {
    if (isSlotSwap) {
      const maxStart = Math.max(0, opportunities.length - slotPerView);
      const nextIdx = Math.max(0, Math.min(maxStart, effectiveActiveIndex + delta));
      if (nextIdx !== effectiveActiveIndex) {
        setSlotDirection(delta);
        setSlotIndex(nextIdx);
      }
      return;
    }

    const track = trackRef.current;
    if (!track) return;
    const { stepPx, maxStart, activeIndex: currentIdx } = getTrackMetrics(
      track,
      opportunities.length
    );
    const nextIdx = Math.max(0, Math.min(maxStart, currentIdx + delta));

    track.scrollTo({
      left: nextIdx * stepPx,
      behavior: 'smooth',
    });
  };

  if (mode === 'grid') {
    return (
      <motion.div
        layout
        data-cursor-grid
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6"
      >
        {opportunities.map((opportunity, cardIdx) => {
          const isMatched =
            selectedInterests.length > 0 &&
            opportunity.tags.some((tag) => selectedInterests.includes(tag));

          return (
            <OpportunityCard
              key={opportunity.id}
              opportunity={opportunity}
              isMatched={isMatched}
              swarmBeat={cardBaseBeat + cardIdx * 0.24}
              cardStyle={cardStyle}
              colorSyncMode={colorSyncMode}
              cardIndex={cardIdx}
              bentoVector={bentoVector}
              isEyeTurn={cardIdx === activeEyeCardIdx}
              layoutRhythm={layoutRhythm}
            />
          );
        })}
      </motion.div>
    );
  }

  const resolvedCategoryType: OpportunityType =
    opportunities[0]?.type || 'hackathon';
  const navPalette =
    CATEGORY_PLAYFUL_PALETTE[resolvedCategoryType] ||
    CATEGORY_PLAYFUL_PALETTE.hackathon;

  const canPrevControl = isSlotSwap
    ? effectiveActiveIndex > 0
    : scrollState.canPrev;
  const canNextControl = isSlotSwap
    ? effectiveActiveIndex + slotPerView < opportunities.length
    : scrollState.canNext;

  const rangeStart = opportunities.length === 0 ? 0 : effectiveActiveIndex + 1;
  const rangeEnd = Math.min(
    opportunities.length,
    effectiveActiveIndex + effectiveVisibleCount
  );

  const cardWidthClass =
    edgeMode === 'peek'
      ? 'w-[84%] md:w-[calc(44%-10px)] xl:w-[calc(31%-14px)]'
      : 'w-full md:w-[calc(50%-12px)] xl:w-[calc(33.333%-16px)]';

  const trackViewport = isSlotSwap ? (
    <div
      data-carousel-edge={edgeMode}
      className="relative overflow-hidden py-1"
    >
      <AnimatePresence initial={false} mode="popLayout" custom={slotDirection}>
        <motion.div
          key={`${effectiveActiveIndex}-${slotPerView}`}
          custom={slotDirection}
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { x: slotDirection * 42, opacity: 0 }
          }
          animate={{ x: 0, opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { x: slotDirection * -42, opacity: 0 }
          }
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          data-cursor-grid
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 px-1"
        >
          {opportunities
            .slice(effectiveActiveIndex, effectiveActiveIndex + slotPerView)
            .map((opportunity, localIdx) => {
              const cardIdx = effectiveActiveIndex + localIdx;
              const isMatched =
                selectedInterests.length > 0 &&
                opportunity.tags.some((tag) => selectedInterests.includes(tag));

              return (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  isMatched={isMatched}
                  swarmBeat={cardBaseBeat + localIdx * 0.24}
                  cardStyle={cardStyle}
                  colorSyncMode={colorSyncMode}
                  cardIndex={cardIdx}
                  bentoVector={bentoVector}
                  isEyeTurn={cardIdx === activeEyeCardIdx}
                  layoutRhythm={layoutRhythm}
                />
              );
            })}
        </motion.div>
      </AnimatePresence>
    </div>
  ) : (
    <div
      data-carousel-edge={edgeMode}
      className={`relative ${
        usesBleed ? '-mx-4 sm:-mx-8 lg:-mx-12' : ''
      } ${
        edgeMode === 'framed_rail'
          ? 'rounded-[24px] bg-[#E8E8EE]/80 border border-[#18181B]/10 p-3 sm:p-4'
          : ''
      }`}
    >
      <div
        ref={trackRef}
        onScroll={syncMetrics}
        data-cursor-grid
        tabIndex={0}
        aria-label={`${categoryLabel} cards carousel`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollByCard(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollByCard(-1);
          }
        }}
        className={`flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-5 sm:gap-6 pt-1 pb-3 no-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30 rounded-2xl ${
          usesBleed
            ? 'px-4 sm:px-8 lg:px-12 scroll-px-4 sm:scroll-px-8 lg:scroll-px-12'
            : 'px-1 scroll-px-1'
        }`}
      >
        {opportunities.map((opportunity, cardIdx) => {
          const isMatched =
            selectedInterests.length > 0 &&
            opportunity.tags.some((tag) => selectedInterests.includes(tag));

          return (
            <div
              key={opportunity.id}
              className={`${cardWidthClass} shrink-0 snap-start transition-[transform,opacity] duration-150 ease-out origin-center`}
            >
              <OpportunityCard
                opportunity={opportunity}
                isMatched={isMatched}
                swarmBeat={cardBaseBeat + cardIdx * 0.24}
                disableSwarm={cardIdx >= effectiveVisibleCount}
                cardStyle={cardStyle}
                colorSyncMode={colorSyncMode}
                cardIndex={cardIdx}
                bentoVector={bentoVector}
                isEyeTurn={cardIdx === activeEyeCardIdx}
                layoutRhythm={layoutRhythm}
              />
            </div>
          );
        })}
      </div>

      {showsEdgeFade && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14 z-10 bg-gradient-to-r from-[#F3F3F6] via-[#F3F3F6]/75 to-transparent transition-opacity duration-200 ${
              canPrevControl ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14 z-10 bg-gradient-to-l from-[#F3F3F6] via-[#F3F3F6]/75 to-transparent transition-opacity duration-200 ${
              canNextControl ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {trackViewport}

      {opportunities.length > 0 && (
        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="text-xs font-medium text-[#52525B] tabular-nums">
            Showing {rangeStart === rangeEnd ? rangeStart : `${rangeStart}–${rangeEnd}`} of {opportunities.length} {categoryLabel.toLowerCase()}
          </span>

          <div className="flex items-center gap-3">
            <CarouselArrowButton
              direction="prev"
              disabled={!canPrevControl}
              label={`Previous ${categoryLabel} card`}
              bgColor={navPalette.bentoBg}
              iconColor="#FFFDF7"
              onClick={() => scrollByCard(-1)}
            />
            <CarouselArrowButton
              direction="next"
              disabled={!canNextControl}
              label={`Next ${categoryLabel} card`}
              bgColor={navPalette.bentoBg}
              iconColor="#FFFDF7"
              onClick={() => scrollByCard(1)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
