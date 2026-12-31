import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { EventBanner } from '../ui/EventBanner';
import { BentoCornerVector } from '../ui/BentoCornerVector';
import { LocationPinIcon } from '../ui/LocationPinIcon';
import { EyeIcon } from '../ui/eye';
import { formatViewCount } from '../../utils/formatViews';
import { OpportunityImagePreviewModal } from './OpportunityImagePreviewModal';
import {
  BentoCardVariantId,
  CardBorderStyleId,
  MetaRowVariantId,
} from './cardThemePresets';
import {
  BentoTicketCardContent,
  CardFooterButtons,
  CongruentGridOverlay,
  MatchedBadge,
  MiniRallyAsterisk,
  SharedCardLayoutProps,
} from './OpportunityCardVariants';

/**
 * Renders the 10 visual variants for the format/organizer + urgency/deadline row.
 */
export const CardMetaDeadlineRow: React.FC<{
  format: string;
  organizerName: string;
  deadlineLabel: string;
  urgencyDot: string;
  metaVariant?: MetaRowVariantId;
  borderStyle?: CardBorderStyleId;
}> = ({
  format,
  organizerName,
  deadlineLabel,
  urgencyDot,
  metaVariant = 'dark_chip',
  borderStyle = 'hairline_1px',
}) => {
  const isCritical = urgencyDot.includes('red');
  const isWarning = urgencyDot.includes('FFC501');
  const isNormal = urgencyDot.includes('emerald');

  const pipColorClass = isCritical
    ? 'bg-red-500'
    : isWarning
      ? 'bg-[#FFC501]'
      : isNormal
        ? 'bg-emerald-500'
        : 'bg-[#A1A1AA]';

  const softBadgeClasses = isCritical
    ? 'bg-red-50 text-red-700'
    : isWarning
      ? 'bg-amber-50 text-amber-900'
      : isNormal
        ? 'bg-emerald-50 text-emerald-800'
        : 'bg-[#F4F4F6] text-[#52525B]';

  const cellBorderColor =
    borderStyle === 'thick_2px'
      ? 'border-[#18181B]/85'
      : borderStyle === 'hairline_1px'
        ? 'border-[#09090B]'
        : 'border-black/[0.12]';

  if (metaVariant === 'split_2cell') {
    return (
      <div className={`grid grid-cols-[1fr_auto] border ${cellBorderColor} rally-card-meta min-w-0`}>
        <span className={`px-2 py-1 border-r ${cellBorderColor} font-medium capitalize text-[#52525B] truncate min-w-0`}>
          {format} · {organizerName}
        </span>
        <span className="px-2 py-1 font-mono tabular-nums font-semibold text-[#09090B] shrink-0">
          {deadlineLabel}
        </span>
      </div>
    );
  }

  if (metaVariant === 'stacked_2line') {
    return (
      <div className="space-y-0.5 rally-card-meta min-w-0">
        <div className="flex items-center justify-between gap-2 text-[#52525B]">
          <span className="font-medium capitalize">{format}</span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#09090B] shrink-0">
            <Clock aria-hidden="true" className="w-3 h-3 stroke-[1.75] text-[#52525B]" />
            <span>{deadlineLabel}</span>
          </span>
        </div>
        <div className="font-medium text-[#52525B] truncate">{organizerName}</div>
      </div>
    );
  }

  if (metaVariant === 'slash_ledger') {
    return (
      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-wider text-[#52525B] min-w-0">
        <span className="truncate min-w-0">
          {format} / {organizerName}
        </span>
        <span className={`shrink-0 font-bold ${isCritical ? 'text-red-600' : 'text-[#09090B]'}`}>
          {deadlineLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2.5 rally-card-meta text-[#52525B] min-w-0">
      <span className="font-medium capitalize truncate min-w-0">
        {format} · {organizerName}
      </span>

      {metaVariant === 'square_pip' && (
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums shrink-0">
          <span aria-hidden="true" className={`w-2 h-2 rounded-none shrink-0 ${pipColorClass}`} />
          <span>{deadlineLabel}</span>
        </span>
      )}

      {metaVariant === 'clean_text' && (
        <span
          className={`font-mono tabular-nums shrink-0 ${
            isCritical ? 'font-bold text-red-600' : 'font-medium text-[#09090B]'
          }`}
        >
          {deadlineLabel}
        </span>
      )}

      {metaVariant === 'clock_icon' && (
        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#09090B] shrink-0">
          <Clock aria-hidden="true" className="w-3 h-3 stroke-[1.75] text-[#52525B]" />
          <span>{deadlineLabel}</span>
        </span>
      )}

      {metaVariant === 'soft_tag' && (
        <span className={`px-1.5 py-0.5 font-mono tabular-nums text-[10px] font-semibold shrink-0 ${softBadgeClasses}`}>
          {deadlineLabel}
        </span>
      )}

      {metaVariant === 'bordered_stamp' && (
        <span className="px-1.5 py-0.5 border border-[#09090B] font-mono tabular-nums text-[10px] font-bold text-[#09090B] shrink-0">
          {deadlineLabel}
        </span>
      )}

      {metaVariant === 'dark_chip' && (
        <span className="px-1.5 py-0.5 bg-[#09090B] text-white font-mono tabular-nums text-[10px] font-bold shrink-0">
          {deadlineLabel}
        </span>
      )}

      {metaVariant === 'accent_rule' && (
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#09090B] shrink-0">
          <span aria-hidden="true" className={`w-[3px] h-3 shrink-0 ${pipColorClass}`} />
          <span>{deadlineLabel}</span>
        </span>
      )}
    </div>
  );
};

export interface BentoCardDesignContentProps extends SharedCardLayoutProps {
  bentoVariant?: BentoCardVariantId;
}

const DELEGATED_TICKET_PROPS: Partial<
  Record<
    BentoCardVariantId,
    { heroStyle: SharedCardLayoutProps['heroStyle']; inverted?: boolean }
  >
> = {
  flush_photo: { heroStyle: 'rounded_inset' },
  color_flap: { heroStyle: 'current' },
  photo_bento_band: { heroStyle: 'photo_bento_band' },
  split_flip_bottom: { heroStyle: 'current', inverted: true },
  framed_bento_mat: { heroStyle: 'framed_banner' },
  folder_notch: { heroStyle: 'notch_cutout' },
  duotone_poster: { heroStyle: 'duotone_grid' },
};

/**
 * Renders any of the 20 Bento Card design variants while preserving consistent
 * square/round outer corners, black borders/seams, black location pins, and footer buttons.
 */
export const BentoCardDesignContent: React.FC<BentoCardDesignContentProps> = (
  props
) => {
  const { bentoVariant = 'flush_photo' } = props;
  const delegated = DELEGATED_TICKET_PROPS[bentoVariant];

  if (delegated) {
    return (
      <BentoTicketCardContent
        {...props}
        heroStyle={delegated.heroStyle}
        inverted={delegated.inverted}
      />
    );
  }

  return <CustomBentoVariantContent {...props} bentoVariant={bentoVariant} />;
};

const CustomBentoVariantContent: React.FC<
  SharedCardLayoutProps & { bentoVariant: BentoCardVariantId }
> = ({
  bentoVariant,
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
  borderStyle = 'hairline_1px',
  cornerStyle = 'square',
  metaVariant = 'dark_chip',
  vectorRenderMode = 'colored',
  footerStyle = 'match_solid',
  accentBarColorMode = 'category_theme',
}) => {
  const [isImagePreviewOpen, setIsImagePreviewOpen] = React.useState(false);
  const viewCount = opportunity.viewCount ?? 0;
  const cornerVectorColor =
    playful.cornerVectorColors[cardIndex % playful.cornerVectorColors.length];
  const vectorPalette = playful.cornerVectorColors.map((c) =>
    c === '#FFFFFF' ? playful.bentoBg : c
  ) as [string, string, string];
  const accentBarColor =
    accentBarColorMode === 'match_vector'
      ? cornerVectorColor === '#FFFFFF'
        ? playful.bentoBg
        : cornerVectorColor
      : playful.bentoBg;

  const seamBorder =
    borderStyle === 'thick_2px'
      ? 'border-[#18181B]/85 border-b-2'
      : borderStyle === 'hairline_1px'
        ? 'border-[#09090B] border-b'
        : 'border-black/[0.06] border-b';

  const cellLineColor =
    borderStyle === 'thick_2px'
      ? 'border-[#18181B]/85'
      : borderStyle === 'hairline_1px'
        ? 'border-[#09090B]'
        : 'border-black/[0.08]';

  const gridTextureStyle: React.CSSProperties = {
    backgroundColor: playful.bentoBg,
    backgroundImage:
      'linear-gradient(to right, rgba(0, 0, 0, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.22) 1px, transparent 1px)',
    backgroundSize: '20px 20px',
  };

  const openImagePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRecordView?.();
    setIsImagePreviewOpen(true);
  };

  const tagsText = opportunity.tags
    .slice(0, 3)
    .map((t) => `#${t}`)
    .join(' · ');

  const renderPhotoButton = (
    heightClass: string,
    extraClass = '',
    overlay?: React.ReactNode
  ) => (
    <div className={`relative w-full ${heightClass} overflow-hidden ${extraClass}`}>
      <button
        type="button"
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        onClick={openImagePreview}
        aria-label={`View full picture and details for ${opportunity.title} (${formatViewCount(viewCount)} views)`}
        className="group/thumb relative block w-full h-full overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC501] focus-visible:ring-inset"
      >
        <div className="w-full h-full transition-transform duration-300 ease-out group-hover/thumb:scale-[1.04]">
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            variant="card"
            className="!h-full"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#09090B]/[0.14]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#09090B]/75 backdrop-blur-[4px] border border-white/25 text-white text-[10.5px] font-mono font-bold tabular-nums shadow-sm"
        >
          <EyeIcon size={12} active={isEyeTurn} className="text-white/95" />
          <span>{formatViewCount(viewCount)}</span>
        </span>
      </button>
      {overlay}
    </div>
  );

  const renderTitle = (tone: 'dark' | 'light' = 'dark', showBar = true) => (
    <div className="flex items-stretch gap-2.5 flex-1 min-w-0">
      {showBar && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: tone === 'light' ? '#DECAFF' : accentBarColor }}
          className="w-1 rounded-full shrink-0 my-0.5"
        />
      )}
      <Link
        to={`/opportunities/${opportunity.slug}`}
        className="block rounded-md focus-visible:outline-2 group/link min-w-0 flex-1"
      >
        <h3
          {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })}
          className={`rally-card-title font-bold tracking-tight leading-[1.22] line-clamp-2 transition-colors ${
            tone === 'light'
              ? 'text-white group-hover/link:text-white/80'
              : 'text-[#09090B] group-hover/link:text-[#3F3F46]'
          }`}
        >
          {opportunity.title}
        </h3>
      </Link>
    </div>
  );

  const renderMetaRow = () => (
    <CardMetaDeadlineRow
      format={opportunity.format}
      organizerName={opportunity.organizerName}
      deadlineLabel={deadlineLabel}
      urgencyDot={urgencyDot}
      metaVariant={metaVariant}
      borderStyle={borderStyle}
    />
  );

  const renderLocation = () => (
    <span className="inline-flex items-center gap-1 rally-card-meta text-[#52525B] truncate max-w-[140px] shrink-0">
      <LocationPinIcon tone="black" className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{locationText}</span>
    </span>
  );

  const renderTagsLocation = () => (
    <div className="flex items-center justify-between gap-2.5 rally-card-meta text-[#63636B] min-w-0">
      <span className="font-medium truncate min-w-0">{tagsText}</span>
      {renderLocation()}
    </div>
  );

  const renderFooter = () => (
    <CardFooterButtons
      opportunity={opportunity}
      isSaved={isSaved}
      onSaveToggle={onSaveToggle}
      swarmBeat={swarmBeat}
      swarmProps={swarmProps}
      playful={playful}
      footerStyle={footerStyle}
    />
  );

  const renderBody = (opts?: {
    hideSummary?: boolean;
    hidePrize?: boolean;
    extraClass?: string;
    children?: React.ReactNode;
  }) => (
    <div
      className={`p-4 sm:p-5 flex-1 flex flex-col justify-between min-w-0 bg-white ${
        opts?.extraClass || ''
      }`}
    >
      <div className="space-y-2.5 min-w-0">
        {renderMetaRow()}
        {!opts?.hideSummary && (
          <p
            {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })}
            className="rally-card-body text-[#52525B] line-clamp-2 leading-relaxed min-h-[36px]"
          >
            {opportunity.summary}
          </p>
        )}
        {!opts?.hidePrize && (
          <div className="font-mono rally-card-prize font-bold text-[#09090B] truncate pt-0.5">
            {opportunity.prizePool}
          </div>
        )}
        {opts?.children}
        {renderTagsLocation()}
      </div>
      {renderFooter()}
    </div>
  );

  const indexNum = String(cardIndex + 1).padStart(2, '0');
  const innerCorner = cornerStyle === 'square' ? 'rounded-none' : 'rounded-xl';

  return (
    <>
      {/* 04 · Split 8/4 Bento */}
      {bentoVariant === 'split_bento_2col' && (
        <>
          <div className={`grid grid-cols-12 ${seamBorder}`}>
            <div className={`col-span-8 border-r ${cellLineColor}`}>
              {renderPhotoButton('h-40')}
            </div>
            <div
              style={gridTextureStyle}
              className="col-span-4 p-3 text-white flex flex-col justify-between min-w-0"
            >
              <div className="flex justify-end">
                <BentoCornerVector
                  variant={bentoVector}
                  cardIndex={cardIndex}
                  renderMode={vectorRenderMode}
                  colors={playful.cornerVectorColors}
                  className="w-8 h-8"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-white/75 block">
                  {theme.label}
                </span>
                <span className="font-mono text-[11.5px] font-extrabold leading-tight line-clamp-2 block">
                  {opportunity.prizePool}
                </span>
              </div>
            </div>
          </div>
          <div className={`px-5 py-3 bg-white ${seamBorder}`}>
            {renderTitle('dark')}
          </div>
          {renderBody({ hidePrize: true })}
        </>
      )}

      {/* 05 · Side Spine Rail */}
      {bentoVariant === 'left_spine_rail' && (
        <div className="flex flex-1 min-w-0">
          <div
            style={gridTextureStyle}
            className={`w-11 shrink-0 border-r ${cellLineColor} py-3 px-1.5 flex flex-col items-center justify-between text-white`}
          >
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              renderMode={vectorRenderMode}
              colors={playful.cornerVectorColors}
              className="w-6 h-6"
            />
            <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/90 whitespace-nowrap">
              {opportunity.format} · {theme.label}
            </span>
            <span className="font-mono text-[10px] font-bold text-white/80">
              {indexNum}
            </span>
          </div>
          <div className="flex-1 flex flex-col min-w-0">
            <div className={seamBorder}>{renderPhotoButton('h-36')}</div>
            <div className={`px-4 py-3 bg-white ${seamBorder}`}>
              {renderTitle('dark', false)}
            </div>
            {renderBody()}
          </div>
        </div>
      )}

      {/* 06 · Title First Grid */}
      {bentoVariant === 'title_first_grid' && (
        <>
          <div className={`px-4 sm:px-5 py-3.5 bg-white ${seamBorder} flex items-center justify-between gap-3`}>
            {renderTitle('dark')}
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              renderMode={vectorRenderMode}
              colors={vectorPalette}
              className="w-8 h-8"
            />
          </div>
          <div className={seamBorder}>{renderPhotoButton('h-36')}</div>
          {renderBody()}
        </>
      )}

      {/* 07 · Asymmetric 5/7 */}
      {bentoVariant === 'asymmetric_5_7' && (
        <>
          <div className={`grid grid-cols-12 ${seamBorder} bg-white`}>
            <div className={`col-span-5 border-r ${cellLineColor}`}>
              {renderPhotoButton('h-32')}
            </div>
            <div className="col-span-7 p-3.5 flex flex-col justify-between gap-2 min-w-0">
              <div className="flex items-center justify-between gap-1.5">
                <span
                  style={{ color: playful.bentoBg }}
                  className="text-[10px] font-extrabold uppercase tracking-wider truncate"
                >
                  {theme.label}
                </span>
                <BentoCornerVector
                  variant={bentoVector}
                  cardIndex={cardIndex}
                  renderMode={vectorRenderMode}
                  colors={vectorPalette}
                  className="w-6 h-6"
                />
              </div>
              {renderTitle('dark', false)}
              <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#52525B]">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full border border-[#09090B] shrink-0 ${urgencyDot}`}
                />
                {deadlineLabel}
              </span>
            </div>
          </div>
          {renderBody()}
        </>
      )}

      {/* 11 · Swiss 4-Cell */}
      {bentoVariant === 'swiss_4cell' && (
        <>
          <div className={`grid grid-cols-12 ${seamBorder}`}>
            <div className={`col-span-7 border-r ${cellLineColor}`}>
              {renderPhotoButton('h-36')}
            </div>
            <div className="col-span-5 p-3.5 bg-[#FAFAFC] flex flex-col justify-between min-w-0">
              <div className="flex items-start justify-between gap-1">
                <span className="font-mono text-[10px] font-bold text-[#63636B]">
                  #{indexNum}
                </span>
                <BentoCornerVector
                  variant={bentoVector}
                  cardIndex={cardIndex}
                  renderMode={vectorRenderMode}
                  colors={vectorPalette}
                  className="w-7 h-7"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#63636B] block">
                  Award
                </span>
                <span className="font-mono text-xs font-extrabold text-[#09090B] leading-snug line-clamp-2 block">
                  {opportunity.prizePool}
                </span>
              </div>
            </div>
          </div>
          <div className={`px-4 py-3 bg-white ${seamBorder}`}>
            {renderTitle('dark')}
          </div>
          <div className={`grid grid-cols-2 ${seamBorder} bg-white text-[11px]`}>
            <div className={`px-4 py-2 border-r ${cellLineColor} flex items-center gap-1.5 font-mono text-[#52525B]`}>
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full border border-[#09090B] shrink-0 ${urgencyDot}`}
              />
              <span className="truncate">{deadlineLabel}</span>
            </div>
            <div className="px-4 py-2 flex items-center justify-end">
              {renderLocation()}
            </div>
          </div>
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-white min-w-0">
            <div className="space-y-2">
              <p className="rally-card-body text-[#52525B] line-clamp-2 leading-relaxed">
                {opportunity.summary}
              </p>
              <div className="rally-card-meta font-medium text-[#63636B] truncate">
                {tagsText}
              </div>
            </div>
            {renderFooter()}
          </div>
        </>
      )}

      {/* 13 · Prize Hero Cell */}
      {bentoVariant === 'prize_hero_cell' && (
        <>
          <div className={`grid grid-cols-12 ${seamBorder}`}>
            <div
              style={{ backgroundColor: playful.softWash }}
              className={`col-span-6 border-r ${cellLineColor} p-3.5 flex flex-col justify-between min-w-0`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#52525B]">
                  <MiniRallyAsterisk className="w-3 h-3" color={playful.solid} />
                  <span>{theme.label}</span>
                </span>
                {isMatched && <MatchedBadge />}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="font-mono text-sm font-extrabold text-[#09090B] leading-tight line-clamp-2">
                  {opportunity.prizePool}
                </div>
                <div className="text-[10.5px] font-medium text-[#52525B] truncate">
                  {opportunity.organizerName}
                </div>
              </div>
            </div>
            <div className="col-span-6">{renderPhotoButton('h-32')}</div>
          </div>
          <div className={`px-4 py-3 bg-white ${seamBorder} flex items-center justify-between gap-2`}>
            {renderTitle('dark')}
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              renderMode={vectorRenderMode}
              colors={vectorPalette}
              className="w-7 h-7"
            />
          </div>
          {renderBody({ hidePrize: true })}
        </>
      )}

      {/* 14 · Offset Hard Shadow */}
      {bentoVariant === 'offset_hard_shadow' && (
        <>
          <div className={`relative ${seamBorder}`}>
            {renderPhotoButton('h-40')}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFC501] text-[#09090B] border-[1.5px] border-[#09090B] text-[10px] font-extrabold shadow-[2px_2px_0px_#09090B]"
            >
              <MiniRallyAsterisk className="w-2.5 h-2.5" color="#09090B" />
              <span>{opportunity.format}</span>
            </span>
          </div>
          <div className={`px-4 sm:px-5 py-3 bg-white ${seamBorder} flex items-center justify-between gap-3`}>
            {renderTitle('dark')}
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              renderMode={vectorRenderMode}
              colors={vectorPalette}
              className="w-7 h-7"
            />
          </div>
          {renderBody()}
        </>
      )}

      {/* 15 · Notebook Grid */}
      {bentoVariant === 'notebook_grid' && (
        <>
          <div className={seamBorder}>{renderPhotoButton('h-36')}</div>
          <div className="relative flex-1 flex flex-col justify-between p-4 sm:p-5 bg-white min-w-0">
            <CongruentGridOverlay />
            <div className="relative z-10 space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                {renderTitle('dark')}
                <BentoCornerVector
                  variant={bentoVector}
                  cardIndex={cardIndex}
                  renderMode={vectorRenderMode}
                  colors={vectorPalette}
                  className="w-7 h-7"
                />
              </div>
              {renderMetaRow()}
              <p className="rally-card-body text-[#52525B] line-clamp-2 leading-relaxed">
                {opportunity.summary}
              </p>
              <div
                style={{ backgroundColor: playful.softWash }}
                className={`px-3 py-2 ${innerCorner} border ${cellLineColor} flex items-center justify-between gap-2`}
              >
                <span className="font-mono rally-card-prize font-bold text-[#09090B] truncate">
                  {opportunity.prizePool}
                </span>
                {renderLocation()}
              </div>
              <div className="rally-card-meta font-medium text-[#63636B] truncate">
                {tagsText}
              </div>
            </div>
            <div className="relative z-10">{renderFooter()}</div>
          </div>
        </>
      )}

      {/* 16 · Editorial Two-Tone */}
      {bentoVariant === 'editorial_twotone' && (
        <>
          <div
            style={{ backgroundColor: playful.softWash }}
            className={`px-4 sm:px-5 py-3.5 ${seamBorder} space-y-2`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ color: playful.bentoBg }}
                className="text-[10.5px] font-bold uppercase tracking-wider"
              >
                {theme.label} · {opportunity.format}
              </span>
              <BentoCornerVector
                variant={bentoVector}
                cardIndex={cardIndex}
                renderMode={vectorRenderMode}
                colors={vectorPalette}
                className="w-7 h-7"
              />
            </div>
            {renderTitle('dark', false)}
          </div>
          <div className={seamBorder}>{renderPhotoButton('h-36')}</div>
          {renderBody()}
        </>
      )}

      {/* 17 · Compact Strip */}
      {bentoVariant === 'compact_strip' && (
        <>
          <div className={seamBorder}>{renderPhotoButton('h-24')}</div>
          <div className={`px-4 sm:px-5 py-3 bg-white ${seamBorder} flex items-center justify-between gap-3`}>
            {renderTitle('dark')}
            <BentoCornerVector
              variant={bentoVector}
              cardIndex={cardIndex}
              renderMode={vectorRenderMode}
              colors={vectorPalette}
              className="w-7 h-7"
            />
          </div>
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-white min-w-0">
            <div className="space-y-2.5 min-w-0">
              <p className="rally-card-body text-[#52525B] line-clamp-2 leading-relaxed">
                {opportunity.summary}
              </p>
              <div className="font-mono rally-card-prize font-bold text-[#09090B] truncate">
                {opportunity.prizePool}
              </div>
              <div className={`grid grid-cols-2 border ${cellLineColor} text-[11px]`}>
                <div className={`px-2.5 py-1.5 border-r ${cellLineColor} flex items-center gap-1.5 font-mono text-[#52525B]`}>
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full border border-[#09090B] shrink-0 ${urgencyDot}`}
                  />
                  <span className="truncate">{deadlineLabel}</span>
                </div>
                <div className="px-2.5 py-1.5 flex items-center justify-end">
                  {renderLocation()}
                </div>
              </div>
              <div className="rally-card-meta font-medium text-[#63636B] truncate">
                {tagsText}
              </div>
            </div>
            {renderFooter()}
          </div>
        </>
      )}

      {/* 18 · Index Ledger */}
      {bentoVariant === 'index_ledger' && (
        <>
          <div className={`grid grid-cols-12 ${seamBorder} bg-white`}>
            <div className={`col-span-4 border-r ${cellLineColor} p-3 flex flex-col justify-between`}>
              <span className="font-mono text-2xl font-extrabold tracking-tighter text-[#09090B] leading-none">
                {indexNum}
              </span>
              <BentoCornerVector
                variant={bentoVector}
                cardIndex={cardIndex}
                renderMode={vectorRenderMode}
                colors={vectorPalette}
                className="w-7 h-7"
              />
            </div>
            <div className="col-span-8">{renderPhotoButton('h-28')}</div>
          </div>
          <div className={`px-4 sm:px-5 py-3 bg-white ${seamBorder}`}>
            {renderTitle('dark', false)}
          </div>
          {renderBody()}
        </>
      )}

      {/* 19 · Obsidian Black Header Slab */}
      {bentoVariant === 'obsidian_header' && (
        <>
          <div className={`px-4 sm:px-5 py-3.5 bg-[#09090B] text-white ${seamBorder} space-y-2`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#DECAFF]">
                {theme.label} · {opportunity.prizePool}
              </span>
              <BentoCornerVector
                variant={bentoVector}
                cardIndex={cardIndex}
                renderMode={vectorRenderMode}
                colors={playful.cornerVectorColors}
                className="w-7 h-7"
              />
            </div>
            {renderTitle('light', false)}
          </div>
          <div className={seamBorder}>{renderPhotoButton('h-36')}</div>
          {renderBody({ hidePrize: true })}
        </>
      )}

      {/* 20 · Full Bleed Scrim */}
      {bentoVariant === 'full_bleed_scrim' && (
        <>
          <div className={seamBorder}>
            {renderPhotoButton(
              'h-52',
              '',
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/35 to-transparent flex flex-col justify-between p-4">
                <div className="flex justify-end">
                  <BentoCornerVector
                    variant={bentoVector}
                    cardIndex={cardIndex}
                    renderMode={vectorRenderMode}
                    colors={playful.cornerVectorColors}
                    className="w-8 h-8"
                  />
                </div>
                <div className="space-y-1 pointer-events-auto pr-12">
                  <span className="font-mono text-[11px] font-bold text-[#DECAFF] block">
                    {opportunity.prizePool}
                  </span>
                  {renderTitle('light', false)}
                </div>
              </div>
            )}
          </div>
          {renderBody({ hidePrize: true })}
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
