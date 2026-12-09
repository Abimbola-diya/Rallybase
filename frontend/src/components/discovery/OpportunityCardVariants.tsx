import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Sparkles } from 'lucide-react';
import { Opportunity } from '../../types';
import { OpportunityCategoryTheme } from '../../utils/categoryTheme';
import { EventBanner } from '../ui/EventBanner';
import { BentoCornerVector } from '../ui/BentoCornerVector';
import { LocationPinIcon } from '../ui/LocationPinIcon';
import { EyeIcon } from '../ui/eye';
import { formatViewCount } from '../../utils/formatViews';
import { OpportunityImagePreviewModal } from './OpportunityImagePreviewModal';
import {
  BentoVectorStyleId,
  CardAccentBarColorMode,
  CardBorderStyleId,
  CardFooterStyleId,
  CardHeroStyleId,
  CardLayoutRhythmId,
  CategoryPlayfulPalette,
  CardStyleId,
} from './cardThemePresets';

export type SwarmPropsFn = <T extends Record<string, unknown>>(
  attrs: T
) => T | Record<string, never>;

export interface SharedCardLayoutProps {
  opportunity: Opportunity;
  isMatched: boolean;
  isSaved: boolean;
  onSaveToggle: (e: React.MouseEvent) => void;
  onRecordView?: () => void;
  deadlineLabel: string;
  urgencyDot: string;
  locationText: string;
  theme: OpportunityCategoryTheme;
  playful: CategoryPlayfulPalette;
  swarmBeat: number;
  swarmProps: SwarmPropsFn;
  cardIndex?: number;
  bentoVector?: BentoVectorStyleId;
  isEyeTurn?: boolean;
  layoutRhythm?: CardLayoutRhythmId;
  heroStyle?: CardHeroStyleId;
  borderStyle?: CardBorderStyleId;
  footerStyle?: CardFooterStyleId;
  accentBarColorMode?: CardAccentBarColorMode;
  showCategoryPill?: boolean;
}

export const MiniRallyAsterisk: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-3.5 h-3.5',
  color = '#FFC501',
}) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
    <circle cx="50" cy="50" r="12" fill={color} />
    <line x1="50" y1="50" x2="92" y2="51.5" stroke={color} strokeWidth="20" strokeLinecap="butt" />
    <line x1="50" y1="50" x2="64.4" y2="10.5" stroke={color} strokeWidth="20" strokeLinecap="butt" />
    <line x1="50" y1="50" x2="16.9" y2="24.1" stroke={color} strokeWidth="20" strokeLinecap="butt" />
    <line x1="50" y1="50" x2="15.2" y2="73.5" stroke={color} strokeWidth="20" strokeLinecap="butt" />
    <line x1="50" y1="50" x2="61.6" y2="90.4" stroke={color} strokeWidth="20" strokeLinecap="butt" />
  </svg>
);

const MarkerHighlightSvg: React.FC<{ color?: string }> = ({ color = '#FFC501' }) => (
  <svg
    viewBox="0 0 180 28"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none absolute -inset-x-1.5 -bottom-0.5 w-[calc(100%+12px)] h-[14px] z-0"
  >
    <path
      d="M3 16C34 10 92 7 175 11C178 11.2 179 18 174 20C120 23 48 25 4 22C0.5 21.8 0 16.5 3 16Z"
      fill={color}
      fillOpacity="0.62"
    />
  </svg>
);

const FigmaCursorHostTag: React.FC<{ host: string; color: string }> = ({ host, color }) => (
  <span className="inline-flex items-start gap-1 max-w-[80%]">
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 -mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
    >
      <path
        d="M1.2 1.2L17.2 8.8L10.2 11.1L7.8 18.4L1.2 1.2Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
    <span
      style={{ backgroundColor: color }}
      className="inline-block truncate rounded-full rounded-tl-sm px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm border border-white/80"
    >
      {host}
    </span>
  </span>
);

const MatchedBadge: React.FC = () => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 text-orange-950 text-[11px] font-semibold">
    <Sparkles aria-hidden="true" className="w-3 h-3 stroke-[2]" />
    <span>Matched</span>
  </span>
);

const CardFooterButtons: React.FC<{
  opportunity: Opportunity;
  isSaved: boolean;
  onSaveToggle: (e: React.MouseEvent) => void;
  swarmBeat: number;
  swarmProps: SwarmPropsFn;
  compact?: boolean;
  playful?: CategoryPlayfulPalette;
  footerStyle?: CardFooterStyleId;
}> = ({
  opportunity,
  isSaved,
  onSaveToggle,
  swarmBeat,
  swarmProps,
  compact = false,
  playful,
  footerStyle = 'match_solid',
}) => {
  const accentBg = playful?.bentoBg ?? '#A31558';
  const tintBg = playful?.ctaTintBg ?? '#FCE7F3';
  const tintInk = playful?.ctaTintInk ?? '#A31558';

  const usesTintedSaved =
    isSaved && (footerStyle === 'match_solid' || footerStyle === 'tint_saved');

  const savedClass = !isSaved
    ? 'btn-tactile-secondary'
    : footerStyle === 'current'
      ? 'btn-tactile-accent'
      : usesTintedSaved
        ? 'font-semibold hover:brightness-95'
        : 'btn-tactile-secondary font-semibold';

  const savedStyle: React.CSSProperties | undefined = usesTintedSaved
    ? { backgroundColor: tintBg, color: tintInk }
    : undefined;

  const checkColor =
    footerStyle === 'soft_airy'
      ? accentBg
      : footerStyle === 'neutral_mono'
        ? '#097456'
        : undefined;

  const primaryCtaClass =
    footerStyle === 'current'
      ? 'btn-tactile-primary'
      : footerStyle === 'match_solid'
        ? 'text-white hover:brightness-95'
        : footerStyle === 'soft_airy'
          ? 'hover:brightness-95'
          : footerStyle === 'neutral_mono'
            ? 'bg-white border border-[#18181B]/18 text-[#18181B] hover:bg-[#F4F4F6]'
            : 'btn-tactile-secondary';

  const primaryCtaStyle: React.CSSProperties | undefined =
    footerStyle === 'match_solid'
      ? { backgroundColor: accentBg, color: '#FFFFFF' }
      : footerStyle === 'soft_airy'
        ? { backgroundColor: tintBg, color: tintInk }
        : undefined;

  return (
    <div
      data-cursor-cta
      data-footer-style={footerStyle}
      className={`${compact ? 'pt-2.5 mt-1' : 'pt-4 mt-3'} flex items-center justify-between gap-2.5 flex-wrap`}
    >
      <button
        type="button"
        {...swarmProps({ 'data-swarm-row': true, 'data-swarm-box': 'btn', 'data-swarm-beat': swarmBeat + 1.32 })}
        onClick={onSaveToggle}
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${opportunity.title} from Saved Queue` : `Save ${opportunity.title} to Workspace`}
        style={savedStyle}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl rally-card-btn transition-[transform,background-color,color,filter] duration-150 active:scale-[0.96] min-h-[32px] ${savedClass}`}
      >
        {isSaved ? (
          <>
            <Check
              {...swarmProps({ 'data-swarm-row-icon': true })}
              aria-hidden="true"
              style={checkColor ? { color: checkColor } : undefined}
              className="w-3.5 h-3.5 stroke-[2.25]"
            />
            <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.4 })}>Saved</span>
          </>
        ) : (
          <>
            <Bookmark {...swarmProps({ 'data-swarm-row-icon': true })} aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
            <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.4 })}>Save</span>
          </>
        )}
      </button>

      {isSaved ? (
        <Link
          to={`/workspaces/${opportunity.id}`}
          {...swarmProps({ 'data-swarm-box': 'btn', 'data-swarm-beat': swarmBeat + 1.36 })}
          style={primaryCtaStyle}
          className={`ps-3.5 pe-3 py-1.5 rounded-xl rally-card-btn font-semibold inline-flex items-center gap-1.5 min-h-[32px] group/btn transition-[transform,background-color,color,filter] duration-150 active:scale-[0.96] ${primaryCtaClass}`}
        >
          <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.44 })}>Open Workspace</span>
          <ArrowRight {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.52 })} aria-hidden="true" className="w-3.5 h-3.5 stroke-[2] rtl:-scale-x-100 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
        </Link>
      ) : (
        <Link
          to={`/opportunities/${opportunity.slug}`}
          {...swarmProps({ 'data-swarm-box': 'btn', 'data-swarm-beat': swarmBeat + 1.36 })}
          className="btn-tactile-secondary ps-3.5 pe-3 py-1.5 rounded-xl rally-card-btn font-medium inline-flex items-center gap-1.5 min-h-[32px] group/btn"
        >
          <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.44 })}>Preview</span>
          <ArrowRight {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.52 })} aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75] rtl:-scale-x-100 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
};

/**
 * 12 · Split Full: Bento Ticket inverted white top with tags & CTA buttons + full-bleed bottom photo.
 */
export const SplitFlipFullCardContent: React.FC<SharedCardLayoutProps> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  swarmBeat,
  swarmProps,
}) => {
  const CategoryIcon = theme.icon;

  return (
    <>
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between min-w-0 bg-white">
        <div className="space-y-3">
          <div
            {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })}
            className="flex items-center justify-between gap-2 flex-wrap"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold ${theme.badgeClasses}`}>
                <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                <span>{theme.label}</span>
              </span>
              {isMatched && <MatchedBadge />}
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-[#52525B] shrink-0">
              <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
              {deadlineLabel}
            </span>
          </div>

          <div data-cursor-title className="space-y-1.5">
            <Link to={`/opportunities/${opportunity.slug}`} className="block rounded-md focus-visible:outline-2 group/link">
              <h3
                {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })}
                className="text-[16px] font-bold text-[#09090B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2"
              >
                {opportunity.title}
              </h3>
            </Link>
            <p className="text-[11px] font-medium text-[#52525B] capitalize truncate">
              {opportunity.format} · {opportunity.organizerName}
            </p>
            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed"
            >
              {opportunity.summary}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
            <span className="font-mono font-bold text-[#09090B] truncate">{opportunity.prizePool}</span>
            <span className="inline-flex items-center gap-1 rally-card-meta text-[#52525B] truncate max-w-[135px] shrink-0">
              <LocationPinIcon tone={opportunity.type} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{locationText}</span>
            </span>
          </div>

          <div className="text-[11px] font-medium text-[#63636B] truncate">
            {opportunity.tags.slice(0, 3).map((t) => `#${t}`).join(' · ')}
          </div>
        </div>

        <CardFooterButtons
          opportunity={opportunity}
          isSaved={isSaved}
          onSaveToggle={onSaveToggle}
          swarmBeat={swarmBeat}
          swarmProps={swarmProps}
        />
      </div>

      <div
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        className="relative border-t-2 border-[#18181B]/85"
      >
        <EventBanner
          title={opportunity.title}
          type={opportunity.type}
          bannerUrl={opportunity.bannerUrl}
          bannerTheme={opportunity.bannerTheme}
          organizerName={opportunity.organizerName}
          variant="preview"
          className="!h-[132px]"
        />
      </div>
    </>
  );
};

/**
 * 2 & 1 · Bento Ticket (and its literal inverted opposite, Split Flip): grid-textured colored header/footer flap + Spiral Scratchpad counter + crisp white ticket body.
 */
export const BentoTicketCardContent: React.FC<
  SharedCardLayoutProps & { inverted?: boolean }
> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  onRecordView,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  playful,
  swarmBeat,
  swarmProps,
  cardIndex = 0,
  bentoVector = 'mix_alternating',
  isEyeTurn,
  layoutRhythm = 'full_prize_rows',
  heroStyle = 'rounded_inset',
  borderStyle = 'hairline_1px',
  footerStyle = 'match_solid',
  accentBarColorMode = 'category_theme',
  showCategoryPill = false,
  inverted = false,
}) => {
  const CategoryIcon = theme.icon;
  const [isImagePreviewOpen, setIsImagePreviewOpen] = React.useState(false);
  const cornerVectorColor =
    playful.cornerVectorColors[cardIndex % playful.cornerVectorColors.length];

  const seamBorderClass =
    borderStyle === 'thick_2px'
      ? inverted
        ? 'border-t-2 border-[#18181B]/85'
        : 'border-b-2 border-[#18181B]/85'
      : borderStyle === 'hairline_1px'
        ? inverted
          ? 'border-t border-black/[0.08]'
          : 'border-b border-black/[0.08]'
        : '';

  const gridTextureStyle: React.CSSProperties = {
    backgroundColor: playful.bentoBg,
    backgroundImage:
      'linear-gradient(to right, rgba(0, 0, 0, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.22) 1px, transparent 1px)',
    backgroundSize: '22px 22px',
  };

  const renderCategoryPills = (solidAccent = false) => {
    if (!showCategoryPill && !isMatched) return null;
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {showCategoryPill && (
          <span
            style={solidAccent ? { backgroundColor: playful.bentoBg } : undefined}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-white text-[11px] font-semibold ${
              solidAccent ? 'shadow-sm' : 'bg-white/15 backdrop-blur-sm'
            }`}
          >
            <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
            <span>{theme.label}</span>
          </span>
        )}
        {isMatched && <MatchedBadge />}
      </div>
    );
  };

  const viewCount = opportunity.viewCount ?? 0;

  const openImagePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRecordView?.();
    setIsImagePreviewOpen(true);
  };

  const renderEyePill = (size: 'sm' | 'md' = 'md', positionClass = 'bottom-2.5 right-2.5') => {
    const label = formatViewCount(viewCount, size === 'sm');
    const exactLabel = formatViewCount(viewCount);
    return (
      <span
        data-eye-view-badge
        data-view-count={viewCount}
        title={`${exactLabel} views on Rally`}
        aria-label={`${exactLabel} views`}
        className={`pointer-events-none absolute ${positionClass} ${
          size === 'sm'
            ? 'h-5 px-1.5 gap-1 text-[10px]'
            : 'h-7 pl-2 pr-2.5 gap-1.5 text-[11px]'
        } rounded-full bg-black/55 group-hover/thumb:bg-black/75 backdrop-blur-[4px] border border-white/25 text-white font-semibold tabular-nums tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] inline-flex items-center justify-center opacity-95 group-hover/thumb:opacity-100 group-hover/thumb:scale-105 transition-[opacity,transform,background-color] duration-150`}
      >
        <EyeIcon
          size={size === 'sm' ? 12 : 15}
          autoLoop={isEyeTurn === undefined}
          blinkTurn={Boolean(isEyeTurn)}
          className="inline-flex items-center justify-center shrink-0"
        />
        <span>{label}</span>
      </span>
    );
  };

  const renderTitleLink = (tone: 'light' | 'dark' = 'light', extraClass = '') => (
    <Link
      to={`/opportunities/${opportunity.slug}`}
      className={`min-w-0 group/link ${
        layoutRhythm !== 'baseline' ? 'min-h-[44px] flex items-center' : 'block'
      } ${extraClass}`}
    >
      <h3
        {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })}
        className={`rally-card-title font-bold transition-colors tracking-tight leading-snug line-clamp-2 ${
          tone === 'light'
            ? 'text-white group-hover/link:text-white/85'
            : 'text-[#09090B] group-hover/link:text-[#3F3F46]'
        }`}
      >
        {opportunity.title}
      </h3>
    </Link>
  );

  const renderFullCoverPhoto = ({
    heightClass = 'h-40',
    roundedClass = '',
    duotone = false,
    scrimGradient,
    gridOpacity = 0,
    eyePosition = 'bottom-2.5 right-2.5',
    children,
  }: {
    heightClass?: string;
    roundedClass?: string;
    duotone?: boolean;
    scrimGradient?: string;
    gridOpacity?: number;
    eyePosition?: string;
    children?: React.ReactNode;
  }) => (
    <div
      className={`relative w-full ${heightClass} ${roundedClass} overflow-hidden`}
      style={duotone ? { backgroundColor: playful.bentoBg } : undefined}
    >
      <button
        type="button"
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        onClick={openImagePreview}
        aria-label={`View full picture and details for ${opportunity.title} (${formatViewCount(viewCount)} views)`}
        className="group/thumb relative block w-full h-full overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC501] focus-visible:ring-inset"
      >
        <div
          className={`w-full h-full transition-transform duration-300 ease-out group-hover/thumb:scale-[1.04] ${
            duotone ? 'grayscale contrast-125 mix-blend-multiply opacity-85' : ''
          }`}
        >
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            variant="card"
            className="!h-full"
          />
        </div>

        {scrimGradient && (
          <div
            aria-hidden="true"
            style={{ background: scrimGradient }}
            className="pointer-events-none absolute inset-0"
          />
        )}

        {gridOpacity > 0 && (
          <div
            aria-hidden="true"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(0, 0, 0, ${gridOpacity}) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, ${gridOpacity}) 1px, transparent 1px)`,
              backgroundSize: '22px 22px',
            }}
            className="pointer-events-none absolute inset-0"
          />
        )}

        {renderEyePill('md', eyePosition)}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-4 -left-16 w-12 rotate-12 bg-gradient-to-r from-transparent via-white/35 to-transparent -translate-x-10 group-hover/thumb:translate-x-[460px] transition-transform duration-700 ease-out"
        />
      </button>

      {children}
    </div>
  );

  const renderHeroSection = () => {
    if (heroStyle === 'photo_bento_band') {
      return (
        <div className={seamBorderClass}>
          {renderFullCoverPhoto({
            heightClass: 'h-40',
            children: (
              <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
                <div className="min-w-0">{renderCategoryPills(true)}</div>
              </div>
            ),
          })}
          <div
            style={gridTextureStyle}
            className="px-4 py-3.5 sm:px-5 text-white flex items-center justify-between gap-3"
          >
            {renderTitleLink('light', 'flex-1')}
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              colors={playful.cornerVectorColors}
              className="w-9 h-9"
            />
          </div>
        </div>
      );
    }

    if (heroStyle === 'scrim_cover') {
      return (
        <div className={seamBorderClass}>
          {renderFullCoverPhoto({
            heightClass: 'h-48',
            scrimGradient: `linear-gradient(180deg, ${playful.bentoBg}24 0%, ${playful.bentoBg}99 48%, ${playful.bentoBg}F5 88%, ${playful.bentoBg} 100%)`,
            gridOpacity: 0.16,
            eyePosition: 'bottom-3 right-3',
            children: (
              <div className="pointer-events-none absolute inset-0 p-4 sm:p-5 flex flex-col justify-between z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">{renderCategoryPills(true)}</div>
                  <BentoCornerVector
                    variant={bentoVector}
                    cardIndex={cardIndex}
                    colors={playful.cornerVectorColors}
                  />
                </div>
                <div className="pr-10 pointer-events-auto">
                  {renderTitleLink('light')}
                </div>
              </div>
            ),
          })}
        </div>
      );
    }

    if (heroStyle === 'editorial_clean') {
      return (
        <div className={seamBorderClass}>
          {renderFullCoverPhoto({
            heightClass: 'h-40',
            children: (
              <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
                <div className="min-w-0">{renderCategoryPills(true)}</div>
                <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]">
                  <BentoCornerVector
                    variant={bentoVector}
                    cardIndex={cardIndex}
                    colors={playful.cornerVectorColors}
                    className="w-9 h-9"
                  />
                </div>
              </div>
            ),
          })}
          <div
            style={{
              backgroundColor: playful.softWash,
              backgroundImage:
                'linear-gradient(to right, rgba(0, 0, 0, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.04) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
            className="px-5 py-3.5"
          >
            {renderTitleLink('dark')}
          </div>
        </div>
      );
    }

    if (heroStyle === 'framed_banner') {
      return (
        <div
          style={gridTextureStyle}
          className={`relative p-4 sm:p-5 text-white space-y-3 ${seamBorderClass}`}
        >
          {renderFullCoverPhoto({
            heightClass: 'h-32',
            roundedClass: 'rounded-xl border border-white/75',
            children: (
              <>
                <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 z-10">
                  <div className="min-w-0">{renderCategoryPills(true)}</div>
                  <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">
                    <BentoCornerVector
                      variant={bentoVector}
                      cardIndex={cardIndex}
                      colors={playful.cornerVectorColors}
                      className="w-8 h-8"
                    />
                  </div>
                </div>
              </>
            ),
          })}
          {renderTitleLink('light')}
        </div>
      );
    }

    if (heroStyle === 'notch_cutout') {
      return (
        <div className={seamBorderClass}>
          {renderFullCoverPhoto({
            heightClass: 'h-48',
            eyePosition: 'bottom-3 right-3',
            children: (
              <>
                <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
                  <div className="min-w-0">{renderCategoryPills(true)}</div>
                  <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.32)]">
                    <BentoCornerVector
                      variant={bentoVector}
                      cardIndex={cardIndex}
                      colors={playful.cornerVectorColors}
                    />
                  </div>
                </div>
                <div
                  style={gridTextureStyle}
                  className="pointer-events-auto absolute bottom-0 left-0 z-10 max-w-[82%] rounded-tr-[18px] px-4 py-3 sm:px-5"
                >
                  {renderTitleLink('light')}
                </div>
              </>
            ),
          })}
        </div>
      );
    }

    if (heroStyle === 'duotone_grid') {
      return (
        <div className={seamBorderClass}>
          {renderFullCoverPhoto({
            heightClass: 'h-48',
            duotone: true,
            scrimGradient: `linear-gradient(180deg, ${playful.bentoBg}15 0%, ${playful.bentoBg}66 52%, ${playful.bentoBg}E6 100%)`,
            gridOpacity: 0.22,
            eyePosition: 'bottom-3 right-3',
            children: (
              <div className="pointer-events-none absolute inset-0 p-4 sm:p-5 flex flex-col justify-between z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">{renderCategoryPills(false)}</div>
                  <BentoCornerVector
                    variant={bentoVector}
                    cardIndex={cardIndex}
                    colors={playful.cornerVectorColors}
                  />
                </div>
                <div className="pr-10 pointer-events-auto">
                  {renderTitleLink('light')}
                </div>
              </div>
            ),
          })}
        </div>
      );
    }

    if (heroStyle === 'rounded_inset') {
      const accentBarColor =
        accentBarColorMode === 'match_vector'
          ? cornerVectorColor === '#FFFFFF'
            ? playful.bentoBg
            : cornerVectorColor
          : playful.bentoBg;

      return (
        <div className={`bg-white ${seamBorderClass}`}>
          {renderFullCoverPhoto({
            heightClass: 'h-44',
            roundedClass: '',
            children: (
              <div className="pointer-events-none absolute top-3 left-3 z-10">
                {renderCategoryPills(true)}
              </div>
            ),
          })}
          <div className="px-5 pt-3.5 pb-3 flex items-center justify-between gap-3">
            <div className="flex items-stretch gap-2.5 flex-1 min-w-0">
              <span
                aria-hidden="true"
                data-accent-bar
                style={{ backgroundColor: accentBarColor }}
                className="w-1 rounded-full shrink-0 my-0.5 transition-colors duration-150"
              />
              {renderTitleLink('dark', 'flex-1')}
            </div>
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              colors={
                playful.cornerVectorColors.map((c) =>
                  c === '#FFFFFF' ? playful.bentoBg : c
                ) as [string, string, string]
              }
              className="w-8 h-8"
            />
          </div>
        </div>
      );
    }

    return (
      <div
        style={gridTextureStyle}
        className={`relative p-4 sm:p-5 text-white space-y-2.5 ${seamBorderClass}`}
      >
        <div className="flex items-start justify-between gap-3 min-h-[48px]">
          <div className="pt-0.5 min-w-0">{renderCategoryPills(false)}</div>
          <BentoCornerVector
            variant={bentoVector}
            cardIndex={cardIndex}
            colors={playful.cornerVectorColors}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          {renderTitleLink('light', 'flex-1')}

          <button
            type="button"
            data-cursor-banner
            {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
            onClick={openImagePreview}
            aria-label={`View full picture and details for ${opportunity.title} (${formatViewCount(viewCount)} views)`}
            className="group/thumb relative w-16 h-16 rounded-xl overflow-hidden border-2 border-white/85 hover:border-white shrink-0 shadow-sm hover:shadow-md cursor-pointer transition-[transform,border-color,box-shadow] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC501] focus-visible:ring-offset-1"
          >
            <div className="w-full h-full transition-transform duration-200 ease-out group-hover/thumb:scale-105 group-focus-visible/thumb:scale-105">
              <EventBanner
                title={opportunity.title}
                type={opportunity.type}
                bannerUrl={opportunity.bannerUrl}
                bannerTheme={opportunity.bannerTheme}
                variant="preview"
                className="!h-full"
              />
            </div>

            {renderEyePill('sm', 'bottom-1 right-1')}

            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-2 -left-10 w-7 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-6 group-hover/thumb:translate-x-[112px] group-focus-visible/thumb:translate-x-[112px] transition-transform duration-500 ease-out"
            />
          </button>
        </div>
      </div>
    );
  };

  const coloredGridFlap = renderHeroSection();

  const locationNode = (
    <span className="inline-flex items-center gap-1 rally-card-meta text-[#52525B] truncate max-w-[135px] shrink-0">
      <LocationPinIcon
        tone={opportunity.type}
        vectorColor={cornerVectorColor}
        className="w-3.5 h-3.5 shrink-0"
      />
      <span className="truncate">{locationText}</span>
    </span>
  );

  const deadlineNode = (
    <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
      <span
        aria-hidden="true"
        className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`}
      />
      {deadlineLabel}
    </span>
  );

  const tagsText = opportunity.tags.slice(0, 3).map((t) => `#${t}`).join(' · ');

  const whiteTicketBody = (
    <div className="p-5 flex-1 flex flex-col justify-between min-w-0 bg-white">
      <div className="space-y-3.5 min-w-0">
        {layoutRhythm === 'baseline' && (
          <>
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#52525B]">
              <span className="font-medium capitalize">
                {opportunity.format} · {opportunity.organizerName}
              </span>
              {deadlineNode}
            </div>

            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed"
            >
              {opportunity.summary}
            </p>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <span className="font-mono font-bold text-[#09090B]">{opportunity.prizePool}</span>
              {locationNode}
            </div>

            <div className="text-[11px] font-medium text-[#63636B] truncate">{tagsText}</div>
          </>
        )}

        {layoutRhythm === 'ruler_truncate' && (
          <>
            <div className="flex items-center justify-between gap-2.5 text-[11px] text-[#52525B] min-w-0">
              <span className="font-medium capitalize truncate min-w-0">
                {opportunity.format} · {opportunity.organizerName}
              </span>
              {deadlineNode}
            </div>

            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed min-h-[43px]"
            >
              {opportunity.summary}
            </p>

            <div className="flex items-center justify-between gap-2.5 pt-0.5 text-xs min-w-0">
              <span className="font-mono font-bold text-[#09090B] truncate min-w-0">
                {opportunity.prizePool}
              </span>
              {locationNode}
            </div>

            <div className="text-[11px] font-medium text-[#63636B] truncate min-h-[16px]">
              {tagsText}
            </div>
          </>
        )}

        {layoutRhythm === 'structured_slots' && (
          <>
            <div className="flex items-start justify-between gap-2.5 text-[11px] text-[#52525B] min-h-[32px] min-w-0">
              <span className="font-medium capitalize line-clamp-2 leading-snug min-w-0">
                {opportunity.format} · {opportunity.organizerName}
              </span>
              <span className="pt-0.5 shrink-0">{deadlineNode}</span>
            </div>

            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed min-h-[43px]"
            >
              {opportunity.summary}
            </p>

            <div className="flex items-start justify-between gap-2.5 pt-0.5 text-xs min-h-[34px] min-w-0">
              <span className="font-mono font-bold text-[#09090B] line-clamp-2 leading-snug min-w-0">
                {opportunity.prizePool}
              </span>
              <span className="pt-0.5 shrink-0">{locationNode}</span>
            </div>

            <div className="text-[11px] font-medium text-[#63636B] truncate min-h-[16px]">
              {tagsText}
            </div>
          </>
        )}

        {layoutRhythm === 'pill_bar' && (
          <>
            <div className="flex items-center justify-between gap-2.5 text-[11px] text-[#52525B] min-w-0">
              <span className="font-medium capitalize truncate min-w-0">
                {opportunity.format} · {opportunity.organizerName}
              </span>
              {deadlineNode}
            </div>

            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed min-h-[43px]"
            >
              {opportunity.summary}
            </p>

            <div className="px-3 py-2 rounded-xl bg-[#F4F4F6] flex items-center justify-between gap-2.5 text-xs min-w-0">
              <span className="font-mono font-bold text-[#09090B] truncate min-w-0">
                {opportunity.prizePool}
              </span>
              {locationNode}
            </div>

            <div className="text-[11px] font-medium text-[#63636B] truncate min-h-[16px]">
              {tagsText}
            </div>
          </>
        )}

        {layoutRhythm === 'full_prize_rows' && (
          <>
            <div className="flex items-center justify-between gap-2.5 rally-card-meta text-[#52525B] min-w-0">
              <span className="font-medium capitalize truncate min-w-0">
                {opportunity.format} · {opportunity.organizerName}
              </span>
              {deadlineNode}
            </div>

            <p
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
              className="rally-card-body text-[#52525B] line-clamp-2 leading-relaxed min-h-[36px]"
            >
              {opportunity.summary}
            </p>

            <div className="font-mono rally-card-prize font-bold text-[#09090B] truncate pt-0.5">
              {opportunity.prizePool}
            </div>

            <div className="flex items-center justify-between gap-2.5 rally-card-meta text-[#63636B] min-w-0">
              <span className="font-medium truncate min-w-0">{tagsText}</span>
              {locationNode}
            </div>
          </>
        )}
      </div>

      <CardFooterButtons
        opportunity={opportunity}
        isSaved={isSaved}
        onSaveToggle={onSaveToggle}
        swarmBeat={swarmBeat}
        swarmProps={swarmProps}
        playful={playful}
        footerStyle={footerStyle}
      />
    </div>
  );

  return (
    <>
      {inverted ? (
        <>
          {whiteTicketBody}
          {coloredGridFlap}
        </>
      ) : (
        <>
          {coloredGridFlap}
          {whiteTicketBody}
        </>
      )}

      <OpportunityImagePreviewModal
        isOpen={isImagePreviewOpen}
        onClose={() => setIsImagePreviewOpen(false)}
        opportunity={opportunity}
        theme={theme}
        isMatched={isMatched}
        isSaved={isSaved}
        onSaveToggle={onSaveToggle}
        deadlineLabel={deadlineLabel}
        urgencyDot={urgencyDot}
        locationText={locationText}
        vectorColor={cornerVectorColor}
      />
    </>
  );
};

/**
 * 1 · Split Flip: literal inverted opposite of Bento Ticket (white ticket body on top + grid-textured color flap on bottom).
 */
export const SplitFlipCardContent: React.FC<SharedCardLayoutProps> = (props) => (
  <BentoTicketCardContent {...props} inverted />
);

/**
 * 3 · Hero Highlights: hand-drawn marker swipe under prize + decluttered inline typography.
 */
export const HeroHighlightCardContent: React.FC<SharedCardLayoutProps> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  playful,
  swarmBeat,
  swarmProps,
}) => {
  const CategoryIcon = theme.icon;

  return (
    <>
      <div data-cursor-banner {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })} className="relative">
        <EventBanner
          title={opportunity.title}
          type={opportunity.type}
          bannerUrl={opportunity.bannerUrl}
          bannerTheme={opportunity.bannerTheme}
          organizerName={opportunity.organizerName}
          variant="featured"
          badgeSlot={isMatched ? <MatchedBadge /> : undefined}
        />
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between min-w-0">
        <div className="space-y-3.5">
          <div {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })} className="flex items-center justify-between gap-2 text-xs">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${theme.badgeClasses}`}>
              <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
              <span>{theme.label}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#52525B]">
              <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
              {deadlineLabel}
            </span>
          </div>

          <div className="space-y-2">
            <Link to={`/opportunities/${opportunity.slug}`} className="block rounded-md focus-visible:outline-2 group/link">
              <h3 {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })} className="text-[16.5px] font-bold text-[#09090B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2">
                {opportunity.title}
              </h3>
            </Link>

            {/* Functional vector highlighter behind the prize amount */}
            <div className="pt-0.5 flex items-center justify-between gap-2 flex-wrap">
              <span className="relative inline-block font-mono text-[13.5px] font-extrabold text-[#09090B] px-0.5">
                <MarkerHighlightSvg color={opportunity.type === 'hackathon' ? '#FFC501' : playful.doodleColor} />
                <span className="relative z-10">{opportunity.prizePool}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#52525B] truncate max-w-[140px]">
                <LocationPinIcon tone={opportunity.type} className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{locationText}</span>
              </span>
            </div>

            <p {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })} className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed pt-0.5">
              {opportunity.summary}
            </p>
          </div>

          <div className="text-[11px] font-medium text-[#63636B] truncate">
            {opportunity.tags.slice(0, 3).map((t) => `#${t}`).join(' · ')}
          </div>
        </div>

        <CardFooterButtons
          opportunity={opportunity}
          isSaved={isSaved}
          onSaveToggle={onSaveToggle}
          swarmBeat={swarmBeat}
          swarmProps={swarmProps}
        />
      </div>
    </>
  );
};

/**
 * 4 · Swarm Canvas: Figma-style live multiplayer cursor organizer tag atop stacked pastel frame.
 */
export const CanvasSwarmCardContent: React.FC<SharedCardLayoutProps> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  playful,
  swarmBeat,
  swarmProps,
}) => {
  const CategoryIcon = theme.icon;

  return (
    <>
      <div data-cursor-banner {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })} className="relative">
        <EventBanner
          title={opportunity.title}
          type={opportunity.type}
          bannerUrl={opportunity.bannerUrl}
          bannerTheme={opportunity.bannerTheme}
          variant="featured"
          badgeSlot={
            <div className="w-full flex items-end justify-between gap-2">
              <FigmaCursorHostTag host={opportunity.organizerName || theme.label} color={playful.solid} />
              {isMatched && <MatchedBadge />}
            </div>
          }
        />
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between min-w-0">
        <div className="space-y-3.5">
          <div {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })} className="flex items-center justify-between gap-2 text-xs">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${theme.badgeClasses}`}>
              <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
              <span>{theme.label}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#52525B]">
              <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
              {deadlineLabel}
            </span>
          </div>

          <div className="space-y-1.5">
            <Link to={`/opportunities/${opportunity.slug}`} className="block rounded-md focus-visible:outline-2 group/link">
              <h3 {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })} className="text-base font-semibold text-[#18181B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2">
                {opportunity.title}
              </h3>
            </Link>
            <p {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })} className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed">
              {opportunity.summary}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F4F6] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#18181B] font-mono tabular-nums">{opportunity.prizePool}</span>
            <span className="text-[#52525B] text-[11px] inline-flex items-center gap-1 truncate max-w-[150px]">
              <LocationPinIcon tone={opportunity.type} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{locationText}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {opportunity.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[11px] text-[#63636B] font-medium px-2 py-0.5 rounded-md bg-[#F4F4F6]/80">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <CardFooterButtons
          opportunity={opportunity}
          isSaved={isSaved}
          onSaveToggle={onSaveToggle}
          swarmBeat={swarmBeat}
          swarmProps={swarmProps}
        />
      </div>
    </>
  );
};

/**
 * 5 · Contrast Band: crisp white upper editorial block + solid #09090B Moove-inspired action slab.
 */
export const ContrastBandCardContent: React.FC<SharedCardLayoutProps> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  swarmBeat,
  swarmProps,
}) => {
  const CategoryIcon = theme.icon;

  return (
    <>
      <div
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        className="relative"
      >
        <EventBanner
          title={opportunity.title}
          type={opportunity.type}
          bannerUrl={opportunity.bannerUrl}
          bannerTheme={opportunity.bannerTheme}
          organizerName={opportunity.organizerName}
          variant="featured"
          badgeSlot={isMatched ? <MatchedBadge /> : undefined}
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3.5 min-w-0">
        <div className="space-y-3">
          <div {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })} className="flex items-center justify-between gap-2 text-xs">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${theme.badgeClasses}`}>
              <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
              <span>{theme.label}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#52525B]">
              <MiniRallyAsterisk className="w-3 h-3 shrink-0" color="#FFC501" />
              <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
              {deadlineLabel}
            </span>
          </div>

          <div className="space-y-1.5">
            <Link to={`/opportunities/${opportunity.slug}`} className="block rounded-md focus-visible:outline-2 group/link">
              <h3 {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })} className="text-[16px] font-bold text-[#09090B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2">
                {opportunity.title}
              </h3>
            </Link>
            <p {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })} className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed">
              {opportunity.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#52525B]">
          <span className="truncate">{opportunity.tags.slice(0, 2).map((t) => `#${t}`).join(' · ')}</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <LocationPinIcon tone={opportunity.type} className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[120px]">{locationText}</span>
          </span>
        </div>
      </div>

      {/* Solid Moove-inspired black slab footer */}
      <div data-cursor-cta className="bg-[#09090B] text-white px-4 py-3 flex items-center justify-between gap-2.5">
        <span className="font-mono text-xs font-bold tracking-tight truncate">
          {opportunity.prizePool}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSaveToggle}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${opportunity.title} from Saved Queue` : `Save ${opportunity.title} to Workspace`}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
              isSaved
                ? 'bg-[#FFC501] border-[#FFC501] text-[#09090B]'
                : 'border-white/25 text-white hover:border-white'
            }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Bookmark className="w-3.5 h-3.5 stroke-[1.75]" />}
          </button>
          <Link
            to={isSaved ? `/workspaces/${opportunity.id}` : `/opportunities/${opportunity.slug}`}
            className="inline-flex items-center gap-1 rounded-full bg-white text-[#09090B] hover:bg-[#FFC501] px-3.5 py-1.5 text-xs font-bold transition-colors group/btn"
          >
            <span>{isSaved ? 'Workspace' : 'Preview'}</span>
            <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </>
  );
};

/**
 * 6 · Poster Clean: removes 8+ box clutter down to typography, color prize callout, and airy action bar.
 */
export const PosterCleanCardContent: React.FC<SharedCardLayoutProps> = ({
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  playful,
  swarmBeat,
  swarmProps,
}) => (
  <>
    <div data-cursor-banner {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })} className="relative">
      <EventBanner
        title={opportunity.title}
        type={opportunity.type}
        bannerUrl={opportunity.bannerUrl}
        bannerTheme={opportunity.bannerTheme}
        organizerName={opportunity.organizerName}
        variant="featured"
        badgeSlot={isMatched ? <MatchedBadge /> : undefined}
      />
    </div>

    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 min-w-0">
      <div className="space-y-3">
        <div {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })} className="flex items-center justify-between gap-2 text-[11.5px]">
          <span style={{ color: playful.solid }} className="font-bold uppercase tracking-wider">
            {theme.label} · {opportunity.format}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[#52525B]">
            <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
            {deadlineLabel}
          </span>
        </div>

        <div className="space-y-1.5">
          <Link to={`/opportunities/${opportunity.slug}`} className="block rounded-md focus-visible:outline-2 group/link">
            <h3 {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })} className="text-[17px] font-bold text-[#09090B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2">
              {opportunity.title}
            </h3>
          </Link>

          <div style={{ color: playful.solid }} className="font-mono text-sm font-extrabold tracking-tight">
            {opportunity.prizePool}
          </div>

          <p {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })} className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed">
            {opportunity.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#63636B] pt-0.5">
          <span className="truncate">{opportunity.tags.slice(0, 3).map((t) => `#${t}`).join('  ')}</span>
          <span className="shrink-0">{locationText}</span>
        </div>
      </div>

      <div data-cursor-cta className="pt-3.5 border-t border-[#18181B]/10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onSaveToggle}
          aria-pressed={isSaved}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
            isSaved ? 'text-[#3B0764]' : 'text-[#52525B] hover:text-[#09090B]'
          }`}
        >
          {isSaved ? <Check className="w-3.5 h-3.5 stroke-[2.25]" /> : <Bookmark className="w-3.5 h-3.5 stroke-[1.75]" />}
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        <Link
          to={isSaved ? `/workspaces/${opportunity.id}` : `/opportunities/${opportunity.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] text-white hover:bg-[#27272A] px-4 py-1.5 text-xs font-semibold transition-colors group/btn"
        >
          <span>{isSaved ? 'Open Workspace' : 'Preview'}</span>
          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2] transition-transform duration-150 group-hover/btn:translate-x-0.5" />
        </Link>
      </div>
    </div>
  </>
);

const CardWaveDivider: React.FC<{ fill: string }> = ({ fill }) => (
  <svg
    viewBox="0 0 400 22"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none absolute -bottom-[1px] inset-x-0 w-full h-[18px] z-10"
  >
    <path
      d="M0 14C34 2 66 2 100 13C134 23 166 23 200 11C234 0 266 0 300 12C334 23 366 22 400 9V22H0V14Z"
      fill={fill}
    />
  </svg>
);

const InkCornerDoodle: React.FC<{ accent: string }> = ({ accent }) => (
  <svg
    viewBox="0 0 92 48"
    fill="none"
    aria-hidden="true"
    className="pointer-events-none absolute bottom-12 right-3 w-[76px] h-[40px] opacity-30 z-0"
  >
    <path
      d="M6 34C22 18 30 42 46 25C62 8 70 32 86 14"
      stroke={accent}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="22" cy="12" r="4" fill="#FFC501" />
    <path
      d="M72 34L75 40L81 42L75 44L72 47L69 44L63 42L69 40L72 34Z"
      fill={accent}
    />
  </svg>
);

const CongruentGridOverlay: React.FC = () => {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const [counts, setCounts] = React.useState<{ cols: number; rows: number }>({
    cols: 13,
    rows: 15,
  });

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const updateCounts = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 24 || h < 24) return;
      const cols = Math.max(6, Math.round(w / 24));
      const cellSize = w / cols;
      const rows = Math.max(6, Math.round(h / cellSize));
      setCounts((prev) => (prev.cols === cols && prev.rows === rows ? prev : { cols, rows }));
    };

    const raf = requestAnimationFrame(updateCounts);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateCounts) : null;
    ro?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <svg className="w-full h-full block">
        {Array.from({ length: counts.cols - 1 }, (_, i) => {
          const pct = `${((i + 1) / counts.cols) * 100}%`;
          return (
            <line
              key={`v-${i}`}
              x1={pct}
              y1="0"
              x2={pct}
              y2="100%"
              stroke="rgba(0, 0, 0, 0.08)"
              strokeWidth="1"
              shapeRendering="crispEdges"
            />
          );
        })}
        {Array.from({ length: counts.rows - 1 }, (_, j) => {
          const pct = `${((j + 1) / counts.rows) * 100}%`;
          return (
            <line
              key={`h-${j}`}
              x1="0"
              y1={pct}
              x2="100%"
              y2={pct}
              stroke="rgba(0, 0, 0, 0.08)"
              strokeWidth="1"
              shapeRendering="crispEdges"
            />
          );
        })}
      </svg>
    </div>
  );
};

/**
 * 0 & 7–11 · Shared baseline & former skin treatments (Flat, Offset Pop, Grid Surface, Wave Wash, Poster Matte, Ink Doodles).
 */
export const SurfaceCardVariantContent: React.FC<
  SharedCardLayoutProps & { cardStyle: CardStyleId }
> = ({
  cardStyle,
  opportunity,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
  locationText,
  theme,
  playful,
  swarmBeat,
  swarmProps,
}) => {
  const CategoryIcon = theme.icon;
  const isCompactGrid = cardStyle === 'grid_surface_compact';
  const isGridSurface = cardStyle === 'grid_surface' || isCompactGrid;

  return (
    <>
      <div
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        style={cardStyle === 'poster_matte' ? { backgroundColor: playful.matteBg } : undefined}
        className={`relative ${
          cardStyle === 'poster_matte' ? 'p-2.5 pb-2.5 border-b border-[#18181B]/10' : ''
        }`}
      >
        <div
          className={
            cardStyle === 'poster_matte'
              ? 'rounded-[13px] overflow-hidden border border-[#18181B]/15'
              : ''
          }
        >
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            organizerName={opportunity.organizerName}
            variant={isCompactGrid ? 'preview' : 'featured'}
            className={isCompactGrid ? '!h-[105px]' : undefined}
            badgeSlot={isMatched ? <MatchedBadge /> : undefined}
          />
        </div>

        {cardStyle === 'poster_matte' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 end-4 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFC501] text-[#09090B] border-[1.5px] border-[#09090B] text-[10px] font-bold tracking-tight rotate-[2.5deg] shadow-[1.5px_1.5px_0px_#09090B]"
          >
            <MiniRallyAsterisk className="w-2.5 h-2.5" color="#09090B" />
            <span>{playful.stickerText}</span>
          </span>
        )}

        {cardStyle === 'vector_wave' && <CardWaveDivider fill="#FFFFFF" />}
      </div>

      <div className={`relative ${isCompactGrid ? 'p-4 sm:p-5' : 'p-5 sm:p-6'} flex-1 flex flex-col justify-between min-w-0`}>
        {isGridSurface && <CongruentGridOverlay />}
        {cardStyle === 'ink_doodles' && <InkCornerDoodle accent={playful.doodleColor} />}

        <div className={`relative z-10 ${isCompactGrid ? 'space-y-2.5' : 'space-y-4'}`}>
          <div data-cursor-lettering className={isCompactGrid ? 'space-y-2.5' : 'space-y-4'}>
            <div
              {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${theme.badgeClasses}`}
                >
                  <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                  <span>{theme.label}</span>
                </span>
                <span className="text-[11px] font-medium text-[#63636B] capitalize">
                  {opportunity.format}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[#52525B] text-[11px] font-mono font-medium tabular-nums flex-shrink-0">
                {cardStyle === 'offset_pop' && (
                  <MiniRallyAsterisk className="w-3 h-3 flex-shrink-0" color="#FFC501" />
                )}
                <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
                <span>{deadlineLabel}</span>
              </div>
            </div>

            <div data-cursor-title className={isCompactGrid ? 'space-y-1' : 'space-y-2'}>
              <Link
                to={`/opportunities/${opportunity.slug}`}
                className="block rounded-md focus-visible:outline-2 group/link"
              >
                <h3
                  {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })}
                  className="text-base font-semibold text-[#18181B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2"
                >
                  {opportunity.title}
                </h3>
              </Link>
              <p
                {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
                className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed"
              >
                {opportunity.summary}
              </p>
            </div>
          </div>

          <div
            data-cursor-well
            {...swarmProps({ 'data-swarm-box': 'tray', 'data-swarm-beat': swarmBeat + 1.02 })}
            style={
              isGridSurface || cardStyle === 'poster_matte'
                ? { backgroundColor: playful.softWash }
                : undefined
            }
            className={`${isCompactGrid ? 'px-3 py-2' : 'p-3'} rounded-xl bg-[#F4F4F6] flex flex-wrap items-center justify-between gap-2 text-xs`}
          >
            <span
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.1 })}
              className="font-semibold text-[#18181B] tracking-tight font-mono tabular-nums inline-flex items-center gap-1.5"
            >
              {(isGridSurface || cardStyle === 'ink_doodles') && (
                <MiniRallyAsterisk className="w-3 h-3 flex-shrink-0" color={playful.solid} />
              )}
              <span>{opportunity.prizePool}</span>
            </span>
            <span
              {...swarmProps({ 'data-swarm-row': true })}
              title={locationText}
              className="text-[#52525B] text-[11px] inline-flex items-center gap-1 truncate max-w-[160px]"
            >
              <LocationPinIcon
                {...swarmProps({ 'data-swarm-row-icon': true })}
                tone={opportunity.type}
                className="w-3.5 h-3.5 flex-shrink-0"
              />
              <span
                {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.14 })}
                className="truncate"
              >
                {locationText}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {opportunity.tags.slice(0, 3).map((tag, tagIdx) => (
              <span
                key={tag}
                {...swarmProps({
                  'data-swarm-box': 'chip',
                  'data-swarm-beat': swarmBeat + 1.16 + tagIdx * 0.06,
                })}
                className="text-[11px] text-[#63636B] font-medium px-2 py-0.5 rounded-md inline-flex items-center bg-[#F4F4F6]/80"
              >
                <span
                  {...swarmProps({
                    'data-swarm-text': true,
                    'data-swarm-beat': swarmBeat + 1.22 + tagIdx * 0.06,
                  })}
                >
                  #{tag}
                </span>
              </span>
            ))}
            {opportunity.tags.length > 3 && (
              <span
                {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.38 })}
                className="text-[11px] text-[#63636B] font-medium"
              >
                +{opportunity.tags.length - 3}
              </span>
            )}
          </div>
        </div>

        <div className="relative z-10">
          <CardFooterButtons
            opportunity={opportunity}
            isSaved={isSaved}
            onSaveToggle={onSaveToggle}
            swarmBeat={swarmBeat}
            swarmProps={swarmProps}
            compact={isCompactGrid}
          />
        </div>
      </div>
    </>
  );
};
