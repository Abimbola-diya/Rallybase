import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Opportunity } from '../../types';
import { OpportunityCard } from './OpportunityCard';

interface OpportunityCarouselProps {
  opportunities: Opportunity[];
  selectedInterests: string[];
  cardBaseBeat: number;
  categoryLabel: string;
  mode: 'carousel' | 'grid';
}

interface ScrollState {
  activeIndex: number;
  visibleCount: number;
  canPrev: boolean;
  canNext: boolean;
}

function measureTrackState(track: HTMLDivElement, total: number): ScrollState {
  const children = Array.from(track.children) as HTMLElement[];
  if (children.length === 0) {
    return { activeIndex: 0, visibleCount: 1, canPrev: false, canNext: false };
  }

  const perView = children[0].offsetWidth < track.clientWidth * 0.7 ? 2 : 1;

  const stepPx =
    children.length >= 2
      ? Math.max(1, children[1].offsetLeft - children[0].offsetLeft)
      : Math.max(1, children[0].offsetWidth);

  const maxStart = Math.max(0, total - perView);
  const rawIdx = Math.round(track.scrollLeft / stepPx);
  const activeIndex = Math.max(0, Math.min(maxStart, rawIdx));
  const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);

  return {
    activeIndex,
    visibleCount: Math.min(perView, total),
    canPrev: track.scrollLeft > 4,
    canNext: track.scrollLeft < maxScrollLeft - 4,
  };
}

/**
 * Renders 2 wider OpportunityCards per desktop viewport in a smooth horizontal snap-scroll
 * carousel with crisp Next/Prev step controls, or a full 2-column grid when filtered.
 */
export const OpportunityCarousel: React.FC<OpportunityCarouselProps> = ({
  opportunities,
  selectedInterests,
  cardBaseBeat,
  categoryLabel,
  mode,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollState, setScrollState] = useState<ScrollState>({
    activeIndex: 0,
    visibleCount: 2,
    canPrev: false,
    canNext: opportunities.length > 2,
  });

  const syncMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track || mode !== 'carousel') return;
    setScrollState(measureTrackState(track, opportunities.length));
  }, [mode, opportunities.length]);

  useEffect(() => {
    if (mode !== 'carousel') return;
    const track = trackRef.current;
    if (!track) return;

    track.scrollTo({ left: 0, behavior: 'auto' });
    const raf = requestAnimationFrame(syncMetrics);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncMetrics())
        : null;
    resizeObserver?.observe(track);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
    };
  }, [mode, opportunities.length, categoryLabel, syncMetrics]);

  const scrollByCard = (delta: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;

    const perView = children[0].offsetWidth < track.clientWidth * 0.7 ? 2 : 1;
    const stepPx =
      children.length >= 2
        ? Math.max(1, children[1].offsetLeft - children[0].offsetLeft)
        : Math.max(1, children[0].offsetWidth);
    const maxStart = Math.max(0, opportunities.length - perView);
    const currentIdx = Math.max(0, Math.min(maxStart, Math.round(track.scrollLeft / stepPx)));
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
        className="grid grid-cols-1 md:grid-cols-2 lg:max-w-[730px] xl:max-w-[764px] gap-6 lg:gap-7"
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
            />
          );
        })}
      </motion.div>
    );
  }

  const rangeStart = opportunities.length === 0 ? 0 : scrollState.activeIndex + 1;
  const rangeEnd = Math.min(
    opportunities.length,
    scrollState.activeIndex + scrollState.visibleCount
  );

  return (
    <div className="space-y-4 lg:max-w-[730px] xl:max-w-[764px]">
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
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-6 lg:gap-7 pb-1 no-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30 rounded-[22px]"
      >
        {opportunities.map((opportunity, cardIdx) => {
          const isMatched =
            selectedInterests.length > 0 &&
            opportunity.tags.some((tag) => selectedInterests.includes(tag));

          return (
            <div
              key={opportunity.id}
              className="w-full md:w-[calc(50%-12px)] lg:w-[calc(50%-14px)] shrink-0 snap-start"
            >
              <OpportunityCard
                opportunity={opportunity}
                isMatched={isMatched}
                swarmBeat={cardBaseBeat + cardIdx * 0.24}
                disableSwarm={cardIdx >= 2}
              />
            </div>
          );
        })}
      </div>

      {opportunities.length > 1 && (scrollState.canPrev || scrollState.canNext || opportunities.length > 2) && (
        <div className="flex items-center justify-between gap-4 pt-0.5">
          <span className="text-xs font-medium text-[#52525B] tabular-nums">
            Showing {rangeStart === rangeEnd ? rangeStart : `${rangeStart}–${rangeEnd}`} of {opportunities.length} {categoryLabel.toLowerCase()}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!scrollState.canPrev}
              aria-label={`Previous ${categoryLabel} card`}
              className="w-10 h-10 rounded-full border-2 border-[#09090B] bg-white text-[#09090B] hover:bg-[#09090B] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors inline-flex items-center justify-center active:scale-[0.96]"
            >
              <ChevronLeft aria-hidden="true" className="w-4 h-4 stroke-[2.25] rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!scrollState.canNext}
              aria-label={`Next ${categoryLabel} card`}
              className="w-10 h-10 rounded-full border-2 border-[#09090B] bg-white text-[#09090B] hover:bg-[#09090B] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors inline-flex items-center justify-center active:scale-[0.96]"
            >
              <ChevronRight aria-hidden="true" className="w-4 h-4 stroke-[2.25] rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
