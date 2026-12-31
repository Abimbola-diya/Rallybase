import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import {
  type CommunityBuilderPerson,
  type LedgerSeatBadgeId,
  type MatchmakerBannerPaletteOption,
  type MatchmakerLeftDirectionId,
} from './communityDirections';

interface MatchmakerLeftPaneProps {
  leftDirection: MatchmakerLeftDirectionId;
  headerLabel: string;
  bannerPalette: MatchmakerBannerPaletteOption;
  seatBadgeStyle: LedgerSeatBadgeId;
  teams: CommunityBuilderPerson[];
  activeTeamId: string;
  onSelectTeam: (teamId: string) => void;
  onOpenPostTeam: () => void;
}

interface MiniMember {
  name: string;
  avatarUrl?: string;
}

const POSTER_COLORS = [
  'bg-[#B5F267] text-[#09090B]',
  'bg-[#FACC15] text-[#09090B]',
  'bg-[#FFC4EB] text-[#09090B]',
  'bg-[#EFF4FF] text-[#1E3A8A]',
  'bg-[#FFE7DC] text-[#9A3412]',
  'bg-[#E8E2F4] text-[#3B0764]',
];

const SIGNAL_COLORS = [
  'border-l-[#EAB308]',
  'border-l-[#2755E0]',
  'border-l-[#FF5A26]',
  'border-l-[#059669]',
  'border-l-[#9333EA]',
  'border-l-[#09090B]',
];

const EVENT_CHIP_TONES: Record<string, string> = {
  'lagos-fintech-buildathon': 'bg-[#FFF5D6] text-[#854D0E] border-[#FDE68A]',
  'global-ai-agents-hackathon': 'bg-[#EFF4FF] text-[#1E40AF] border-[#BFDBFE]',
  'solana-radar-africa': 'bg-[#FDE2EC] text-[#9D174D] border-[#FBCFE8]',
};

function primaryOpenRole(team: CommunityBuilderPerson): string {
  return team.lookingFor.split(' / ')[0];
}

function getSquadMembers(team: CommunityBuilderPerson): MiniMember[] {
  return [
    { name: team.name, avatarUrl: team.avatarUrl },
    ...team.coBuilders.map((c) => ({ name: c.name, avatarUrl: c.avatarUrl })),
  ];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

const MiniAvatar: React.FC<{
  member: MiniMember;
  sizeClass?: string;
  ringClass?: string;
}> = ({ member, sizeClass = 'w-6 h-6 text-[9px]', ringClass = 'ring-2 ring-white' }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span
      title={member.name}
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden bg-[#E4E4E7] text-[#09090B] font-bold shrink-0 ${sizeClass} ${ringClass}`}
    >
      <span>{initials(member.name)}</span>
      {member.avatarUrl && !failed && (
        <img
          src={member.avatarUrl}
          alt={member.name}
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      )}
    </span>
  );
};

const SquadAvatarStack: React.FC<{
  team: CommunityBuilderPerson;
  ringClass?: string;
  darkOpenRing?: boolean;
  sizeClass?: string;
}> = ({ team, ringClass = 'ring-2 ring-white', sizeClass = 'w-6 h-6 text-[9px]' }) => {
  const members = getSquadMembers(team).slice(0, 3);
  return (
    <div className="inline-flex items-center -space-x-1.5 shrink-0">
      {members.map((m) => (
        <MiniAvatar
          key={`${team.id}-${m.name}`}
          member={m}
          sizeClass={sizeClass}
          ringClass={ringClass}
        />
      ))}
    </div>
  );
};

const SeatBlocks: React.FC<{
  filled: number;
  total: number;
  active?: boolean;
  dark?: boolean;
}> = ({ filled, total, active = false, dark = false }) => {
  return (
    <div
      className="inline-flex items-center gap-1 shrink-0"
      aria-label={`${filled} of ${total} seats filled`}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isFilled = idx < filled;
        return (
          <span
            key={idx}
            className={`h-2 w-3.5 rounded-[2px] border transition-colors ${
              isFilled
                ? dark
                  ? active
                    ? 'bg-[#FACC15] border-[#FACC15]'
                    : 'bg-white border-white'
                  : active
                    ? 'bg-[#09090B] border-[#09090B]'
                    : 'bg-[#09090B]/80 border-[#09090B]/80'
                : dark
                  ? 'border-dashed border-white/40 bg-transparent'
                  : 'border-dashed border-[#09090B]/35 bg-transparent'
            }`}
          />
        );
      })}
    </div>
  );
};

const LedgerSeatTile: React.FC<{
  styleId: LedgerSeatBadgeId;
  index: number;
  filled: number;
  total: number;
  active: boolean;
}> = ({ styleId, filled, total, active }) => {
  const openCount = Math.max(1, total - filled);
  const tileToneCls = active
    ? 'bg-[#F4F4F6] text-[#09090B] border-[#09090B]'
    : 'bg-[#FAFAFB] text-[#09090B] border-[#E4E4E7]';

  if (styleId === 'explicit-phrase') {
    return (
      <span
        className={`min-w-[58px] h-12 px-2 rounded-xl border flex flex-col items-center justify-center leading-none gap-1 shrink-0 transition-colors ${tileToneCls}`}
      >
        <span className="text-[12px] font-extrabold tabular-nums">{filled} in</span>
        <span className="text-[9px] font-bold uppercase tracking-wide opacity-80">
          +{openCount} open
        </span>
      </span>
    );
  }

  if (styleId === 'human-slots') {
    return (
      <span
        className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center gap-1 shrink-0 transition-colors ${tileToneCls}`}
      >
        <span className="flex flex-wrap items-center justify-center gap-1 max-w-[28px]">
          {Array.from({ length: total }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2.5 h-2.5 rounded-full ${
                idx < filled
                  ? 'bg-[#09090B]'
                  : 'border-[1.5px] border-dashed border-[#09090B]/60'
              }`}
            />
          ))}
        </span>
        <span className="text-[8px] font-extrabold uppercase tracking-wider leading-none opacity-80">
          +{openCount} left
        </span>
      </span>
    );
  }

  if (styleId === 'split-badge') {
    return (
      <span
        className={`w-12 h-12 rounded-xl border overflow-hidden grid grid-rows-[1fr_17px] shrink-0 transition-colors ${
          active ? 'border-[#09090B] shadow-[2px_2px_0px_#09090B]' : 'border-[#E4E4E7]'
        }`}
      >
        <span
          className={`flex items-center justify-center text-[12px] font-extrabold tabular-nums ${
            active ? 'bg-[#F4F4F6] text-[#09090B]' : 'bg-[#FAFAFB] text-[#09090B]'
          }`}
        >
          {filled}/{total}
        </span>
        <span className="bg-[#09090B] text-white flex items-center justify-center text-[8px] font-extrabold uppercase tracking-wider">
          Need {openCount}
        </span>
      </span>
    );
  }

  if (styleId === 'need-first') {
    return (
      <span
        className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center leading-none gap-0.5 shrink-0 transition-colors ${tileToneCls}`}
      >
        <span className="text-[15px] font-black tabular-nums">+{openCount}</span>
        <span className="text-[8px] font-extrabold uppercase tracking-wider opacity-75">
          in {filled}/{total}
        </span>
      </span>
    );
  }

  if (styleId === 'ring-gauge') {
    const r = 15;
    const circ = 2 * Math.PI * r;
    const progress = Math.min(1, filled / Math.max(1, total));
    return (
      <span
        className={`relative w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${tileToneCls}`}
      >
        <svg width="38" height="38" viewBox="0 0 38 38" className="-rotate-90" aria-hidden="true">
          <circle
            cx="19"
            cy="19"
            r={r}
            fill="none"
            stroke="rgba(9,9,11,0.22)"
            strokeWidth="3"
            strokeDasharray="2.5 2.5"
          />
          <circle
            cx="19"
            cy="19"
            r={r}
            fill="none"
            stroke="#09090B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${circ * progress} ${circ}`}
          />
        </svg>
        <span className="absolute text-[9.5px] font-extrabold tabular-nums">
          {filled}/{total}
        </span>
      </span>
    );
  }

  if (styleId === 'tally-tile') {
    return (
      <span
        className={`w-12 h-12 rounded-xl border px-1.5 flex flex-col items-center justify-center gap-1.5 shrink-0 transition-colors ${tileToneCls}`}
      >
        <span className="w-full flex items-center gap-0.5">
          {Array.from({ length: total }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 flex-1 rounded-[2px] ${
                idx < filled
                  ? 'bg-[#09090B]'
                  : 'border border-dashed border-[#09090B]/55 bg-white/40'
              }`}
            />
          ))}
        </span>
        <span className="text-[8.5px] font-extrabold uppercase tracking-tight leading-none">
          +{openCount} need
        </span>
      </span>
    );
  }

  if (styleId === 'double-cell') {
    return (
      <span
        className={`h-11 rounded-xl border overflow-hidden inline-flex items-stretch shrink-0 transition-colors ${
          active ? 'border-[#09090B]' : 'border-[#E4E4E7]'
        }`}
      >
        <span
          className={`px-2 flex items-center justify-center text-[11px] font-extrabold tabular-nums ${
            active ? 'bg-[#F4F4F6] text-[#09090B]' : 'bg-[#FAFAFB] text-[#09090B]'
          }`}
        >
          {filled} in
        </span>
        <span
          className={`bg-white px-2 border-l flex items-center justify-center text-[11px] font-extrabold text-[#09090B] tabular-nums ${
            active ? 'border-[#09090B]' : 'border-[#E4E4E7]'
          }`}
        >
          +{openCount}
        </span>
      </span>
    );
  }

  if (styleId === 'mono-ratio') {
    return (
      <span
        className={`w-14 h-14 rounded-xl border-2 flex flex-col items-center justify-center leading-none gap-1 shrink-0 transition-colors ${
          active
            ? 'bg-[#F4F4F6] text-[#09090B] border-[#09090B]'
            : 'bg-[#FAFAFB] text-[#09090B] border-[#09090B]/25'
        }`}
      >
        <span className="text-[14px] font-mono font-bold tabular-nums">
          {filled}/{total}
        </span>
        <span className="text-[8.5px] font-mono font-bold uppercase opacity-75">
          +{openCount} open
        </span>
      </span>
    );
  }

  if (styleId === 'pip-poster') {
    return (
      <span
        className={`relative w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${tileToneCls}`}
      >
        <span className="text-[13.5px] font-extrabold tabular-nums">
          {filled}/{total}
        </span>
        <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#09090B] text-white px-1.5 py-[1px] text-[8.5px] font-extrabold leading-tight shadow-xs">
          +{openCount}
        </span>
      </span>
    );
  }

  // Default 01 · Poster Stacked (2/4 + 2 OPEN)
  return (
    <span
      className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center leading-none gap-1 shrink-0 transition-colors ${tileToneCls}`}
    >
      <span className="text-[13px] font-extrabold tabular-nums">
        {filled}/{total}
      </span>
      <span className="text-[8px] font-extrabold uppercase tracking-wider opacity-80">
        {openCount} open
      </span>
    </span>
  );
};

/**
 * Left collaboration rail for the Matchmaker view (20 researched visual directions).
 * Anchors discovery around Team Spaces created for specific events + open seats to fill.
 */
export const MatchmakerLeftPane: React.FC<MatchmakerLeftPaneProps> = ({
  leftDirection,
  headerLabel,
  bannerPalette,
  seatBadgeStyle,
  teams,
  activeTeamId,
  onSelectTeam,
  onOpenPostTeam,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | 'design' | 'frontend' | 'systems'>('all');

  const visibleTeams = useMemo(() => {
    if (leftDirection !== 'role-filter-rail' || roleFilter === 'all') return teams;
    return teams.filter((t) => t.craftBucket === roleFilter);
  }, [leftDirection, roleFilter, teams]);

  const groupedByEvent = useMemo(() => {
    const groups = new Map<string, CommunityBuilderPerson[]>();
    for (const t of teams) {
      const existing = groups.get(t.opportunityTitle) ?? [];
      existing.push(t);
      groups.set(t.opportunityTitle, existing);
    }
    return Array.from(groups.entries());
  }, [teams]);

  const renderPostTrigger = (className = '') => (
    <button
      type="button"
      onClick={onOpenPostTeam}
      className={`inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${className}`}
    >
      <Plus className="w-3 h-3" aria-hidden="true" />
      <span>List team</span>
    </button>
  );

  // 01 · Chowdeck Ledger (Adjustable palette banner + bullseye dot + synced editorial ledger rules)
  if (leftDirection === 'chowdeck-ledger') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] flex flex-col">
        {/* Chowdeck-style Top Banner */}
        <div
          data-swarm-box="tray"
          data-swarm-shade="#27272A"
          data-swarm-beat={0.55}
          className={`${bannerPalette.bgClass} border-b border-black/[0.06] px-5 sm:px-6 py-5 sm:py-6 flex items-center gap-3 transition-colors duration-200`}
        >
          <span
            data-swarm-pop
            data-swarm-beat={0.68}
            className={`w-[18px] h-[18px] rounded-full ${bannerPalette.ringClass} flex items-center justify-center shrink-0`}
            aria-hidden="true"
          >
            <span className={`w-[7px] h-[7px] rounded-full ${bannerPalette.dotClass}`} />
          </span>
          <h4
            data-swarm-text
            data-swarm-beat={0.72}
            className={`text-2xl sm:text-[26px] xl:text-[28px] font-semibold tracking-[-0.03em] leading-[1.28] ${bannerPalette.textClass} truncate`}
          >
            {headerLabel}
          </h4>
        </div>

        {/* Crisp Divider Ledger Body */}
        <div className="px-5 sm:px-6 pb-4 pt-2 flex-1 flex flex-col justify-between">
          <div
            role="listbox"
            aria-label={`Select from ${headerLabel}`}
          >
            {teams.map((team, idx) => {
              const active = team.id === activeTeamId;
              const rowBeat = 0.78 + idx * 0.08;
              return (
                <button
                  key={team.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => onSelectTeam(team.id)}
                  className={`w-full text-left py-3 px-1 flex items-center gap-3 border-b transition-colors cursor-pointer group ${
                    active
                      ? 'border-[#FACC15]'
                      : 'border-[#E4E4E7] last:border-b-transparent hover:border-[#FACC15] hover:bg-[#FAFAFB]'
                  }`}
                >
                  <span data-swarm-pop data-swarm-beat={rowBeat} className="shrink-0">
                    <LedgerSeatTile
                      styleId={seatBadgeStyle}
                      index={idx}
                      filled={team.seatsFilled}
                      total={team.seatsTotal}
                      active={active}
                    />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <span
                      data-swarm-text
                      data-swarm-beat={rowBeat + 0.06}
                      className={`block text-[15px] font-bold tracking-tight truncate transition-colors ${
                        active
                          ? 'text-[#EAB308]'
                          : 'text-[#09090B] group-hover:text-[#EAB308]'
                      }`}
                    >
                      {team.teamName}
                    </span>
                    <p
                      data-swarm-quiet
                      data-swarm-beat={rowBeat + 0.14}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#52525B] truncate"
                    >
                      {team.opportunityTitle}
                    </p>
                  </div>
                  <span data-swarm-quiet data-swarm-beat={rowBeat + 0.16} className="shrink-0">
                    <SquadAvatarStack team={team} sizeClass="w-5 h-5 text-[8px]" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 02 · Tools Rail (Synced with Rally's Tools. selector pattern)
  if (leftDirection === 'tools-rail') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex items-baseline justify-between px-0.5">
          <h4 className="text-xl font-extrabold tracking-tight text-[#09090B]">{headerLabel}.</h4>
          {renderPostTrigger('text-[#71717A] hover:text-[#09090B]')}
        </div>

        <div
          role="listbox"
          aria-label="Select an open team space"
          className="space-y-2"
        >
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#09090B] text-white border border-[#09090B] shadow-xs'
                    : 'bg-white text-[#09090B] border border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-bold truncate">{team.teamName}</span>
                    <span
                      className={`text-[10px] font-bold tabular-nums shrink-0 ${
                        active ? 'text-[#FACC15]' : 'text-[#71717A]'
                      }`}
                    >
                      {team.seatsFilled}/{team.seatsTotal}
                    </span>
                  </div>
                  <p className={`text-[11px] truncate ${active ? 'text-white/75' : 'text-[#52525B]'}`}>
                    {team.opportunityTitle} · Need {primaryOpenRole(team)}
                  </p>
                </div>
                {active ? (
                  <Sparkles className="w-4 h-4 text-[#F9A8D4] shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 text-[#A1A1AA] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 03 · Event Grouped (Hackathon-first grouping of recruiting teams)
  if (leftDirection === 'event-grouped') {
    return (
      <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#09090B]">
            By Event ({groupedByEvent.length})
          </span>
          {renderPostTrigger('text-[#2755E0] hover:underline')}
        </div>

        <div
          role="listbox"
          aria-label="Open team spaces grouped by hackathon event"
          className="space-y-3"
        >
          {groupedByEvent.map(([eventTitle, eventTeams]) => (
            <div key={eventTitle} className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#71717A] truncate">
                  {eventTitle}
                </span>
                <span className="text-[10px] font-semibold text-[#71717A] shrink-0">
                  {eventTeams.length} spaces
                </span>
              </div>
              <div className="space-y-1">
                {eventTeams.map((team) => {
                  const active = team.id === activeTeamId;
                  return (
                    <button
                      key={team.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => onSelectTeam(team.id)}
                      className={`w-full text-left rounded-lg px-3 py-2 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#09090B] text-white border border-[#09090B]'
                          : 'bg-white text-[#09090B] border border-[#E4E4E7] hover:border-[#09090B]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold truncate">{team.teamName}</p>
                        <p
                          className={`text-[10.5px] truncate ${
                            active ? 'text-white/75' : 'text-[#52525B]'
                          }`}
                        >
                          Need {primaryOpenRole(team)} · {team.seatsFilled}/{team.seatsTotal} seats
                        </p>
                      </div>
                      <SquadAvatarStack
                        team={team}
                        sizeClass="w-5 h-5 text-[8px]"
                        ringClass={active ? 'ring-2 ring-[#09090B]' : 'ring-2 ring-white'}
                        darkOpenRing={active}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 04 · Roster Strips (Co-builder presence + empty seat led)
  if (leftDirection === 'roster-strips') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            {headerLabel} ({teams.length})
          </span>
          {renderPostTrigger('text-[#09090B] hover:text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Active squads seeking teammates" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3 py-2.5 flex items-center gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EFF4FF] border-[1.75px] border-[#2755E0] text-[#09090B]'
                    : 'bg-white border border-[#E4E4E7] hover:border-[#09090B] text-[#09090B]'
                }`}
              >
                <SquadAvatarStack
                  team={team}
                  sizeClass="w-7 h-7 text-[9px]"
                  ringClass={active ? 'ring-2 ring-[#EFF4FF]' : 'ring-2 ring-white'}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-extrabold truncate">
                      {team.teamName}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#2755E0] shrink-0">
                      + {primaryOpenRole(team)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#52525B] truncate">
                    {team.opportunityTitle} · {team.seatsTotal - team.seatsFilled} open seat
                    {team.seatsTotal - team.seatsFilled > 1 ? 's' : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 05 · Seat Meter (Architectural seat fill bar visualizer)
  if (leftDirection === 'seat-meter') {
    return (
      <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            Open Seat Capacity
          </span>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Team spaces by seat capacity" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl p-3 space-y-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-white border-[1.75px] border-[#09090B] shadow-[3px_3px_0px_#09090B]'
                    : 'bg-white border border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-extrabold text-[#09090B] truncate">
                    {team.teamName}
                  </span>
                  <SeatBlocks
                    filled={team.seatsFilled}
                    total={team.seatsTotal}
                    active={active}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#52525B] truncate">{team.opportunityTitle}</span>
                  <span className="font-bold text-[#09090B] shrink-0">
                    Need {primaryOpenRole(team)} ({team.seatsFilled}/{team.seatsTotal})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 06 · Obsidian Console (High-contrast matte dark team deck vs white sheet)
  if (leftDirection === 'obsidian-console') {
    return (
      <div className="lg:col-span-5 bg-[#09090B] text-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-white/60">
            OPEN SQUADS [{String(teams.length).padStart(2, '0')}]
          </span>
          {renderPostTrigger('text-[#FACC15] hover:text-white')}
        </div>

        <div role="listbox" aria-label="Dark console team space selector" className="space-y-1.5">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#09090B]'
                    : 'bg-white/[0.04] text-white border border-white/10 hover:border-white/35'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        active ? 'bg-[#2755E0]' : 'bg-[#FACC15]'
                      }`}
                    />
                    <span className="text-[13.5px] font-bold truncate">{team.teamName}</span>
                  </div>
                  <p
                    className={`text-[10.5px] font-mono truncate pl-3.5 ${
                      active ? 'text-[#52525B]' : 'text-white/60'
                    }`}
                  >
                    {team.opportunityTitle} · +{primaryOpenRole(team)}
                  </p>
                </div>
                <span
                  className={`text-[10.5px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                    active ? 'bg-[#09090B] text-white' : 'bg-white/10 text-white'
                  }`}
                >
                  {team.seatsFilled}/{team.seatsTotal}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 07 · Role Filter Rail (Interactive filter by role slot needed)
  if (leftDirection === 'role-filter-rail') {
    const filterTabs: Array<{ id: 'all' | 'design' | 'frontend' | 'systems'; label: string }> = [
      { id: 'all', label: 'All seats' },
      { id: 'design', label: 'Design' },
      { id: 'frontend', label: 'Frontend' },
      { id: 'systems', label: 'Systems/AI' },
    ];
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap gap-1" role="tablist" aria-label="Filter by open role">
            {filterTabs.map((tab) => {
              const selected = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#09090B] text-white'
                      : 'bg-[#F4F4F6] text-[#52525B] hover:text-[#09090B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Filtered open teams" className="space-y-1.5">
          {visibleTeams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2755E0] text-white'
                    : 'bg-[#FAFAFB] text-[#09090B] border border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold truncate">{team.teamName}</p>
                  <p
                    className={`text-[11px] truncate ${
                      active ? 'text-white/80' : 'text-[#52525B]'
                    }`}
                  >
                    {team.opportunityTitle} · {team.seatsFilled}/{team.seatsTotal} seats
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                    active ? 'bg-white text-[#2755E0]' : 'bg-white border border-[#E4E4E7] text-[#09090B]'
                  }`}
                >
                  + {primaryOpenRole(team)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 08 · Cobalt Header (Totem Cobalt band synced with Squads header)
  if (leftDirection === 'cobalt-directory') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] flex flex-col">
        <div className="bg-[#2755E0] text-white px-5 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
              Open Collaboration
            </p>
            <p className="text-sm font-extrabold tracking-tight">
              {teams.length} Teams Filling Seats
            </p>
          </div>
          {renderPostTrigger('rounded-full bg-white text-[#09090B] px-2.5 py-1 hover:bg-[#FACC15]')}
        </div>

        <div role="listbox" aria-label="Cobalt team space directory" className="divide-y divide-[#E4E4E7] flex-1">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left px-5 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active ? 'bg-[#EFF4FF]' : 'bg-white hover:bg-[#FAFAFB]'
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-[13.5px] font-extrabold truncate ${active ? 'text-[#2755E0]' : 'text-[#09090B]'}`}>
                    {team.teamName}
                  </p>
                  <p className="text-[11px] text-[#52525B] truncate">
                    {team.opportunityTitle} · Need {primaryOpenRole(team)}
                  </p>
                </div>
                <span className="text-[11px] font-bold tabular-nums text-[#09090B] shrink-0">
                  {team.seatsFilled}/{team.seatsTotal}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 09 · Braun Hardware (Dieter Rams / Teenage Engineering matte aluminum rail)
  if (leftDirection === 'braun-hardware') {
    return (
      <div className="lg:col-span-5 bg-[#F4F4F2] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#09090B]/20 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF5A26]" />
            <span className="text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-[#09090B]">
              SQUAD BAY // 0{teams.length}
            </span>
          </div>
          {renderPostTrigger('font-mono text-[#09090B] hover:text-[#FF5A26]')}
        </div>

        <div role="listbox" aria-label="Braun hardware squad bay" className="space-y-1.5">
          {teams.map((team, idx) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-md px-3 py-2.5 flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                  active
                    ? 'bg-white border-[#09090B] shadow-[inset_3px_0_0_#FF5A26]'
                    : 'bg-[#EBEBE8] border-black/10 hover:border-[#09090B]/50 text-[#09090B]'
                }`}
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      active ? 'bg-[#FF5A26]' : 'bg-[#A1A1AA]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#09090B] truncate">
                      {team.teamName}
                    </p>
                    <p className="text-[10px] font-mono text-[#52525B] truncate">
                      CH.{String(idx + 1).padStart(2, '0')} · {team.opportunityTitle}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold uppercase text-[#09090B] shrink-0">
                  +{primaryOpenRole(team)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 10 · Swiss Index (Numbered grotesk ledger with inverted selection)
  if (leftDirection === 'swiss-index') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] flex flex-col">
        <div className="grid grid-cols-[36px_1fr_auto] items-center px-4 py-2.5 border-b border-[#09090B] bg-[#FAFAFB] text-[10px] font-mono font-bold uppercase tracking-widest text-[#71717A]">
          <span>No.</span>
          <span>Team / Event</span>
          <span>Seat</span>
        </div>

        <div role="listbox" aria-label="Swiss index of recruiting teams" className="divide-y divide-[#09090B]">
          {teams.map((team, idx) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left grid grid-cols-[36px_1fr_auto] items-center px-4 py-3 gap-2 transition-colors cursor-pointer ${
                  active ? 'bg-[#09090B] text-white' : 'bg-white text-[#09090B] hover:bg-[#FAFAFB]'
                }`}
              >
                <span className={`font-mono text-xs font-bold ${active ? 'text-[#FACC15]' : 'text-[#71717A]'}`}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold tracking-tight truncate">
                    {team.teamName}
                  </p>
                  <p className={`text-[10.5px] truncate ${active ? 'text-white/75' : 'text-[#52525B]'}`}>
                    {team.opportunityTitle} · {team.seatsFilled}/{team.seatsTotal} filled
                  </p>
                </div>
                <span className={`text-[10.5px] font-bold uppercase tracking-wider shrink-0 ${active ? 'text-[#FACC15]' : 'text-[#2755E0]'}`}>
                  +{primaryOpenRole(team).split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 11 · Seat-First Scan (Leads with the exact role needed to join the team)
  if (leftDirection === 'open-role-hero') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            Open Roles to Fill
          </span>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Teams led by needed collaborator role" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#09090B] text-white border border-[#09090B]'
                    : 'bg-[#FAFAFB] text-[#09090B] border border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-[13.5px] font-extrabold truncate ${active ? 'text-[#FACC15]' : 'text-[#2755E0]'}`}>
                    + {primaryOpenRole(team)}
                  </p>
                  <p className={`text-[12px] font-semibold truncate ${active ? 'text-white' : 'text-[#09090B]'}`}>
                    {team.teamName}{' '}
                    <span className={`font-normal ${active ? 'text-white/70' : 'text-[#52525B]'}`}>
                      · {team.opportunityTitle}
                    </span>
                  </p>
                </div>
                <span className={`text-[11px] font-bold tabular-nums shrink-0 ${active ? 'text-white/80' : 'text-[#52525B]'}`}>
                  {team.seatsFilled}/{team.seatsTotal}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 12 · Warm Zine Paper (Archival cream paper & vermilion stamps)
  if (leftDirection === 'warm-paper') {
    return (
      <div className="lg:col-span-5 bg-[#FBF7EE] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b-[1.5px] border-[#09090B] pb-2">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#09090B]">
            Team Dispatch
          </span>
          {renderPostTrigger('text-[#EC563B] hover:underline')}
        </div>

        <div role="listbox" aria-label="Warm paper team dispatch" className="divide-y divide-[#09090B]/20">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left py-3 px-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active ? 'bg-[#09090B] text-[#FBF7EE]' : 'text-[#09090B] hover:bg-[#F3ECD9]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold tracking-tight truncate">
                    {team.teamName}
                  </p>
                  <p className={`text-[11px] truncate ${active ? 'text-[#FBF7EE]/75' : 'text-[#52525B]'}`}>
                    {team.opportunityTitle}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shrink-0 border ${
                    active
                      ? 'bg-[#EC563B] border-[#EC563B] text-white'
                      : 'bg-white border-[#09090B] text-[#09090B]'
                  }`}
                >
                  {primaryOpenRole(team).split(' ')[0]} · {team.seatsFilled}/{team.seatsTotal}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 13 · Blueprint Spec (Engineering drafting grid & telemetry)
  if (leftDirection === 'blueprint-grid') {
    return (
      <div
        className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3"
        style={{
          backgroundColor: '#FAFCFF',
          backgroundImage:
            'linear-gradient(to right, rgba(39,85,224,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(39,85,224,0.07) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        <div className="flex items-center justify-between px-1">
          <span className="text-[10.5px] font-mono font-bold uppercase tracking-[0.1em] text-[#2755E0]">
            SPEC // TEAM SPACES ({teams.length})
          </span>
          {renderPostTrigger('font-mono text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Blueprint grid team spaces" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left px-3 py-2.5 border transition-all cursor-pointer ${
                  active
                    ? 'bg-white border-[#2755E0] shadow-[inset_0_0_0_1px_#2755E0]'
                    : 'bg-white/90 border-[#2755E0]/25 hover:border-[#2755E0]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-extrabold text-[#09090B] truncate">
                    {team.teamName}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#2755E0] shrink-0">
                    +{primaryOpenRole(team)}
                  </span>
                </div>
                <p className="text-[10px] font-mono text-[#52525B] truncate mt-0.5">
                  {team.opportunityTitle} // {team.stack.slice(0, 2).join('+')} // {team.seatsFilled}/{team.seatsTotal}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 14 · Mission Hook (Team Space + Event + crisp 1-line what we're building)
  if (leftDirection === 'mission-snippets') {
    return (
      <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            What Teams Are Building
          </span>
          {renderPostTrigger('text-[#09090B] hover:text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Teams by build mission" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 transition-all cursor-pointer space-y-1 ${
                  active
                    ? 'bg-[#09090B] text-white border border-[#09090B]'
                    : 'bg-white text-[#09090B] border border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-extrabold truncate">{team.teamName}</span>
                  <span
                    className={`text-[10px] font-bold shrink-0 ${
                      active ? 'text-[#FACC15]' : 'text-[#2755E0]'
                    }`}
                  >
                    + {primaryOpenRole(team)}
                  </span>
                </div>
                <p
                  className={`text-[11px] line-clamp-1 ${
                    active ? 'text-white/75' : 'text-[#52525B]'
                  }`}
                >
                  {team.quote}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 15 · Stack Led (Tech stack + seats foregrounded for quick builder fit)
  if (leftDirection === 'stack-led') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            Teams by Stack ({teams.length})
          </span>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Teams by stack tags" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#FAFAFB] border-[1.75px] border-[#09090B]'
                    : 'bg-white border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-[#09090B] truncate">
                    {team.teamName}
                  </span>
                  <span className="text-[10.5px] font-bold text-[#52525B] truncate">
                    {team.opportunityTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 flex-wrap">
                    {team.stack.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#09090B]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10.5px] font-bold text-[#2755E0] shrink-0">
                    +{primaryOpenRole(team)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 16 · Sprint Stubs (Perforated ticket pass cards with seat block + event)
  if (leftDirection === 'ticket-stubs') {
    return (
      <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            Sprint Passes ({teams.length})
          </span>
          {renderPostTrigger('text-[#09090B]')}
        </div>

        <div role="listbox" aria-label="Hackathon team pass stubs" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl border overflow-hidden grid grid-cols-[64px_1fr] transition-all cursor-pointer ${
                  active
                    ? 'border-[#09090B] bg-white shadow-xs'
                    : 'border-[#E4E4E7] bg-white hover:border-[#09090B]'
                }`}
              >
                <div
                  className={`flex flex-col items-center justify-center border-r border-dashed py-2 ${
                    active
                      ? 'bg-[#09090B] text-white border-white/25'
                      : 'bg-[#F4F4F6] text-[#09090B] border-[#D4D4D8]'
                  }`}
                >
                  <span className="text-sm font-extrabold tabular-nums">
                    {team.seatsFilled}/{team.seatsTotal}
                  </span>
                  <span className="text-[9px] font-bold uppercase opacity-70">Seats</span>
                </div>
                <div className="px-3 py-2 min-w-0 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold text-[#09090B] truncate">
                      {team.teamName}
                    </p>
                    <p className="text-[10.5px] text-[#52525B] truncate">
                      {team.opportunityTitle}
                    </p>
                  </div>
                  <span className="text-[10.5px] font-bold text-[#2755E0] shrink-0">
                    + {primaryOpenRole(team).split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 17 · Signal Bar (Bold left color edge anchors on flush white rows)
  if (leftDirection === 'signal-bar') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] flex flex-col">
        <div className="px-5 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#09090B]">
            {headerLabel}
          </span>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Signal bar team list" className="divide-y divide-[#E4E4E7]">
          {teams.map((team, idx) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left pl-4 pr-5 py-3 border-l-4 ${
                  SIGNAL_COLORS[idx % SIGNAL_COLORS.length]
                } flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active ? 'bg-[#FAFAFB]' : 'bg-white hover:bg-[#FAFAFB]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold text-[#09090B] truncate">
                    {team.teamName}
                  </p>
                  <p className="text-[11px] text-[#52525B] truncate">
                    {team.opportunityTitle} · Need {primaryOpenRole(team)}
                  </p>
                </div>
                <SquadAvatarStack team={team} sizeClass="w-5 h-5 text-[8px]" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 18 · Event Badges (Hackathon color chip + squad cluster)
  if (leftDirection === 'sticky-event-chips') {
    return (
      <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#71717A]">
            Event Collaborations ({teams.length})
          </span>
          {renderPostTrigger('text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Event badge collaboration cards" className="space-y-2">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            const chipTone =
              EVENT_CHIP_TONES[team.opportunitySlug] ??
              'bg-[#F4F4F6] text-[#09090B] border-[#E4E4E7]';
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl p-3 border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-white border-[1.75px] border-[#09090B]'
                    : 'bg-white border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold truncate ${chipTone}`}>
                    {team.opportunityTitle}
                  </span>
                  <span className="text-[10.5px] font-bold text-[#09090B] shrink-0">
                    {team.seatsFilled}/{team.seatsTotal} seats
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-extrabold text-[#09090B] truncate">
                    {team.teamName} ·{' '}
                    <span className="font-semibold text-[#2755E0]">+{primaryOpenRole(team)}</span>
                  </span>
                  <SquadAvatarStack team={team} sizeClass="w-5 h-5 text-[8px]" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 19 · Minimal Quiet (Radical restraint: typography + airy lines)
  if (leftDirection === 'minimal-hairline') {
    return (
      <div className="lg:col-span-5 bg-white border-b lg:border-b-0 lg:border-r border-black/[0.06] p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#71717A]">{headerLabel}</span>
          {renderPostTrigger('text-[#71717A] hover:text-[#09090B]')}
        </div>

        <div role="listbox" aria-label="Minimal team selector" className="divide-y divide-[#F4F4F5]">
          {teams.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className="w-full text-left py-3 flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="min-w-0">
                  <p
                    className={`text-sm font-bold truncate transition-colors ${
                      active ? 'text-[#2755E0]' : 'text-[#09090B] group-hover:text-[#2755E0]'
                    }`}
                  >
                    {team.teamName}
                  </p>
                  <p className="text-[11px] text-[#71717A] truncate">
                    {team.opportunityTitle} · {team.seatsFilled}/{team.seatsTotal}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-semibold shrink-0 ${
                    active ? 'text-[#09090B]' : 'text-[#A1A1AA] group-hover:text-[#09090B]'
                  }`}
                >
                  {active ? `+ ${primaryOpenRole(team)} ->` : `+ ${primaryOpenRole(team).split(' ')[0]}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 20 · Poster Blocks (Rally Bento Sticker Colors + + List team footer)
  return (
    <div className="lg:col-span-5 bg-[#FAFAFB] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#09090B]">
            {headerLabel} ({teams.length})
          </span>
          {renderPostTrigger('text-[#09090B] hover:text-[#2755E0]')}
        </div>

        <div role="listbox" aria-label="Poster colored team spaces" className="space-y-2">
          {teams.map((team, idx) => {
            const active = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left rounded-xl p-2.5 flex items-center gap-3 border transition-all cursor-pointer ${
                  active
                    ? 'bg-white border-[1.75px] border-[#09090B] shadow-[3px_3px_0px_#09090B]'
                    : 'bg-white border-[#E4E4E7] hover:border-[#09090B]'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-lg border border-[#09090B]/20 flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                    POSTER_COLORS[idx % POSTER_COLORS.length]
                  }`}
                >
                  {team.seatsFilled}/{team.seatsTotal}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-extrabold text-[#09090B] truncate">
                    {team.teamName}
                  </p>
                  <p className="text-[11px] text-[#52525B] truncate">
                    {team.opportunityTitle} · +{primaryOpenRole(team)}
                  </p>
                </div>
                <SquadAvatarStack team={team} sizeClass="w-5 h-5 text-[8px]" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
