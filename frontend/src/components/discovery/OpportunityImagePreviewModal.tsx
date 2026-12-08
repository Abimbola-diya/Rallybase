import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bookmark, Check, MapPin, Sparkles, X } from 'lucide-react';
import { Opportunity } from '../../types';
import { OpportunityCategoryTheme } from '../../utils/categoryTheme';
import { AccessibleModal } from '../ui/AccessibleModal';
import { EventBanner } from '../ui/EventBanner';
import { ThumbModalStyleId } from './cardThemePresets';

interface OpportunityImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  opportunity: Opportunity;
  theme: OpportunityCategoryTheme;
  isMatched: boolean;
  isSaved: boolean;
  onSaveToggle: (e: React.MouseEvent) => void;
  deadlineLabel: string;
  urgencyDot: string;
  locationText: string;
  modalStyle?: ThumbModalStyleId;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/**
 * Clean image-first lightbox pop-out over a blurred backdrop with a compact
 * floating caption bar and direct "See more" CTA.
 */
const PhotoLightboxModal: React.FC<OpportunityImagePreviewModalProps> = ({
  isOpen,
  onClose,
  opportunity,
  theme,
  isMatched,
  isSaved,
  onSaveToggle,
  deadlineLabel,
  urgencyDot,
}) => {
  const uid = useId();
  const titleId = `opp-lightbox-title-${uid}`;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const shouldReduceMotion = useReducedMotion();
  const CategoryIcon = theme.icon;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const shell = document.getElementById('app-shell-root');
    if (shell) {
      shell.inert = true;
    }

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = prevOverflow;
      if (shell) {
        shell.inert = false;
      }
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const content = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: shouldReduceMotion ? 0.01 : 0.18, ease: EASE_OUT } }}
          exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0.01 : 0.14, ease: EASE_OUT } }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-950/70 backdrop-blur-md overscroll-contain"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.22, ease: EASE_OUT }}
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-[#09090B] border border-white/15 shadow-2xl"
          >
            {/* Floating close button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={`Close ${opportunity.title} preview`}
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#09090B]/70 text-white hover:bg-[#09090B] border border-white/20 backdrop-blur-md flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC501]"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2.25]" />
            </button>

            {/* Full uncropped picture stage */}
            <div className="relative w-full">
              <EventBanner
                title={opportunity.title}
                type={opportunity.type}
                bannerUrl={opportunity.bannerUrl}
                bannerTheme={opportunity.bannerTheme}
                organizerName={opportunity.organizerName}
                variant="hero"
                className="!h-64 sm:!h-[360px]"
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

            {/* Sleek dark caption & "See more" bar */}
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[#111114] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-white/65 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-semibold text-white/90">
                    <CategoryIcon aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                    <span>{theme.label}</span>
                  </span>
                  <span>·</span>
                  <span className="font-mono font-semibold text-[#FFC501]">{opportunity.prizePool}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${urgencyDot}`} />
                    {deadlineLabel}
                  </span>
                </div>
                <h2
                  id={titleId}
                  className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2"
                >
                  {opportunity.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onSaveToggle}
                  aria-pressed={isSaved}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[36px] ${
                    isSaved
                      ? 'bg-[#FFC501] text-[#09090B]'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.25]" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
                      <span>Save</span>
                    </>
                  )}
                </button>

                <Link
                  to={`/opportunities/${opportunity.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#09090B] hover:bg-[#FFC501] px-4 py-2 text-xs font-bold transition-colors min-h-[36px] group/see"
                >
                  <span>See more</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="w-3.5 h-3.5 stroke-[2.25] rtl:-scale-x-100 transition-transform duration-150 group-hover/see:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(content, document.body);
};

/**
 * Pop-out preview modal triggered from a Bento Ticket card thumbnail, supporting
 * either an image-first lightbox or a structured Quick View card.
 */
export const OpportunityImagePreviewModal: React.FC<OpportunityImagePreviewModalProps> = (
  props
) => {
  const {
    isOpen,
    onClose,
    opportunity,
    theme,
    isMatched,
    isSaved,
    onSaveToggle,
    deadlineLabel,
    urgencyDot,
    locationText,
    modalStyle = 'photo_lightbox',
  } = props;

  const uid = useId();
  const titleId = `opp-preview-title-${uid}`;
  const descriptionId = `opp-preview-desc-${uid}`;
  const CategoryIcon = theme.icon;

  if (modalStyle === 'photo_lightbox') {
    return <PhotoLightboxModal {...props} />;
  }

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId={titleId}
      descriptionId={descriptionId}
      maxWidthClass="max-w-2xl"
      title={opportunity.title}
      description={
        <span className="capitalize">
          {theme.label} · {opportunity.format} · {opportunity.organizerName}
        </span>
      }
      icon={<CategoryIcon className="w-4 h-4 stroke-[2]" />}
      iconToneClass={theme.badgeClasses}
      closeLabel={`Close ${opportunity.title} preview`}
      headerRight={
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F4F6] text-[11px] font-mono tabular-nums text-[#52525B]">
          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${urgencyDot}`} />
          {deadlineLabel}
        </span>
      }
      footer={
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onSaveToggle}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs transition-[transform,background-color,color] duration-150 active:scale-[0.96] min-h-[38px] ${
              isSaved ? 'btn-tactile-accent' : 'btn-tactile-secondary'
            }`}
          >
            {isSaved ? (
              <>
                <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.25]" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Save</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            {isSaved && (
              <Link
                to={`/workspaces/${opportunity.id}`}
                onClick={onClose}
                className="btn-tactile-secondary px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 min-h-[38px]"
              >
                Open Workspace
              </Link>
            )}
            <Link
              to={`/opportunities/${opportunity.slug}`}
              onClick={onClose}
              className="btn-tactile-primary ps-4 pe-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px] group/see"
            >
              <span>See more</span>
              <ArrowRight
                aria-hidden="true"
                className="w-3.5 h-3.5 stroke-[2] rtl:-scale-x-100 transition-transform duration-150 group-hover/see:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl overflow-hidden border border-[#18181B]/12">
          <EventBanner
            title={opportunity.title}
            type={opportunity.type}
            bannerUrl={opportunity.bannerUrl}
            bannerTheme={opportunity.bannerTheme}
            organizerName={opportunity.organizerName}
            variant="hero"
            className="!h-56 sm:!h-72"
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

        <p className="text-sm text-[#3F3F46] leading-relaxed">{opportunity.summary}</p>

        <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl bg-[#F4F4F6] px-3.5 py-2.5 text-xs">
          <span className="font-mono font-bold text-[#09090B]">{opportunity.prizePool}</span>
          <div className="flex items-center gap-3 text-[#52525B] flex-wrap">
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
              <span>{locationText}</span>
            </span>
            <span className="sm:hidden inline-flex items-center gap-1 font-mono tabular-nums">
              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${urgencyDot}`} />
              {deadlineLabel}
            </span>
          </div>
        </div>

        {opportunity.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {opportunity.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium text-[#52525B] px-2.5 py-1 rounded-lg bg-[#F4F4F6]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </AccessibleModal>
  );
};
