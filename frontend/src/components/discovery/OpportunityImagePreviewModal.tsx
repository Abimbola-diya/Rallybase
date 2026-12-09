import React, { useId } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Check, Eye, Sparkles } from 'lucide-react';
import { Opportunity } from '../../types';
import { OpportunityCategoryTheme } from '../../utils/categoryTheme';
import { formatViewCount } from '../../utils/formatViews';
import { AccessibleModal } from '../ui/AccessibleModal';
import { EventBanner } from '../ui/EventBanner';
import { LocationPinIcon } from '../ui/LocationPinIcon';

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
  vectorColor?: string;
}

/**
 * Quick View modal triggered from a Bento Ticket card thumbnail, displaying the
 * full uncropped opportunity visual, untruncated summary, key details, and a
 * direct "See more" action to the opportunity detail page.
 */
export const OpportunityImagePreviewModal: React.FC<OpportunityImagePreviewModalProps> = ({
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
  vectorColor,
}) => {
  const uid = useId();
  const titleId = `opp-preview-title-${uid}`;
  const descriptionId = `opp-preview-desc-${uid}`;
  const CategoryIcon = theme.icon;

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
          <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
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
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Eye aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75]" />
              <span>{formatViewCount(opportunity.viewCount)} views</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <LocationPinIcon tone={opportunity.type} vectorColor={vectorColor} className="w-4 h-4 shrink-0" />
              <span>{locationText}</span>
            </span>
            <span className="sm:hidden inline-flex items-center gap-1 font-mono tabular-nums">
              <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full border-[1.75px] border-[#09090B] shrink-0 ${urgencyDot}`} />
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
