import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { MOCK_OPEN_TEAMS, MOCK_WINNERS, type OpenTeamListing } from '../../data/mockWinners';
import { useAllOpportunities } from '../../store/useWorkspaceStore';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { Avatar } from '../ui/Avatar';
import { Github } from '../ui/BrandIcons';

type CommunityTab = 'teams' | 'winners';

export const DiscoverCommunitySection: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const [activeTab, setActiveTab] = useState<CommunityTab>('teams');
  const [requestedTeamIds, setRequestedTeamIds] = useState<Record<string, boolean>>({});

  const handleToggleJoinRequest = (team: OpenTeamListing) => {
    const alreadyRequested = Boolean(requestedTeamIds[team.id]);
    setRequestedTeamIds((prev) => ({
      ...prev,
      [team.id]: !alreadyRequested,
    }));

    if (alreadyRequested) {
      toast.info(`Withdrew request to join ${team.projectName}`);
    } else {
      toast.success(`Request sent to ${team.projectName}`, {
        description: `Looking for ${team.lookingFor.join(', ')} · ${team.opportunityTitle}`,
      });
    }
  };

  return (
    <section
      data-discover-community
      aria-labelledby="discover-community-heading"
      className="space-y-5 min-w-0"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-xl bg-[#FDF2F7] text-[#7D0D42] border border-[#FBA1B9]/50 flex items-center justify-center flex-shrink-0 mt-0.5"
          >
            {activeTab === 'teams' ? (
              <Users className="w-4 h-4 stroke-[2]" />
            ) : (
              <Trophy className="w-4 h-4 stroke-[2]" />
            )}
          </div>
          <div className="min-w-0">
            <h2
              id="discover-community-heading"
              className="text-lg font-semibold tracking-tight text-[#18181B] flex items-center gap-2 flex-wrap"
            >
              <span>Community Pulse</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F4F6] text-[#52525B]">
                Live builders
              </span>
            </h2>
            <p className="text-[13px] text-[#52525B] mt-0.5 max-w-[65ch]">
              {activeTab === 'teams'
                ? 'Active teams recruiting collaborators for upcoming deadlines.'
                : 'Recent projects shipped on Rally, prize wins, and judge teardowns.'}
            </p>
          </div>
        </div>

        {/* Tab switcher + Leaderboard link */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div
            role="tablist"
            aria-label="Community views"
            className="inline-flex items-center p-1 rounded-xl bg-[#F4F4F6] border border-[#E4E4E7]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'teams'}
              onClick={() => setActiveTab('teams')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'teams'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Teams</span>
              <span className="font-mono text-[10.5px] opacity-70">
                {MOCK_OPEN_TEAMS.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'winners'}
              onClick={() => setActiveTab('winners')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'winners'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Shipped &amp; Won</span>
              <span className="font-mono text-[10.5px] opacity-70">
                {MOCK_WINNERS.length}
              </span>
            </button>
          </div>

          <Link
            to="/winners"
            className="btn-tactile-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium min-h-[34px] group/win"
          >
            <span>All winners</span>
            <ArrowRight
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#52525B] transition-transform duration-150 group-hover/win:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'teams' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_OPEN_TEAMS.map((team) => {
            const matchedOpp = allOpportunities.find((o) => o.id === team.opportunityId);
            const deadline = matchedOpp
              ? getRelativeDeadline(matchedOpp.applicationDeadline)
              : null;
            const isRequested = Boolean(requestedTeamIds[team.id]);

            return (
              <article
                key={team.id}
                className="rounded-2xl bg-white border border-[#18181B]/45 p-5 flex flex-col justify-between gap-4 hover:border-[#09090B] transition-colors"
              >
                <div className="space-y-3">
                  {/* Top row: target event + seats */}
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/opportunities/${team.opportunitySlug}`}
                      className="text-[11px] font-semibold text-[#7D0D42] bg-[#FDF2F7] hover:bg-[#FCE7F3] px-2.5 py-0.5 rounded-md truncate transition-colors"
                    >
                      {team.opportunityTitle}
                    </Link>
                    <span className="text-[11px] font-mono font-semibold text-[#52525B] shrink-0 tabular-nums">
                      {team.seatsFilled}/{team.seatsTotal} seats
                    </span>
                  </div>

                  {/* Project title & pitch */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#18181B] tracking-tight truncate">
                        {team.projectName}
                      </h3>
                      {deadline && deadline.urgency !== 'past' && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#52525B] shrink-0">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {deadline.label.replace('Closes in ', '')} left
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#52525B] leading-relaxed line-clamp-2">
                      {team.pitch}
                    </p>
                  </div>

                  {/* Looking for roles */}
                  <div className="space-y-1.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A] block">
                      Looking for
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {team.lookingFor.map((role) => (
                        <span
                          key={role}
                          className="inline-flex items-center rounded-md bg-[#FFF3ED] text-[#9A3412] border border-[#F58853]/35 px-2 py-0.5 text-[11px] font-semibold"
                        >
                          + {role}
                        </span>
                      ))}
                      {team.stackTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center rounded-md bg-[#F4F4F6] text-[#52525B] px-2 py-0.5 text-[11px] font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer: members + action */}
                <div className="pt-3 border-t border-[#F4F4F6] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      {team.members.map((member) => (
                        <div
                          key={member.name}
                          title={`${member.name} · ${member.role}`}
                          className="rounded-full ring-2 ring-white"
                        >
                          <Avatar
                            src={member.avatarUrl}
                            name={member.name}
                            sizeClass="w-7 h-7 rounded-full text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] text-[#52525B] truncate">
                      {team.members[0]?.name.split(' ')[0]}
                      {team.members.length > 1 ? ` +${team.members.length - 1}` : ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleJoinRequest(team)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer shrink-0 ${
                      isRequested
                        ? 'bg-[#ECFDF5] text-[#065F46] border border-[#92D0A9]'
                        : 'bg-[#09090B] text-white hover:bg-[#27272A]'
                    }`}
                  >
                    {isRequested ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
                        <span>Requested</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ask to Join</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_WINNERS.map((winner) => (
            <article
              key={winner.id}
              className="rounded-2xl bg-white border border-[#18181B]/45 p-5 flex flex-col justify-between gap-4 hover:border-[#09090B] transition-colors"
            >
              <div className="space-y-3">
                {/* Prize & year */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-[#065F46] bg-[#ECFDF5] px-2.5 py-0.5 rounded-md truncate">
                    {winner.featuredProject.prizeWon}
                  </span>
                  <span className="text-[11px] font-mono text-[#71717A] shrink-0">
                    {winner.featuredProject.year}
                  </span>
                </div>

                {/* Project name & problem */}
                <div className="space-y-1">
                  <h3 className="text-[15px] font-bold text-[#18181B] tracking-tight truncate">
                    {winner.featuredProject.name}
                  </h3>
                  <p className="text-[11.5px] font-medium text-[#71717A] truncate">
                    {winner.featuredProject.hackathonName}
                  </p>
                  <p className="text-[12.5px] text-[#52525B] leading-relaxed line-clamp-2 pt-0.5">
                    {winner.featuredProject.problemSolved}
                  </p>
                </div>

                {/* Why they won snippet */}
                <div className="rounded-xl bg-[#F4F4F6] p-3 space-y-1">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#18181B]">
                    <Sparkles className="w-3 h-3 text-[#7D0D42]" aria-hidden="true" />
                    Judge note
                  </span>
                  <p className="text-[11.5px] text-[#52525B] leading-snug line-clamp-2">
                    “{winner.featuredProject.whyTheyWon}”
                  </p>
                </div>
              </div>

              {/* Builder footer & links */}
              <div className="pt-3 border-t border-[#F4F4F6] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar
                    src={winner.avatarUrl}
                    name={winner.name}
                    sizeClass="w-8 h-8 rounded-lg text-xs"
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#18181B] truncate">
                      {winner.name}
                    </p>
                    <p className="text-[10.5px] text-[#71717A] truncate">
                      {winner.verifiedWinsCount} verified wins
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {winner.featuredProject.repoUrl && (
                    <a
                      href={winner.featuredProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${winner.featuredProject.name} repository`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] hover:border-[#09090B] px-2 py-1 text-[11px] font-mono font-medium text-[#18181B] transition-colors"
                    >
                      <Github className="w-3 h-3" aria-hidden="true" />
                      <span>Repo</span>
                    </a>
                  )}
                  {winner.featuredProject.demoUrl && (
                    <a
                      href={winner.featuredProject.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${winner.featuredProject.name} demo`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] hover:border-[#09090B] px-2 py-1 text-[11px] font-mono font-medium text-[#18181B] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      <span>Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
