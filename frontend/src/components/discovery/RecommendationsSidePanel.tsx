import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronsRight, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { ALL_INTEREST_TAGS, OpportunityFormat, OpportunityType } from '../../types';
import { RegionMapArt } from './RegionMapArt';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useLayoutShellStore } from '../../store/useLayoutShellStore';
import {
  type ReadinessFilter,
  type RegionPreference,
  type RewardMixFilter,
  type RolePreference,
  type TeamSetupPreference,
} from '../../utils/recommendationScoring';

const EMPTY_TYPES: OpportunityType[] = [];

const FORMAT_OPTIONS: ReadonlyArray<{ id: OpportunityFormat; label: string }> = [
  { id: 'Online', label: 'Online' },
  { id: 'In-Person', label: 'In-Person' },
  { id: 'Hybrid', label: 'Hybrid' },
];

const REWARD_OPTIONS: ReadonlyArray<{ id: RewardMixFilter; label: string }> = [
  { id: 'cash', label: 'Cash Prizes & Bounties' },
  { id: 'grant', label: 'Non-Dilutive Grants' },
  { id: 'compute', label: 'Compute & Cloud Credits' },
  { id: 'equity', label: 'Equity & Venture Pilots' },
];

const READINESS_OPTIONS: ReadonlyArray<{ id: ReadinessFilter; label: string }> = [
  { id: 'idea_concept', label: 'Idea / Early Concept' },
  { id: 'working_prototype', label: 'Working Prototype / MVP' },
  { id: 'pitch_ready', label: 'Pitch Ready' },
  { id: 'revenue_traction', label: 'Revenue / Traction' },
];

const ROLE_OPTIONS: ReadonlyArray<{ id: RolePreference; label: string }> = [
  { id: 'engineer', label: 'Engineer' },
  { id: 'designer', label: 'Designer' },
  { id: 'researcher', label: 'Researcher' },
  { id: 'founder', label: 'Founder / Business' },
];

const TEAM_SETUP_OPTIONS: ReadonlyArray<{ id: TeamSetupPreference; label: string }> = [
  { id: 'solo', label: 'Solo' },
  { id: 'need_squad', label: 'Need a squad' },
  { id: 'full_team', label: 'Have a team' },
];

const REGION_OPTIONS: ReadonlyArray<{ id: RegionPreference; label: string }> = [
  { id: 'west_africa', label: 'West Africa' },
  { id: 'east_africa', label: 'East Africa' },
  { id: 'southern_africa', label: 'South Africa' },
  { id: 'europe', label: 'Europe' },
  { id: 'north_america', label: 'North America' },
  { id: 'asia', label: 'Asia' },
];

/**
 * Shared multi-select toggle chip grid used for Role, Team setup, Format, and Region.
 */
function ChipToggleGroup<T extends string>({
  ariaLabel,
  columnsClass,
  options,
  selected,
  onToggle,
}: {
  ariaLabel: string;
  columnsClass: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  selected: T[];
  onToggle: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className={`grid gap-2 ${columnsClass}`}>
      {options.map((opt) => {
        const active = selected.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            aria-pressed={active}
            className={`h-9 px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
              active
                ? 'bg-[#18181B] text-white font-semibold'
                : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF] hover:text-[#18181B]'
            }`}
          >
            {active && <Check className="w-3 h-3 stroke-[2.6] shrink-0" />}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Shared switch row for taste-alignment categories.
 */
const MixToggleRow: React.FC<{
  label: string;
  enabled: boolean;
  onToggle: () => void;
}> = ({ label, enabled, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={enabled}
    className="w-full flex items-center justify-between gap-2 py-2 text-left cursor-pointer"
  >
    <span className="text-[12.5px] font-medium text-[#27272A] truncate">
      {label}
    </span>
    <span
      aria-hidden="true"
      className={`w-8 h-4.5 p-0.5 rounded-full transition-colors flex items-center shrink-0 ${
        enabled ? 'bg-[#2563EB] justify-end' : 'bg-[#D4D4D8] justify-start'
      }`}
    >
      <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
    </span>
  </button>
);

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
  return (
    <AnimatePresence>
      {isOpen && <RecommendationsSidePanelInner key="recommendations-side-panel" />}
    </AnimatePresence>
  );
};

const RecommendationsSidePanelInner: React.FC = () => {
  const closePanel = useLayoutShellStore((s) => s.closeRecommendationsPanel);
  const formatFilters = useLayoutShellStore((s) => s.formatFilters);
  const rewardFilters = useLayoutShellStore((s) => s.rewardFilters);
  const readinessFilters = useLayoutShellStore((s) => s.readinessFilters);
  const roleFilters = useLayoutShellStore((s) => s.roleFilters);
  const teamSetupFilters = useLayoutShellStore((s) => s.teamSetupFilters);
  const regionFilters = useLayoutShellStore((s) => s.regionFilters);
  const setMixPreferences = useLayoutShellStore((s) => s.setMixPreferences);
  const clearExplorerMixFilters = useLayoutShellStore((s) => s.clearExplorerMixFilters);
  const shouldReduceMotion = useReducedMotion();

  const selectedInterests = useWorkspaceStore((s) => s.selectedInterests);
  const rawFormat = useWorkspaceStore((s) => s.recommendationFormat);
  const rawTypes = useWorkspaceStore((s) => s.recommendationTypes);
  const setRecommendationPrefs = useWorkspaceStore((s) => s.setRecommendationPrefs);

  const activeTypes = rawTypes ?? EMPTY_TYPES;

  // Stage edits locally so toggling preferences does not act as a live filter until saved.
  const [draftInterests, setDraftInterests] = useState<string[]>(() => selectedInterests);
  const [draftFormats, setDraftFormats] = useState<OpportunityFormat[]>(() =>
    formatFilters.length > 0
      ? formatFilters
      : rawFormat && rawFormat !== 'any'
        ? [rawFormat]
        : []
  );
  const [draftRewards, setDraftRewards] = useState<RewardMixFilter[]>(() => rewardFilters);
  const [draftReadiness, setDraftReadiness] = useState<ReadinessFilter[]>(() => readinessFilters);
  const [draftRoles, setDraftRoles] = useState<RolePreference[]>(() => roleFilters);
  const [draftTeamSetups, setDraftTeamSetups] = useState<TeamSetupPreference[]>(
    () => teamSetupFilters
  );
  const [draftRegions, setDraftRegions] = useState<RegionPreference[]>(() => regionFilters);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel]);

  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];

  const hasDraftPrefs =
    draftInterests.length > 0 ||
    draftFormats.length > 0 ||
    draftRewards.length > 0 ||
    draftReadiness.length > 0 ||
    draftRoles.length > 0 ||
    draftTeamSetups.length > 0 ||
    draftRegions.length > 0;

  const hasSavedPrefs =
    selectedInterests.length > 0 ||
    formatFilters.length > 0 ||
    rewardFilters.length > 0 ||
    readinessFilters.length > 0 ||
    roleFilters.length > 0 ||
    teamSetupFilters.length > 0 ||
    regionFilters.length > 0;

  const handleReset = () => {
    setDraftInterests([]);
    setDraftFormats([]);
    setDraftRewards([]);
    setDraftReadiness([]);
    setDraftRoles([]);
    setDraftTeamSetups([]);
    setDraftRegions([]);
    setRecommendationPrefs({
      interests: [],
      format: 'any',
      priority: 'best_match',
      types: [],
    });
    clearExplorerMixFilters();
  };

  const handleDone = () => {
    setRecommendationPrefs({
      interests: draftInterests,
      format: draftFormats.length === 1 ? draftFormats[0] : 'any',
      formats: draftFormats,
      priority: 'best_match',
      types: activeTypes,
    });
    setMixPreferences({
      formats: draftFormats,
      rewards: draftRewards,
      readiness: draftReadiness,
      roles: draftRoles,
      teamSetups: draftTeamSetups,
      regions: draftRegions,
    });
    toast.success(
      hasDraftPrefs
        ? 'Preferences saved — recommendations updated for you'
        : 'Preferences saved — showing all opportunities'
    );
    closePanel();
  };

  const canReset = hasDraftPrefs || hasSavedPrefs;
  const hasSelectedTracks = draftInterests.length > 0;

  // Interactive edge-rail drag-right-to-tuck gesture
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const dragOriginRef = useRef<{ x: number; moved: boolean } | null>(null);

  const handleRailPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = { x: e.clientX, moved: false };
  };

  const handleRailPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOriginRef.current) return;
    const dx = Math.max(0, e.clientX - dragOriginRef.current.x);
    if (dx > 4) dragOriginRef.current.moved = true;
    setDragOffsetX(Math.min(dx, 140));
  };

  const handleRailPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOriginRef.current) return;
    const dx = Math.max(0, e.clientX - dragOriginRef.current.x);
    const didMove = dragOriginRef.current.moved;
    dragOriginRef.current = null;
    setDragOffsetX(0);
    if (!didMove || dx >= 36) {
      closePanel();
    }
  };

  return (
    <motion.aside
      aria-label="Customize recommendations"
      initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
      animate={{
        opacity: dragOffsetX > 0 ? Math.max(0.35, 1 - dragOffsetX / 220) : 1,
        x: dragOffsetX,
      }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, x: 28 }}
      transition={
        dragOffsetX > 0
          ? { duration: 0 }
          : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
      }
      className="relative hidden md:flex flex-shrink-0 w-[332px] lg:w-[368px] xl:w-[388px] h-full overflow-hidden bg-white md:rounded-2xl"
    >
      {/* Left-edge morphing slide-away handle (click or drag right to tuck panel) */}
      <button
        type="button"
        onPointerDown={handleRailPointerDown}
        onPointerMove={handleRailPointerMove}
        onPointerUp={handleRailPointerEnd}
        onPointerCancel={() => {
          dragOriginRef.current = null;
          setDragOffsetX(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            closePanel();
          }
        }}
        aria-label="Slide customize panel away"
        title="Click or drag right to tuck away"
        className="group/rail absolute inset-y-0 left-0 z-20 w-4 flex items-center justify-start pl-1 cursor-ew-resize focus-visible:outline-none"
      >
        <span
          aria-hidden="true"
          className="h-11 w-[4px] group-hover/rail:w-5 group-focus-visible/rail:w-5 rounded-full bg-[#D4D4D8] group-hover/rail:bg-[#09090B] group-focus-visible/rail:bg-[#09090B] text-white flex items-center justify-center shadow-xs transition-all duration-150 overflow-hidden"
        >
          <ChevronsRight className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 group-hover/rail:opacity-100 group-hover/rail:translate-x-0 group-focus-visible/rail:opacity-100 group-focus-visible/rail:translate-x-0 transition-all duration-150" />
        </span>
      </button>

      <div className="w-full h-full flex flex-col bg-white text-[#18181B]">
            {/* Top Header — Focus tracks + mechanical esc slide-away keycap */}
            <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-2.5 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Focus tracks
                </h2>
                {hasSelectedTracks && (
                  <span className="text-[10.5px] font-semibold text-[#18181B] bg-[#F4F4F5] px-1.5 py-0.5 rounded-md tabular-nums">
                    {draftInterests.length} selected
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={closePanel}
                aria-label="Exit customize panel (Esc)"
                title="Slide away (Esc)"
                className="group/esc inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F4F4F6] hover:bg-[#09090B] text-[#52525B] hover:text-white border border-[#E4E4E7] hover:border-[#09090B] border-b-[2.5px] active:border-b active:translate-y-[1px] font-mono text-[10.5px] font-semibold tracking-tight transition-all duration-150 cursor-pointer shrink-0"
              >
                <span>esc</span>
                <ChevronsRight
                  aria-hidden="true"
                  className="w-3 h-3 opacity-70 group-hover/esc:opacity-100 group-hover/esc:translate-x-0.5 transition-all duration-150"
                />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 pb-4 space-y-5">
              {/* Borderless Focus Tracks Grid with Spotify-style Artwork Cards */}
              <div role="group" aria-label="Focus tracks" className="grid grid-cols-2 gap-2">
                {ALL_INTEREST_TAGS.map((tag) => {
                      const active = draftInterests.includes(tag);
                      const theme = SPOTIFY_TRACK_THEMES[tag] ?? DEFAULT_SPOTIFY_THEME;
                      const isMutedUnselected = hasSelectedTracks && !active;

                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setDraftInterests((prev) => toggleItem(prev, tag))}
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
                                ? 'bg-black/45 ring-1 ring-inset ring-white/65 justify-end backdrop-blur-[2px]'
                                : 'bg-black/20 ring-1 ring-inset ring-white/15 justify-start'
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded-full transition-colors ${
                                active ? 'bg-white shadow-xs' : 'bg-white/55'
                              }`}
                            />
                          </span>

                          <TrackTiltedArtwork tag={tag} theme={theme} />
                        </button>
                      );
                    })}
              </div>

              {/* Reward & Capital Category */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Reward & capital
                </h3>

                <div className="bg-[#F6F6F7] rounded-2xl px-3.5 py-1.5 space-y-0.5">
                  {REWARD_OPTIONS.map((opt) => (
                    <MixToggleRow
                      key={opt.id}
                      label={opt.label}
                      enabled={draftRewards.includes(opt.id)}
                      onToggle={() => setDraftRewards((prev) => toggleItem(prev, opt.id))}
                    />
                  ))}
                </div>
              </div>

              {/* Readiness Category */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Readiness
                </h3>

                <div className="bg-[#F6F6F7] rounded-2xl px-3.5 py-1.5 space-y-0.5">
                  {READINESS_OPTIONS.map((opt) => (
                    <MixToggleRow
                      key={opt.id}
                      label={opt.label}
                      enabled={draftReadiness.includes(opt.id)}
                      onToggle={() => setDraftReadiness((prev) => toggleItem(prev, opt.id))}
                    />
                  ))}
                </div>
              </div>

              {/* Primary Role Category */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Your role
                  <span className="ms-1.5 text-[11px] font-normal text-[#71717A]">
                    (multi-select available)
                  </span>
                </h3>
                <ChipToggleGroup
                  ariaLabel="Your role"
                  columnsClass="grid-cols-2"
                  options={ROLE_OPTIONS}
                  selected={draftRoles}
                  onToggle={(id) => setDraftRoles((prev) => toggleItem(prev, id))}
                />
              </div>

              {/* Team Setup Category */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Team setup
                  <span className="ms-1.5 text-[11px] font-normal text-[#71717A]">
                    (multi-select available)
                  </span>
                </h3>
                <ChipToggleGroup
                  ariaLabel="Team setup"
                  columnsClass="grid-cols-3"
                  options={TEAM_SETUP_OPTIONS}
                  selected={draftTeamSetups}
                  onToggle={(id) => setDraftTeamSetups((prev) => toggleItem(prev, id))}
                />
              </div>

              {/* Delivery Format — independent multi-select chips */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Format
                  <span className="ms-1.5 text-[11px] font-normal text-[#71717A]">
                    (multi-select available)
                  </span>
                </h3>
                <ChipToggleGroup
                  ariaLabel="Format"
                  columnsClass="grid-cols-3"
                  options={FORMAT_OPTIONS}
                  selected={draftFormats}
                  onToggle={(id) => setDraftFormats((prev) => toggleItem(prev, id))}
                />
              </div>

              {/* Preferred Region / Hub */}
              <div className="space-y-2.5">
                <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                  Preferred region
                  <span className="ms-1.5 text-[11px] font-normal text-[#71717A]">
                    (multi-select available)
                  </span>
                </h3>
                <div role="group" aria-label="Preferred region" className="grid grid-cols-2 gap-2">
                  {REGION_OPTIONS.map((opt) => {
                    const active = draftRegions.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraftRegions((prev) => toggleItem(prev, opt.id))}
                        aria-pressed={active}
                        className={`group relative overflow-hidden h-[54px] px-2.5 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#18181B] text-white'
                            : 'bg-[#F4F4F6] text-[#27272A] hover:bg-[#EAEAEF] hover:text-[#18181B]'
                        }`}
                      >
                        <span className="relative z-10 flex items-center gap-1 min-w-0 pr-1">
                          {active && <Check className="w-3 h-3 stroke-[2.6] shrink-0" />}
                          <span className="text-[11px] font-semibold leading-tight tracking-tight">
                            {opt.label}
                          </span>
                        </span>

                        <div className="relative z-0 -mr-1 flex items-center justify-end">
                          <RegionMapArt region={opt.id} active={active} />
                        </div>
                      </button>
                    );
                  })}
                </div>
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
                <span>Reset preferences</span>
              </button>
            </div>
      </div>
    </motion.aside>
  );
};
