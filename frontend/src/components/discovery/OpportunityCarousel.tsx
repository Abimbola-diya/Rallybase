import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Opportunity, OpportunityType } from '../../types';
import { useSequentialEyeSlot } from '../../lib/use-icon-animation';
import { OpportunityCard } from './OpportunityCard';
import {
  BentoVectorStyleId,
  CATEGORY_PLAYFUL_PALETTE,
  CardLayoutRhythmId,
  CardStyleId,
  CarouselCtaStyleId,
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
  ctaStyle?: CarouselCtaStyleId;
}

interface PromptVariants {
  fullLead: string;
  shortLead: string;
  fullCta: string;
  shortCta: string;
  soloCta: string;
}

const CHEEKY_LOGIN_PROMPTS: Record<OpportunityType, PromptVariants> = {
  hackathon: {
    fullLead: "We're gatekeeping the best ones.",
    shortLead: 'Gatekeeping the rest.',
    fullCta: 'Log in for better picks',
    shortCta: 'Log in for picks',
    soloCta: 'Log in to ungate better picks',
  },
  event: {
    fullLead: 'Only scratching the surface here.',
    shortLead: 'Just the warmup.',
    fullCta: 'Log in for sharper invites',
    shortCta: 'Log in for invites',
    soloCta: 'Log in for sharper invites',
  },
  grant: {
    fullLead: "Don't leave funding on the table.",
    shortLead: 'More in the vault.',
    fullCta: 'Log in for tailored matches',
    shortCta: 'Log in for matches',
    soloCta: 'Log in to unlock hidden funding',
  },
  venture_hub: {
    fullLead: 'The top cohorts are in the back.',
    shortLead: 'Best cohorts wait.',
    fullCta: 'Log in to unlock them',
    shortCta: 'Log in to unlock',
    soloCta: 'Log in for the top cohorts',
  },
};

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
  ctaStyle = 'stacked',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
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

  const syncMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track || mode !== 'carousel') return;
    setScrollState(measureTrackState(track, opportunities.length));
  }, [mode, opportunities.length]);

  const slotCount =
    mode === 'carousel'
      ? Math.max(1, scrollState.visibleCount)
      : Math.max(1, opportunities.length);
  const activeEyeSlot = useSequentialEyeSlot(
    slotCount,
    opportunities.length > 0
  );
  const activeEyeCardIdx =
    mode === 'carousel'
      ? Math.min(opportunities.length - 1, scrollState.activeIndex + activeEyeSlot)
      : activeEyeSlot;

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
  const loginPrompt =
    CHEEKY_LOGIN_PROMPTS[resolvedCategoryType] || CHEEKY_LOGIN_PROMPTS.hackathon;

  return (
    <div className="space-y-4">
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
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-5 sm:gap-6 pt-1 pb-3 px-1 no-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30 rounded-2xl"
      >
        {opportunities.map((opportunity, cardIdx) => {
          const isMatched =
            selectedInterests.length > 0 &&
            opportunity.tags.some((tag) => selectedInterests.includes(tag));

          return (
            <div
              key={opportunity.id}
              className="w-full md:w-[calc(50%-12px)] xl:w-[calc(33.333%-16px)] shrink-0 snap-start"
            >
              <OpportunityCard
                opportunity={opportunity}
                isMatched={isMatched}
                swarmBeat={cardBaseBeat + cardIdx * 0.24}
                disableSwarm={cardIdx >= scrollState.visibleCount}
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

      {opportunities.length > 0 && (
        <div className="flex items-center justify-between gap-4 pt-1">
          {(() => {
            const handleLoginClick = (e: React.MouseEvent) => {
              e.preventDefault();
              toast('Sign in coming soon', {
                description:
                  'Use Edit your recommendations above to tune your live feed right now.',
              });
            };

            const leadText =
              ctaStyle === 'stacked' ? loginPrompt.fullLead : loginPrompt.shortLead;
            const ctaText =
              ctaStyle === 'link_only'
                ? loginPrompt.soloCta
                : ctaStyle === 'compact_pair' || ctaStyle === 'pill_chip'
                  ? loginPrompt.shortCta
                  : loginPrompt.fullCta;

            const linkEl = (
              <a
                href="#login"
                data-carousel-login-link
                onClick={handleLoginClick}
                className="group/cta inline-flex items-center gap-1 font-semibold text-[#0A62C5] hover:text-[#084D9C] focus-visible:text-[#084D9C] hover:underline focus-visible:underline underline-offset-4 decoration-[#0A62C5]/60 decoration-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none whitespace-nowrap"
              >
                <span>{ctaText}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover/cta:translate-x-0.5 rtl:-scale-x-100"
                />
              </a>
            );

            if (ctaStyle === 'pill_chip') {
              return (
                <div
                  data-carousel-cta={ctaStyle}
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#18181B]/10 px-3.5 py-1.5 text-xs min-w-0"
                >
                  <span className="font-medium text-[#52525B] truncate">
                    {leadText}
                  </span>
                  {linkEl}
                </div>
              );
            }

            if (ctaStyle === 'stacked') {
              return (
                <div data-carousel-cta={ctaStyle} className="space-y-0.5 text-xs min-w-0">
                  <p className="font-medium text-[#52525B] leading-snug">
                    {leadText}
                  </p>
                  <div>{linkEl}</div>
                </div>
              );
            }

            if (ctaStyle === 'link_only') {
              return (
                <div data-carousel-cta={ctaStyle} className="text-xs min-w-0">
                  {linkEl}
                </div>
              );
            }

            return (
              <p
                data-carousel-cta={ctaStyle}
                className="text-xs font-medium text-[#52525B] leading-snug flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0"
              >
                <span>{leadText}</span>
                {linkEl}
              </p>
            );
          })()}

          <div className="flex items-center gap-3 shrink-0">
            <CarouselArrowButton
              direction="prev"
              disabled={!scrollState.canPrev}
              label={`Previous ${categoryLabel} card`}
              bgColor={navPalette.bentoBg}
              iconColor="#FFFDF7"
              onClick={() => scrollByCard(-1)}
            />
            <CarouselArrowButton
              direction="next"
              disabled={!scrollState.canNext}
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
