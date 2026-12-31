import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Opportunity } from '../../types';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { toast } from 'sonner';
import {
  BentoCardVariantId,
  BentoVectorStyleId,
  CardAccentBarColorMode,
  CardBorderStyleId,
  CardCornerStyleId,
  CardFooterStyleId,
  CardHeroStyleId,
  CardLayoutRhythmId,
  CardStyleId,
  CATEGORY_PLAYFUL_PALETTE,
  HackathonColorSyncMode,
  MetaRowVariantId,
  VectorRenderMode,
  resolvePlanarColors,
} from './cardThemePresets';
import {
  CanvasSwarmCardContent,
  ContrastBandCardContent,
  HeroHighlightCardContent,
  PosterCleanCardContent,
  SharedCardLayoutProps,
  SplitFlipCardContent,
  SplitFlipFullCardContent,
  SurfaceCardVariantContent,
} from './OpportunityCardVariants';
import { BentoCardDesignContent } from './BentoCardDesignVariants';

interface OpportunityCardProps {
  opportunity: Opportunity;
  isMatched?: boolean;
  /** Optional starting beat for calm macro-step staggering. */
  swarmBeat?: number;
  /** Render immediately at full opacity without queuing off-screen swarm reveals. */
  disableSwarm?: boolean;
  /** Interactive visual card theme selection. */
  cardStyle?: CardStyleId;
  /** Optional color sync preset unifying header vector marks & Bento Ticket colors. */
  colorSyncMode?: HackathonColorSyncMode;
  /** Zero-based position inside the rail/grid for alternating vector styles. */
  cardIndex?: number;
  /** Header corner vector artwork inside Bento Ticket cards. */
  bentoVector?: BentoVectorStyleId;
  /** Whether it is this card's sequential turn to blink its corner eye. */
  isEyeTurn?: boolean;
  /** Alignment rhythm preset for Bento Ticket card text rows. */
  layoutRhythm?: CardLayoutRhythmId;
  /** Top image / bento header style for Bento Ticket cards. */
  heroStyle?: CardHeroStyleId;
  /** Outer & divider stroke thickness for Bento Ticket cards. */
  borderStyle?: CardBorderStyleId;
  /** Outer card corner radius treatment ('square' or 'rounded'). */
  cornerStyle?: CardCornerStyleId;
  /** Bento card design layout variant ('01'..'20'). */
  bentoVariant?: BentoCardVariantId;
  /** Meta & deadline row visual style ('01'..'10'). */
  metaVariant?: MetaRowVariantId;
  /** Vector mark fill vs B&W outline rendering mode. */
  vectorRenderMode?: VectorRenderMode;
  /** Footer button palette alignment style. */
  footerStyle?: CardFooterStyleId;
  /** Vertical title accent bar color mode on layout 7. */
  accentBarColorMode?: CardAccentBarColorMode;
  /** Whether to show the redundant category pill in the card header. */
  showCategoryPill?: boolean;
  /** Optional color override for the first corner vector in the row. */
  firstVectorColor?: string;
}

const VARIANT_RENDERERS: Partial<Record<CardStyleId, React.FC<SharedCardLayoutProps>>> = {
  split_flip: SplitFlipCardContent,
  split_flip_bleed: SplitFlipFullCardContent,
  hero_highlight: HeroHighlightCardContent,
  canvas_swarm: CanvasSwarmCardContent,
  contrast_band: ContrastBandCardContent,
  poster_clean: PosterCleanCardContent,
};

const ARTICLE_CLASSES: Record<CardStyleId, string> = {
  flat: 'surface-card surface-card-interactive rounded-2xl',
  split_flip: 'bg-white rounded-2xl border-[2px] border-[#18181B]/85',
  split_flip_bleed: 'bg-white rounded-2xl border-[2px] border-[#18181B]/85',
  bento_ticket: 'bg-white rounded-2xl border-[2px] border-[#18181B]/85',
  hero_highlight: 'bg-white rounded-2xl border border-[#18181B]/12 hover:border-[#18181B]/25',
  canvas_swarm: 'bg-white rounded-2xl border border-[#18181B]/18',
  contrast_band: 'bg-white rounded-[20px] border border-[#18181B]/15',
  poster_clean: 'bg-white rounded-2xl border border-[#18181B]/10 hover:border-[#18181B]/25',
  offset_pop:
    'bg-white rounded-2xl border-[1.75px] border-[#18181B] transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5',
  grid_surface:
    'rounded-2xl border border-[#18181B]/12 hover:border-[#18181B]/25 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
  grid_surface_compact:
    'rounded-2xl border border-[#18181B]/12 hover:border-[#18181B]/25 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
  vector_wave:
    'rounded-[20px] border border-[#18181B]/12 hover:border-[#18181B]/25 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
  poster_matte:
    'bg-white rounded-[20px] border-[1.5px] border-[#18181B]/15 hover:border-[#18181B]/35 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
  ink_doodles:
    'bg-white rounded-[20px] border border-[#18181B]/75 hover:border-[#09090B] transition-colors duration-150',
};

const BENTO_BORDER_CLASSES: Record<CardBorderStyleId, string> = {
  thick_2px: 'bg-white rounded-2xl border-[2px] border-[#18181B]/85',
  hairline_1px: 'bg-white rounded-2xl border border-[#09090B]',
  borderless:
    'bg-white rounded-2xl border-0 shadow-[0_2px_14px_rgba(9,9,11,0.06)]',
};

function applyCornerStyle(classes: string, cornerStyle: CardCornerStyleId): string {
  if (cornerStyle === 'rounded') return classes;
  return classes.replace(/\brounded-(?:2xl|\[20px\])\b/g, 'rounded-none');
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  isMatched = false,
  swarmBeat = 1.0,
  disableSwarm = false,
  cardStyle = 'bento_ticket',
  colorSyncMode = 'match_bento',
  cardIndex = 0,
  bentoVector = 'mix_alternating',
  isEyeTurn,
  layoutRhythm = 'full_prize_rows',
  heroStyle = 'rounded_inset',
  borderStyle = 'hairline_1px',
  cornerStyle = 'square',
  bentoVariant = 'flush_photo',
  metaVariant = 'dark_chip',
  vectorRenderMode = 'colored',
  footerStyle = 'match_solid',
  accentBarColorMode = 'category_theme',
  showCategoryPill = false,
  firstVectorColor,
}) => {
  const swarmProps = <T extends Record<string, unknown>>(attrs: T): T | Record<string, never> =>
    disableSwarm ? {} : attrs;
  const navigate = useNavigate();
  const isSaved = useWorkspaceStore((state) => state.isSaved(opportunity.id));
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const unsaveOpportunity = useWorkspaceStore((state) => state.unsaveOpportunity);
  const recordOpportunityView = useWorkspaceStore((state) => state.recordOpportunityView);

  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
  const theme = CATEGORY_THEMES[opportunity.type] || CATEGORY_THEMES.hackathon;
  const basePlayful = CATEGORY_PLAYFUL_PALETTE[opportunity.type] || CATEGORY_PLAYFUL_PALETTE.hackathon;
  const playful = {
    ...basePlayful,
    bentoBg: resolvePlanarColors(opportunity.type, colorSyncMode).bentoColor,
    cornerVectorColors: (firstVectorColor
      ? [
          firstVectorColor,
          basePlayful.cornerVectorColors[1],
          basePlayful.cornerVectorColors[2],
        ]
      : basePlayful.cornerVectorColors) as [string, string, string],
  };

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSaved) {
      unsaveOpportunity(opportunity.id);
      toast('Removed from Saved Queue', {
        description: opportunity.title,
      });
    } else {
      saveOpportunity(opportunity.id);
      toast.success('Saved to workspace', {
        description: 'Checklist and deadline reminders ready.',
        action: {
          label: 'Open Workspace',
          onClick: () => navigate(`/workspaces/${opportunity.id}`),
        },
      });
    }
  };

  const urgencyDot = {
    critical: 'bg-red-500 motion-safe:animate-pulse',
    warning: 'bg-[#FFC501]',
    normal: 'bg-emerald-500',
    past: 'bg-[#A1A1AA]',
  }[deadline.urgency];

  const locationText = opportunity.location || 'Online';
  const VariantRenderer = VARIANT_RENDERERS[cardStyle];

  const hasHardShadow =
    cardStyle === 'offset_pop' ||
    (cardStyle === 'bento_ticket' && bentoVariant === 'offset_hard_shadow');

  const articleStyle: React.CSSProperties = {
    ...(hasHardShadow ? { boxShadow: '4px 4px 0px #09090B' } : {}),
    backgroundColor: 'var(--bg-card, #FFFFFF)',
  };

  const sharedProps: SharedCardLayoutProps = {
    opportunity,
    isMatched,
    isSaved,
    onSaveToggle: handleSaveToggle,
    onRecordView: () => recordOpportunityView(opportunity.id),
    deadlineLabel: deadline.label,
    urgencyDot,
    locationText,
    theme,
    playful,
    swarmBeat,
    swarmProps,
    cardIndex,
    bentoVector,
    isEyeTurn,
    layoutRhythm,
    heroStyle,
    borderStyle,
    cornerStyle,
    metaVariant,
    vectorRenderMode,
    footerStyle,
    accentBarColorMode,
    showCategoryPill,
  };

  const baseCardSurfaceClasses =
    cardStyle === 'bento_ticket'
      ? BENTO_BORDER_CLASSES[borderStyle]
      : ARTICLE_CLASSES[cardStyle];
  const cardSurfaceClasses = applyCornerStyle(baseCardSurfaceClasses, cornerStyle);

  const cardElement = (
    <motion.article
      layout
      data-cursor-card
      data-card-style={cardStyle}
      data-hero-style={heroStyle}
      data-border-style={borderStyle}
      data-corner-style={cornerStyle}
      data-bento-variant={cardStyle === 'bento_ticket' ? bentoVariant : undefined}
      {...swarmProps({ 'data-swarm-box': 'card', 'data-swarm-beat': swarmBeat })}
      transition={{ type: 'spring', duration: 0.32, bounce: 0.05 }}
      style={articleStyle}
      className={`relative z-10 group h-full overflow-hidden flex flex-col min-w-0 transition-colors duration-150 ${cardSurfaceClasses}`}
    >
      {cardStyle === 'bento_ticket' ? (
        <BentoCardDesignContent {...sharedProps} bentoVariant={bentoVariant} />
      ) : VariantRenderer ? (
        <VariantRenderer {...sharedProps} />
      ) : (
        <SurfaceCardVariantContent {...sharedProps} cardStyle={cardStyle} />
      )}
    </motion.article>
  );

  if (cardStyle === 'canvas_swarm') {
    const backdropCornerClass = cornerStyle === 'square' ? 'rounded-none' : 'rounded-2xl';
    return (
      <div className="relative h-full p-1">
        <div
          aria-hidden="true"
          style={{ backgroundColor: playful.matteBg }}
          className={`pointer-events-none absolute inset-1.5 ${backdropCornerClass} border border-[#18181B]/15 translate-x-1.5 translate-y-1.5 rotate-[1.4deg] z-0`}
        />
        {cardElement}
      </div>
    );
  }

  return cardElement;
};
