import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp, RotateCcw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { ALL_INTEREST_TAGS, OpportunityType } from '../../types';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useLayoutShellStore } from '../../store/useLayoutShellStore';
import { getRelativeDeadline } from '../../utils/dateUtils';
import {
  rankOpportunitiesWithScores,
  type RecommendationFormatFilter,
  type RecommendationPriority,
} from '../../utils/recommendationScoring';

const EMPTY_TYPES: OpportunityType[] = [];

const FORMAT_OPTIONS: ReadonlyArray<{ id: RecommendationFormatFilter; label: string }> = [
  { id: 'any', label: 'Any' },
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

const PRIORITY_OPTIONS: ReadonlyArray<{ id: RecommendationPriority; label: string }> = [
  { id: 'best_match', label: 'Best Match' },
  { id: 'closing_soon', label: 'Closing Soon' },
  { id: 'top_rewards', label: 'Top Rewards' },
];

interface SpotifyTrackTheme {
  bg: string;
  coverSrc: string;
  isCutout?: boolean;
}

const SPOTIFY_TRACK_THEMES: Record<string, SpotifyTrackTheme> = {
  Web3: { bg: '#D40B6A', coverSrc: '/track-covers/web3.jpg' },
  Fintech: { bg: '#6D28D9', coverSrc: '/track-covers/healthtech.jpg' },
  Agritech: { bg: '#225B4C', coverSrc: '/track-covers/agritech.jpg' },
  Foodtech: { bg: '#7D2E4E', coverSrc: '/track-covers/foodtech.jpg' },
  'AI / ML': { bg: '#1C1D21', coverSrc: '/track-covers/aiml.jpg' },
  Healthtech: { bg: '#1442B8', coverSrc: '/track-covers/healthtech-mask.jpg' },
  'Climate & Energy': { bg: '#0E6B47', coverSrc: '/track-covers/climate.avif' },
  'Developer Tools': { bg: '#35383E', coverSrc: '/track-covers/devtools.jpg' },
};

const DEFAULT_SPOTIFY_THEME: SpotifyTrackTheme = {
  bg: '#18181B',
  coverSrc: '/track-covers/web3.jpg',
};

/**
 * Tilted mini editorial photo or transparent cutout artwork anchored in the bottom-right corner.
 */
const TrackTiltedArtwork: React.FC<{ tag: string; theme: SpotifyTrackTheme }> = ({
  theme,
}) => {
  if (theme.isCutout) {
    return (
      <img
        src={theme.coverSrc}
        alt=""
        aria-hidden="true"
        width={54}
        height={46}
        decoding="async"
        className="pointer-events-none absolute right-0.5 -bottom-1 w-[54px] h-[46px] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.42)] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -right-1.5 -bottom-2 w-[48px] h-[48px] rounded-[4px] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.36)] rotate-[24deg] transition-transform duration-200 group-hover:rotate-[18deg] group-hover:scale-105 bg-black/20"
    >
      <img
        src={theme.coverSrc}
        alt=""
        width={48}
        height={48}
        decoding="async"
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
};

/**
 * Right-docked desktop calibration panel with Spotify-style focus track cards.
 */
export const RecommendationsSidePanel: React.FC = () => {
  const isOpen = useLayoutShellStore((s) => s.recommendationsPanelOpen);
  if (!isOpen) return null;
  return <RecommendationsSidePanelInner />;
};

const RecommendationsSidePanelInner: React.FC = () => {
  const closePanel = useLayoutShellStore((s) => s.closeRecommendationsPanel);
  const shouldReduceMotion = useReducedMotion();

  const allOpportunities = useAllOpportunities();
  const selectedInterests = useWorkspaceStore((s) => s.selectedInterests);
  const rawFormat = useWorkspaceStore((s) => s.recommendationFormat);
  const rawPriority = useWorkspaceStore((s) => s.recommendationPriority);
  const rawTypes = useWorkspaceStore((s) => s.recommendationTypes);
  const customOpportunities = useWorkspaceStore((s) => s.customOpportunities);
  const setRecommendationPrefs = useWorkspaceStore((s) => s.setRecommendationPrefs);

  const activeFormat = rawFormat ?? 'any';
  const activePriority = rawPriority ?? 'best_match';
  const activeTypes = rawTypes ?? EMPTY_TYPES;

  const [tracksExpanded, setTracksExpanded] = useState(true);
  const [matchesExpanded, setMatchesExpanded] = useState(true);
  const [trackQuery, setTrackQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel]);

  const customIds = useMemo(
    () => new Set(customOpportunities.map((c) => c.id)),
    [customOpportunities]
  );

  const currentPrefs = useMemo(
    () => ({
      interests: selectedInterests,
      format: activeFormat,
      priority: activePriority,
      types: activeTypes,
    }),
    [selectedInterests, activeFormat, activePriority, activeTypes]
  );

  const rankedPreview = useMemo(
    () => rankOpportunitiesWithScores(allOpportunities, currentPrefs, customIds),
    [allOpportunities, currentPrefs, customIds]
  );

  const hasFilters =
    selectedInterests.length > 0 || activeFormat !== 'any' || activeTypes.length > 0;
  const matchedCount = useMemo(
    () => (hasFilters ? rankedPreview.filter((s) => s.score > 0).length : rankedPreview.length),
    [hasFilters, rankedPreview]
  );
  const topMatches = rankedPreview.slice(0, 3);

  const filteredTags = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return ALL_INTEREST_TAGS;
    return ALL_INTEREST_TAGS.filter((tag) => tag.toLowerCase().includes(q));
  }, [trackQuery]);

  const toggleTrack = (tag: string) => {
    const nextInterests = selectedInterests.includes(tag)
      ? selectedInterests.filter((t) => t !== tag)
      : [...selectedInterests, tag];
    setRecommendationPrefs({ ...currentPrefs, interests: nextInterests });
  };

  const setFormat = (format: RecommendationFormatFilter) => {
    setRecommendationPrefs({ ...currentPrefs, format });
  };

  const toggleType = (oppType: OpportunityType) => {
    const nextTypes = activeTypes.includes(oppType)
      ? activeTypes.filter((t) => t !== oppType)
      : [...activeTypes, oppType];
    setRecommendationPrefs({ ...currentPrefs, types: nextTypes });
  };

  const setPriority = (priority: RecommendationPriority) => {
    setRecommendationPrefs({ ...currentPrefs, priority });
  };

  const handleReset = () => {
    setRecommendationPrefs({
      interests: [],
      format: 'any',
      priority: 'best_match',
      types: [],
    });
    setTrackQuery('');
  };

  const handleDone = () => {
    toast.success(
      hasFilters
        ? `Prioritizing ${matchedCount} matching Picks`
        : 'Showing all tracks by upcoming deadline'
    );
    closePanel();
  };

  const canReset = hasFilters || activePriority !== 'best_match';
  const hasSelectedTracks = selectedInterests.length > 0;

  return (
    <aside
      aria-label="Customize recommendations"
      className="hidden md:flex flex-shrink-0 w-[332px] lg:w-[368px] xl:w-[388px] h-full overflow-hidden bg-white md:rounded-2xl"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full flex flex-col bg-white text-[#18181B]"
      >
            {/* Top Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 pt-4 pb-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Customize
                </h2>
                <span className="text-[11px] font-medium text-[#71717A] tabular-nums">
                  {matchedCount} picks
                </span>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close customize panel"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 pb-4 space-y-4">
              {/* Borderless Focus Tracks Grid with Spotify-style Artwork Cards */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setTracksExpanded((v) => !v)}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#18181B]">
                      Focus tracks
                    </span>
                    {hasSelectedTracks && (
                      <span className="text-[10.5px] font-semibold text-[#18181B] bg-[#F4F4F5] px-1.5 py-0.5 rounded-md tabular-nums">
                        {selectedInterests.length} selected
                      </span>
                    )}
                  </div>
                  {tracksExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#71717A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
                  )}
                </button>

                {tracksExpanded && (
                  <div role="group" aria-label="Focus tracks" className="grid grid-cols-2 gap-2">
                    {ALL_INTEREST_TAGS.map((tag) => {
                      const active = selectedInterests.includes(tag);
                      const theme = SPOTIFY_TRACK_THEMES[tag] ?? DEFAULT_SPOTIFY_THEME;
                      const isMutedUnselected = hasSelectedTracks && !active;

                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTrack(tag)}
                          aria-pressed={active}
                          style={{ backgroundColor: theme.bg }}
                          className={`group relative overflow-hidden h-[58px] rounded-[6px] px-2.5 py-2 text-left flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                            active
                              ? 'hover:brightness-[1.04]'
                              : isMutedUnselected
                                ? 'opacity-80 saturate-[0.85] hover:opacity-100 hover:saturate-100'
                                : 'hover:brightness-[1.05]'
                          }`}
                        >
                          <span className="relative z-10 text-[12.5px] font-bold tracking-tight text-white leading-tight max-w-[78%] truncate">
                            {tag}
                          </span>

                          <span
                            aria-hidden="true"
                            className={`relative z-10 w-8 h-4.5 p-0.5 rounded-full transition-colors flex items-center ${
                              active
                                ? 'bg-white justify-end shadow-xs'
                                : 'bg-white/25 ring-1 ring-inset ring-white/25 justify-start'
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded-full shadow-xs transition-colors ${
                                active ? 'bg-[#09090B]' : 'bg-white/85'
                              }`}
                            />
                          </span>

                          <TrackTiltedArtwork tag={tag} theme={theme} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Opportunity Mix */}
              <div className="bg-[#F6F6F7] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#18181B]">
                    Opportunity mix
                  </span>
                  <span className="text-[11px] text-[#71717A]">
                    {activeTypes.length === 0 ? 'All' : `${activeTypes.length} active`}
                  </span>
                </div>
                <div className="divide-y divide-[#E4E4E7]/70">
                  {TYPE_OPTIONS.map((opt) => {
                    const enabled = activeTypes.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleType(opt.id)}
                        aria-pressed={enabled}
                        className="w-full flex items-center justify-between py-2 first:pt-1 last:pb-0.5 text-left cursor-pointer"
                      >
                        <span className="text-[12.5px] font-medium text-[#27272A]">
                          {opt.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`w-8 h-4.5 p-0.5 rounded-full transition-colors flex items-center ${
                            enabled
                              ? 'bg-[#2563EB] justify-end'
                              : 'bg-[#D4D4D8] justify-start'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Format */}
              <div className="bg-[#F6F6F7] rounded-2xl p-3.5 space-y-2">
                <span className="block text-[13px] font-semibold text-[#18181B]">
                  Format
                </span>
                <div className="grid grid-cols-4 gap-1 bg-[#E4E4E7]/60 p-0.5 rounded-xl">
                  {FORMAT_OPTIONS.map((opt) => {
                    const active = activeFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormat(opt.id)}
                        aria-pressed={active}
                        className={`py-1.5 px-1 rounded-[10px] text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#09090B] font-semibold shadow-2xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort & Live Preview */}
              <div className="bg-[#F6F6F7] rounded-2xl p-3.5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setMatchesExpanded((v) => !v)}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-[13px] font-semibold text-[#18181B]">
                    Sort & top picks
                  </span>
                  {matchesExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#71717A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
                  )}
                </button>

                {matchesExpanded && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {PRIORITY_OPTIONS.map((opt) => {
                        const active = activePriority === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPriority(opt.id)}
                            aria-pressed={active}
                            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#18181B] text-white font-semibold'
                                : 'bg-white text-[#52525B] border border-[#E4E4E7] hover:text-[#18181B]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={trackQuery}
                        onChange={(e) => setTrackQuery(e.target.value)}
                        placeholder="Quick find track..."
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-white border border-[#E4E4E7] text-[12px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#A1A1AA]"
                      />
                    </div>

                    {trackQuery.trim().length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {filteredTags.map((tag) => {
                          const active = selectedInterests.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleTrack(tag)}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-medium border cursor-pointer ${
                                active
                                  ? 'bg-[#18181B] text-white border-[#18181B]'
                                  : 'bg-white text-[#3F3F46] border-[#E4E4E7]'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="space-y-1.5 pt-1">
                      {topMatches.map((item, idx) => {
                        const { opportunity: opp } = item;
                        const timeLeft = getRelativeDeadline(opp.applicationDeadline).label;
                        return (
                          <Link
                            key={opp.id}
                            to={`/opportunities/${opp.slug}`}
                            className="block bg-white border border-[#E4E4E7]/80 hover:border-[#A1A1AA] rounded-xl p-2.5 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px] font-medium text-[#71717A]">
                              <span>#{idx + 1} · {opp.format}</span>
                              <span className="tabular-nums">{timeLeft}</span>
                            </div>
                            <p className="text-[12px] font-semibold text-[#18181B] leading-snug mt-0.5 line-clamp-1">
                              {opp.title}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pinned Bottom Action Area */}
            <div className="px-4 sm:px-5 pt-2.5 pb-3.5 border-t border-[#F4F4F5] space-y-2 shrink-0 bg-white">
              <button
                type="button"
                onClick={handleDone}
                className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Save preferences
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={!canReset}
                className="w-full py-1 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#71717A] hover:text-[#18181B] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset filters</span>
              </button>
            </div>
      </motion.div>
    </aside>
  );
};
