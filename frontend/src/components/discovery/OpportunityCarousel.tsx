import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Opportunity, OpportunityType } from '../../types';
import { useSequentialEyeSlot } from '../../lib/use-icon-animation';
import { OpportunityCard } from './OpportunityCard';
import {
  BentoVectorStyleId,
  CARD_CORNER_STYLE_OPTIONS,
  CATEGORY_PLAYFUL_PALETTE,
  CardAccentBarColorMode,
  CardBorderStyleId,
  CardCornerStyleId,
  CardFooterStyleId,
  CardHeroStyleId,
  CardLayoutRhythmId,
  CardStyleId,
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
  heroStyle?: CardHeroStyleId;
  borderStyle?: CardBorderStyleId;
  cornerStyle?: CardCornerStyleId;
  onCornerStyleChange?: (cornerStyle: CardCornerStyleId) => void;
  footerStyle?: CardFooterStyleId;
  accentBarColorMode?: CardAccentBarColorMode;
  firstVectorColor?: string;
}

const CHEEKY_LOGIN_PROMPTS: Record<OpportunityType, string> = {
  hackathon: 'Log in to ungate better picks',
  event: 'Log in for sharper invites',
  grant: 'Log in to unlock hidden funding',
  venture_hub: 'Log in for the top cohorts',
};

const CTA_HOVER_COLORS: Record<OpportunityType, string> = {
  hackathon: '#6D28D9',
  event: '#A2370B',
  grant: '#06553E',
  venture_hub: '#332C8F',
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
 * Miniature diagram icon rendered inside each Card Corners visual button so
 * square (90deg) vs rounded corners are recognizable at a glance.
 */
const CardCornerThumb: React.FC<{
  variant: CardCornerStyleId;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#09090B' : 'rgba(255,255,255,0.8)';
  const fill = isActive ? 'rgba(9,9,11,0.08)' : 'rgba(255,255,255,0.08)';
  const rx = variant === 'square' ? 0 : 3.5;

  return (
    <svg
      viewBox="0 0 20 16"
      fill="none"
      aria-hidden="true"
      className="w-[18px] h-[14px] shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="17"
        height="13"
        rx={rx}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <line x1="1.5" y1="6.5" x2="18.5" y2="6.5" stroke={stroke} strokeWidth="1.1" />
    </svg>
  );
};

const CardCornersVisualToggle: React.FC<{
  cornerStyle: CardCornerStyleId;
  onChange: (cornerStyle: CardCornerStyleId) => void;
}> = ({ cornerStyle, onChange }) => (
  <div
    role="group"
    aria-label="Card corners visual control"
    className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border border-[#09090B] p-1 text-white shadow-sm shrink-0"
  >
    <span className="px-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/60 select-none">
      Corners
    </span>
    {CARD_CORNER_STYLE_OPTIONS.map((opt) => {
      const isActive = cornerStyle === opt.id;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          aria-pressed={isActive}
          title={opt.shortDesc}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isActive
              ? 'bg-white text-[#09090B] shadow-xs'
              : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
          }`}
        >
          <CardCornerThumb variant={opt.id} isActive={isActive} />
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);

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
  heroStyle = 'rounded_inset',
  borderStyle = 'hairline_1px',
  cornerStyle = 'square',
  onCornerStyleChange,
  footerStyle = 'match_solid',
  accentBarColorMode = 'category_theme',
  firstVectorColor,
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
      <div className="space-y-4">
        {onCornerStyleChange && opportunities.length > 0 && (
          <div className="flex justify-end">
            <CardCornersVisualToggle
              cornerStyle={cornerStyle}
              onChange={onCornerStyleChange}
            />
          </div>
        )}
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
                heroStyle={heroStyle}
                borderStyle={borderStyle}
                cornerStyle={cornerStyle}
                footerStyle={footerStyle}
                accentBarColorMode={accentBarColorMode}
                firstVectorColor={firstVectorColor}
              />
            );
          })}
        </motion.div>
      </div>
    );
  }

  const resolvedCategoryType: OpportunityType =
    opportunities[0]?.type || 'hackathon';
  const navPalette =
    CATEGORY_PLAYFUL_PALETTE[resolvedCategoryType] ||
    CATEGORY_PLAYFUL_PALETTE.hackathon;
  const navAccentBg = navPalette.ctaSolidBg || navPalette.bentoBg;
  const navArrowBg =
    resolvedCategoryType === 'hackathon' ? '#09090B' : navAccentBg;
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
        className={`flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-5 sm:gap-6 pt-1 pb-3 px-1 no-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30 ${
          cornerStyle === 'square' ? 'rounded-none' : 'rounded-2xl'
        }`}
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
                heroStyle={heroStyle}
                borderStyle={borderStyle}
                cornerStyle={cornerStyle}
                footerStyle={footerStyle}
                accentBarColorMode={accentBarColorMode}
                firstVectorColor={firstVectorColor}
              />
            </div>
          );
        })}
      </div>

      {opportunities.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <a
            href="#login"
            data-carousel-login-link
            onClick={(e) => {
              e.preventDefault();
              toast('Sign in coming soon', {
                description:
                  'Use Edit your recommendations above to tune your live feed right now.',
              });
            }}
            style={
              {
                '--cta-color': navAccentBg,
                '--cta-hover-color':
                  CTA_HOVER_COLORS[resolvedCategoryType] || '#6D28D9',
              } as React.CSSProperties
            }
            className="group/cta inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[var(--cta-color)] hover:text-[var(--cta-hover-color)] focus-visible:text-[var(--cta-hover-color)] hover:underline focus-visible:underline underline-offset-4 decoration-2 transition-colors duration-150 cursor-pointer focus-visible:outline-none whitespace-nowrap"
          >
            <span>{loginPrompt}</span>
            <ArrowRight
              aria-hidden="true"
              className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover/cta:translate-x-0.5 rtl:-scale-x-100"
            />
          </a>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onCornerStyleChange && (
              <CardCornersVisualToggle
                cornerStyle={cornerStyle}
                onChange={onCornerStyleChange}
              />
            )}

            <div className="flex items-center gap-3 shrink-0">
              <CarouselArrowButton
                direction="prev"
                disabled={!scrollState.canPrev}
                label={`Previous ${categoryLabel} card`}
                bgColor={navArrowBg}
                iconColor="#FFFDF7"
                onClick={() => scrollByCard(-1)}
              />
              <CarouselArrowButton
                direction="next"
                disabled={!scrollState.canNext}
                label={`Next ${categoryLabel} card`}
                bgColor={navArrowBg}
                iconColor="#FFFDF7"
                onClick={() => scrollByCard(1)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
