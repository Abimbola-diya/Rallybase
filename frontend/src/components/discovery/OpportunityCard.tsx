import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  ArrowRight,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { Opportunity } from '../../types';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { EventBanner } from '../ui/EventBanner';
import { toast } from 'sonner';
import {
  CardStyleId,
  CATEGORY_PLAYFUL_PALETTE,
} from './cardThemePresets';

interface OpportunityCardProps {
  opportunity: Opportunity;
  isMatched?: boolean;
  /** Optional starting beat for calm macro-step staggering. */
  swarmBeat?: number;
  /** Render immediately at full opacity without queuing off-screen swarm reveals. */
  disableSwarm?: boolean;
  /** Interactive visual card theme selection. */
  cardStyle?: CardStyleId;
}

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

const MiniRallyAsterisk: React.FC<{ className?: string; color?: string }> = ({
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

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  isMatched = false,
  swarmBeat = 1.0,
  disableSwarm = false,
  cardStyle = 'flat',
}) => {
  const swarmProps = <T extends Record<string, unknown>>(attrs: T): T | Record<string, never> =>
    disableSwarm ? {} : attrs;
  const navigate = useNavigate();
  const isSaved = useWorkspaceStore((state) => state.isSaved(opportunity.id));
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);
  const unsaveOpportunity = useWorkspaceStore((state) => state.unsaveOpportunity);

  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
  const theme = CATEGORY_THEMES[opportunity.type] || CATEGORY_THEMES.hackathon;
  const playful = CATEGORY_PLAYFUL_PALETTE[opportunity.type] || CATEGORY_PLAYFUL_PALETTE.hackathon;
  const CategoryIcon = theme.icon;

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
    critical: 'bg-rose-600 motion-safe:animate-pulse',
    warning: 'bg-amber-600',
    normal: 'bg-[#63636B]',
    past: 'bg-neutral-400',
  }[deadline.urgency];

  const locationText = opportunity.location || 'Online';

  const articleStyle: React.CSSProperties = {
    boxShadow: cardStyle === 'offset_pop' ? '5px 5px 0px #09090B' : 'none',
    backgroundColor: cardStyle === 'vector_wave' ? playful.softWash : 'var(--bg-card, #FFFFFF)',
  };

  const articleClasses: Record<CardStyleId, string> = {
    flat: 'surface-card surface-card-interactive rounded-2xl',
    offset_pop:
      'bg-white rounded-2xl border-[1.75px] border-[#18181B] transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5',
    grid_ribbon:
      'rounded-2xl border border-[#18181B]/12 hover:border-[#18181B]/25 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
    vector_wave:
      'rounded-[20px] border border-[#18181B]/12 hover:border-[#18181B]/25 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
    poster_matte:
      'bg-white rounded-[20px] border-[1.5px] border-[#18181B]/15 hover:border-[#18181B]/35 transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
    ink_doodles:
      'bg-white rounded-[20px] border border-[#18181B]/75 hover:border-[#09090B] transition-colors duration-150',
  };

  return (
    <motion.article
      layout
      data-cursor-card
      data-card-style={cardStyle}
      {...swarmProps({ 'data-swarm-box': 'card', 'data-swarm-beat': swarmBeat })}
      transition={{ type: 'spring', duration: 0.32, bounce: 0.05 }}
      style={articleStyle}
      className={`relative group h-full overflow-hidden flex flex-col min-w-0 ${articleClasses[cardStyle]}`}
    >
      <div
        data-cursor-banner
        {...swarmProps({ 'data-swarm-media': true, 'data-swarm-beat': swarmBeat + 0.32 })}
        style={cardStyle === 'poster_matte' ? { backgroundColor: playful.matteBg } : undefined}
        className={`relative ${cardStyle === 'poster_matte' ? 'p-2.5 pb-2.5 border-b border-[#18181B]/10' : ''
          }`}
      >
        <div className={cardStyle === 'poster_matte' ? 'rounded-[13px] overflow-hidden border border-[#18181B]/15' : ''}>
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            organizerName={opportunity.organizerName}
            variant="featured"
            badgeSlot={
              isMatched ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-100 text-orange-950 text-[11px] font-semibold">
                  <Sparkles aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                  <span>Matched</span>
                </span>
              ) : undefined
            }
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

        {cardStyle === 'vector_wave' && <CardWaveDivider fill={playful.softWash} />}
      </div>

      <div className="relative p-5 sm:p-6 flex-1 flex flex-col justify-between min-w-0">
        {cardStyle === 'grid_ribbon' && <CongruentGridOverlay />}
        {cardStyle === 'ink_doodles' && <InkCornerDoodle accent={playful.doodleColor} />}

        <div className="relative z-10 space-y-4">
          {/* Top Meta Header & Lettering */}
          <div data-cursor-lettering className="space-y-4">
            <div {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 0.55 })} className="flex items-center justify-between gap-2 text-xs">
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
                <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${urgencyDot}`} />
                <span>{deadline.label}</span>
              </div>
            </div>

            {/* Title & Summary */}
            <div data-cursor-title className="space-y-2">
              <Link
                to={`/opportunities/${opportunity.slug}`}
                className="block rounded-md focus-visible:outline-2 group/link"
              >
                <h3 {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.58 })} className="text-base font-semibold text-[#18181B] group-hover/link:text-[#52525B] transition-colors tracking-tight leading-snug line-clamp-2">
                  {opportunity.title}
                </h3>
              </Link>

              <p {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 0.85 })} className="text-[13px] text-[#52525B] line-clamp-2 leading-relaxed">
                {opportunity.summary}
              </p>
            </div>
          </div>

          {/* Prize Pool & Location Well + Tags */}
          <div
            data-cursor-well
            {...swarmProps({ 'data-swarm-box': 'tray', 'data-swarm-beat': swarmBeat + 1.02 })}
            style={
              cardStyle === 'vector_wave'
                ? { backgroundColor: '#FFFFFF', border: `1px solid ${playful.solid}2E` }
                : cardStyle === 'grid_ribbon' || cardStyle === 'poster_matte'
                  ? { backgroundColor: playful.softWash }
                  : undefined
            }
            className="p-3 rounded-xl bg-[#F4F4F6] flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span
              {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.1 })}
              className="font-semibold text-[#18181B] tracking-tight font-mono tabular-nums inline-flex items-center gap-1.5"
            >
              {(cardStyle === 'grid_ribbon' || cardStyle === 'ink_doodles') && (
                <MiniRallyAsterisk className="w-3 h-3 flex-shrink-0" color={playful.solid} />
              )}
              <span>{opportunity.prizePool}</span>
            </span>
            <span
              {...swarmProps({ 'data-swarm-row': true })}
              title={locationText}
              className="text-[#52525B] text-[11px] inline-flex items-center gap-1 truncate max-w-[160px]"
            >
              <MapPin {...swarmProps({ 'data-swarm-row-icon': true })} aria-hidden="true" className="w-3 h-3 text-[#63636B] flex-shrink-0 stroke-[1.75]" />
              <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.14 })} className="truncate">{locationText}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {opportunity.tags.slice(0, 3).map((tag, tagIdx) => (
              <span
                key={tag}
                {...swarmProps({ 'data-swarm-box': 'chip', 'data-swarm-beat': swarmBeat + 1.16 + tagIdx * 0.06 })}
                className={`text-[11px] text-[#63636B] font-medium px-2 py-0.5 rounded-md inline-flex items-center ${cardStyle === 'vector_wave' ? 'bg-white border border-[#18181B]/10' : 'bg-[#F4F4F6]/80'
                  }`}
              >
                <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.22 + tagIdx * 0.06 })}>#{tag}</span>
              </span>
            ))}
            {opportunity.tags.length > 3 && (
              <span {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.38 })} className="text-[11px] text-[#63636B] font-medium">
                +{opportunity.tags.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions — drawn as real button boxes, then icon + label typed inside */}
        <div data-cursor-cta className="relative z-10 pt-5 mt-4 flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            {...swarmProps({ 'data-swarm-row': true, 'data-swarm-box': 'btn', 'data-swarm-beat': swarmBeat + 1.32 })}
            onClick={handleSaveToggle}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${opportunity.title} from Saved Queue` : `Save ${opportunity.title} to Workspace`}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs transition-[transform,background-color,color] duration-150 active:scale-[0.96] min-h-[36px] ${isSaved ? 'btn-tactile-accent' : 'btn-tactile-secondary'
              }`}
          >
            {isSaved ? (
              <>
                <Check {...swarmProps({ 'data-swarm-row-icon': true })} aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.25]" />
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
              className="btn-tactile-primary ps-4 pe-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[36px] group/btn"
            >
              <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.44 })}>Open Workspace</span>
              <ArrowRight {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.52 })} aria-hidden="true" className="w-3.5 h-3.5 stroke-[2] rtl:-scale-x-100 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
            </Link>
          ) : (
            <Link
              to={`/opportunities/${opportunity.slug}`}
              {...swarmProps({ 'data-swarm-box': 'btn', 'data-swarm-beat': swarmBeat + 1.36 })}
              className="btn-tactile-secondary ps-4 pe-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 min-h-[36px] group/btn"
            >
              <span {...swarmProps({ 'data-swarm-text': true, 'data-swarm-beat': swarmBeat + 1.44 })}>Preview</span>
              <ArrowRight {...swarmProps({ 'data-swarm-quiet': true, 'data-swarm-beat': swarmBeat + 1.52 })} aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75] rtl:-scale-x-100 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
};
