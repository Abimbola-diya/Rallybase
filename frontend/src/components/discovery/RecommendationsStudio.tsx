import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { ALL_INTEREST_TAGS, OpportunityType } from '../../types';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { getRelativeDeadline } from '../../utils/dateUtils';
import {
  computeInterestTagCounts,
  rankOpportunitiesWithScores,
  type RecommendationFormatFilter,
  type RecommendationPriority,
} from '../../utils/recommendationScoring';
import { RecommendationSparklesIcon } from './RecommendationSparklesIcon';

interface RecommendationsStudioProps {
  mode: 'overlay' | 'page';
  onClose: () => void;
}

const EMPTY_TYPES: OpportunityType[] = [];

const FORMAT_OPTIONS: ReadonlyArray<{ id: RecommendationFormatFilter; label: string }> = [
  { id: 'any', label: 'Any format' },
  { id: 'Online', label: 'Online' },
  { id: 'In-Person', label: 'In-Person' },
  { id: 'Hybrid', label: 'Hybrid' },
];

const TYPE_OPTIONS: ReadonlyArray<{ id: OpportunityType; label: string }> = [
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'event', label: 'Events' },
  { id: 'grant', label: 'Grants' },
  { id: 'venture_hub', label: 'Venture Hubs' },
];

const PRIORITY_OPTIONS: ReadonlyArray<{
  id: RecommendationPriority;
  label: string;
  desc: string;
}> = [
  { id: 'best_match', label: 'Best Match', desc: 'Rank by track & format overlap' },
  { id: 'closing_soon', label: 'Closing Soon', desc: 'Urgent matching deadlines first' },
  { id: 'top_rewards', label: 'Top Rewards', desc: 'Biggest prize pools up top' },
];

/**
 * Calibration studio for prioritizing domain tracks, delivery format, category mix,
 * and tie-breaker ordering with a live Top-3 Picks preview.
 */
export const RecommendationsStudio: React.FC<RecommendationsStudioProps> = ({
  mode,
  onClose,
}) => {
  const allOpportunities = useAllOpportunities();
  const savedInterests = useWorkspaceStore((s) => s.selectedInterests);
  const rawSavedFormat = useWorkspaceStore((s) => s.recommendationFormat);
  const rawSavedPriority = useWorkspaceStore((s) => s.recommendationPriority);
  const rawSavedTypes = useWorkspaceStore((s) => s.recommendationTypes);
  const savedFormat = rawSavedFormat ?? 'any';
  const savedPriority = rawSavedPriority ?? 'best_match';
  const savedTypes = rawSavedTypes ?? EMPTY_TYPES;
  const customOpportunities = useWorkspaceStore((s) => s.customOpportunities);
  const setRecommendationPrefs = useWorkspaceStore((s) => s.setRecommendationPrefs);

  const [draftInterests, setDraftInterests] = useState<string[]>(savedInterests);
  const [draftFormat, setDraftFormat] = useState<RecommendationFormatFilter>(savedFormat);
  const [draftPriority, setDraftPriority] = useState<RecommendationPriority>(savedPriority);
  const [draftTypes, setDraftTypes] = useState<OpportunityType[]>(savedTypes);

  const tagCounts = useMemo(
    () => computeInterestTagCounts(allOpportunities),
    [allOpportunities]
  );

  const customIds = useMemo(
    () => new Set(customOpportunities.map((c) => c.id)),
    [customOpportunities]
  );

  const draftPrefs = useMemo(
    () => ({
      interests: draftInterests,
      format: draftFormat,
      priority: draftPriority,
      types: draftTypes,
    }),
    [draftInterests, draftFormat, draftPriority, draftTypes]
  );

  const rankedPreview = useMemo(
    () => rankOpportunitiesWithScores(allOpportunities, draftPrefs, customIds),
    [allOpportunities, draftPrefs, customIds]
  );

  const hasFilters =
    draftInterests.length > 0 || draftFormat !== 'any' || draftTypes.length > 0;
  const matchedCount = useMemo(
    () => (hasFilters ? rankedPreview.filter((s) => s.score > 0).length : rankedPreview.length),
    [hasFilters, rankedPreview]
  );
  const topThreePicks = rankedPreview.slice(0, 3);

  const toggleDraftInterest = (tag: string) => {
    setDraftInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleDraftType = (oppType: OpportunityType) => {
    setDraftTypes((prev) =>
      prev.includes(oppType) ? prev.filter((x) => x !== oppType) : [...prev, oppType]
    );
  };

  const handleReset = () => {
    setDraftInterests([]);
    setDraftFormat('any');
    setDraftPriority('best_match');
    setDraftTypes([]);
  };

  const handleApply = () => {
    setRecommendationPrefs(draftPrefs);
    toast.success(
      hasFilters
        ? `Updated Picks (${matchedCount} matching · prioritized by ${
            draftPriority === 'closing_soon'
              ? 'deadline'
              : draftPriority === 'top_rewards'
                ? 'reward size'
                : 'best match'
          })`
        : 'Showing all tracks sorted by upcoming deadline'
    );
    onClose();
  };

  const hasChanges =
    draftInterests.join('|') !== savedInterests.join('|') ||
    draftFormat !== savedFormat ||
    draftPriority !== savedPriority ||
    draftTypes.join('|') !== savedTypes.join('|');

  const isAnyResetDisabled =
    draftInterests.length === 0 &&
    draftFormat === 'any' &&
    draftPriority === 'best_match' &&
    draftTypes.length === 0;

  return (
    <div className="flex flex-col w-full bg-white text-[#09090B] border border-[#09090B]">
      {/* Studio Header */}
      <div className="flex items-start sm:items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#09090B]/12 bg-white">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center shrink-0 border bg-[#09090B] border-[#09090B] text-white"
          >
            <RecommendationSparklesIcon className="w-4 h-4" color="currentColor" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              {mode === 'page' && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-semibold mr-1 cursor-pointer hover:underline underline-offset-4 text-[#52525B] hover:text-[#09090B]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Discover</span>
                </button>
              )}
              <h1
                id="edit-recommendations-title"
                className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight"
              >
                Edit your recommendations
              </h1>
              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 border tabular-nums bg-[#F4F4F5] border-[#09090B]/15 text-[#09090B]">
                {matchedCount} OF {allOpportunities.length} MATCHING
              </span>
            </div>
            <p id="edit-recommendations-desc" className="text-xs sm:text-[13px] mt-0.5 text-[#52525B]">
              Pick focus tracks, format, and tie-breaker lens to rank your discovery Picks.
            </p>
          </div>
        </div>

        {mode === 'overlay' && (
          <button
            type="button"
            data-sheet-close
            onClick={onClose}
            aria-label="Close recommendations studio"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#09090B]/15 text-[#52525B] hover:text-[#09090B] hover:border-[#09090B] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        )}
      </div>

      {/* Main 2-Column Split Workbench */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          mode === 'overlay' ? 'overflow-y-auto max-h-[68dvh]' : ''
        }`}
      >
        {/* Left: Controls (7 cols) */}
        <div className="lg:col-span-7 p-5 sm:p-7 space-y-6">
          {/* 01 // Focus Tracks */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                01 // Focus Tracks
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraftInterests(
                    draftInterests.length === ALL_INTEREST_TAGS.length
                      ? []
                      : [...ALL_INTEREST_TAGS]
                  )
                }
                className="text-[11px] font-semibold underline-offset-4 hover:underline cursor-pointer text-[#52525B] hover:text-[#09090B]"
              >
                {draftInterests.length === ALL_INTEREST_TAGS.length ? 'Clear tracks' : 'Select all 8'}
              </button>
            </div>

            <div role="group" aria-label="Focus tracks" className="grid grid-cols-2 gap-2">
              {ALL_INTEREST_TAGS.map((tag) => {
                const selected = draftInterests.includes(tag);
                const count = tagCounts[tag] ?? 0;

                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleDraftInterest(tag)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#09090B] border-[#09090B] text-white'
                        : 'bg-white border-[#E4E4E7] text-[#09090B] hover:border-[#09090B]'
                    }`}
                  >
                    <span className="truncate">{tag}</span>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span
                        className={`font-mono text-[10.5px] tabular-nums ${
                          selected ? 'text-white/80' : 'text-[#71717A]'
                        }`}
                      >
                        {String(count).padStart(2, '0')}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 border flex items-center justify-center ${
                          selected
                            ? 'bg-white text-[#09090B] border-white'
                            : 'border-[#09090B]/25 bg-white'
                        }`}
                      >
                        {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 02 // Format & Category Mix */}
          <div className="space-y-3 pt-4 border-t border-[#09090B]/12">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              02 // Format & Opportunity Mix
            </span>

            <div className="space-y-2.5">
              <div
                role="group"
                aria-label="Preferred format"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
              >
                {FORMAT_OPTIONS.map((opt) => {
                  const active = draftFormat === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftFormat(opt.id)}
                      aria-pressed={active}
                      className={`px-2.5 py-2 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-white text-[#3F3F46] border-[#09090B]/15 hover:border-[#09090B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div role="group" aria-label="Category boost" className="flex flex-wrap gap-1.5">
                {TYPE_OPTIONS.map((opt) => {
                  const active = draftTypes.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleDraftType(opt.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#09090B] border-[#09090B] text-white'
                          : 'bg-white border-[#09090B]/15 text-[#52525B] hover:border-[#09090B] hover:text-[#09090B]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 03 // Tie-Breaker Lens */}
          <div className="space-y-2.5 pt-4 border-t border-[#09090B]/12">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              03 // Tie-Breaker Lens
            </span>
            <div
              role="group"
              aria-label="Ranking priority"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {PRIORITY_OPTIONS.map((opt) => {
                const active = draftPriority === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraftPriority(opt.id)}
                    aria-pressed={active}
                    className={`p-3 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#09090B] text-white border-[#09090B]'
                        : 'bg-white text-[#09090B] border-[#09090B]/15 hover:border-[#09090B]'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div
                      className={`text-[11px] mt-0.5 leading-snug ${
                        active ? 'text-white/75' : 'text-[#52525B]'
                      }`}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Top 3 Picks Preview (5 cols) */}
        <div className="lg:col-span-5 p-5 sm:p-7 border-t lg:border-t-0 lg:border-s bg-[#FAFAFB] border-[#09090B]/15 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Live Preview // Top 3 Picks
              </span>
              <span className="font-mono text-[10.5px] font-semibold text-[#065F46]">
                {hasFilters ? 'Personalized' : 'Default timeline'}
              </span>
            </div>

            <div className="space-y-2.5">
              {topThreePicks.map((item, idx) => {
                const { opportunity: opp, reasons } = item;
                const timeLeft = getRelativeDeadline(opp.applicationDeadline).label;
                return (
                  <Link
                    key={opp.id}
                    to={`/opportunities/${opp.slug}`}
                    onClick={mode === 'overlay' ? onClose : undefined}
                    className="group block p-3.5 border transition-colors bg-white border-[#09090B]/15 hover:border-[#09090B]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] font-bold px-1.5 py-0.5 border ${
                          idx === 0
                            ? 'bg-[#09090B] border-[#09090B] text-white'
                            : 'bg-[#F4F4F5] border-[#09090B]/15 text-[#09090B]'
                        }`}
                      >
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[10.5px] tabular-nums text-[#52525B]">
                        {opp.format} · {timeLeft}
                      </span>
                    </div>

                    <p className="text-[13.5px] font-bold tracking-tight leading-snug mt-2 line-clamp-2 group-hover:underline underline-offset-2">
                      {opp.title}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="font-mono text-[11px] font-bold truncate">
                        {opp.prizePool}
                      </span>
                      {reasons.length > 0 && (
                        <div className="flex items-center gap-1 shrink-0">
                          {reasons.map((r) => (
                            <span
                              key={r}
                              className="text-[10px] font-semibold px-1.5 py-0.5 border bg-[#10B981]/10 border-[#10B981]/35 text-[#065F46]"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#52525B]">
            {hasFilters
              ? 'Weighted scoring lifts multi-track & format matches first, while keeping other open opportunities accessible further down the rail.'
              : 'No constraints active — displaying all opportunities ordered by soonest deadline.'}
          </p>
        </div>
      </div>

      {/* Studio Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-[#09090B]/12 bg-[#FAFAFB]">
        <button
          type="button"
          onClick={handleReset}
          disabled={isAnyResetDisabled}
          className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors disabled:opacity-35 disabled:pointer-events-none cursor-pointer text-[#52525B] hover:text-[#09090B]"
        >
          <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Reset all</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 border border-[#09090B]/20 bg-white text-[#09090B] hover:border-[#09090B] text-xs font-semibold transition-colors cursor-pointer"
          >
            {hasChanges ? 'Cancel' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-4 py-2 border bg-[#09090B] text-white border-[#09090B] hover:bg-[#27272A] text-xs font-bold transition-colors cursor-pointer"
          >
            <span>Apply to Picks</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
