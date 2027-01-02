import { ALL_INTEREST_TAGS, Opportunity, OpportunityFormat, OpportunityType } from '../types';

export type RecommendationFormatFilter = 'any' | OpportunityFormat;
export type RecommendationPriority = 'best_match' | 'closing_soon' | 'top_rewards';
export type RewardMixFilter = 'cash' | 'grant' | 'compute' | 'equity';
export type ReadinessFilter =
  | 'idea_concept'
  | 'working_prototype'
  | 'pitch_ready'
  | 'revenue_traction';
export type RolePreference = 'engineer' | 'designer' | 'researcher' | 'founder';
export type TeamSetupPreference = 'solo' | 'need_squad' | 'full_team';
export type RegionPreference =
  | 'west_africa'
  | 'east_africa'
  | 'southern_africa'
  | 'europe'
  | 'north_america'
  | 'asia';

export interface RecommendationPreferences {
  interests: string[];
  format: RecommendationFormatFilter;
  formats?: OpportunityFormat[];
  priority: RecommendationPriority;
  types: OpportunityType[];
  rewards?: RewardMixFilter[];
  readiness?: ReadinessFilter[];
  roles?: RolePreference[];
  teamSetups?: TeamSetupPreference[];
  regions?: RegionPreference[];
}

export interface ScoredOpportunity {
  opportunity: Opportunity;
  score: number;
  matchedTags: string[];
  matchesFormat: boolean;
  matchesType: boolean;
  prizeValue: number;
  deadlineMs: number;
  reasons: string[];
}

export function parsePrizeValue(prizePool: string | undefined): number {
  if (!prizePool) return 0;
  const cleaned = prizePool.replace(/,/g, '');
  const matches = cleaned.match(/(\d+(?:\.\d+)?)\s*([kKmM]?)/g);
  if (!matches) return 0;

  let total = 0;
  for (const token of matches) {
    const m = token.match(/(\d+(?:\.\d+)?)\s*([kKmM]?)/);
    if (!m) continue;
    const base = parseFloat(m[1]);
    if (!Number.isFinite(base)) continue;
    const mult = m[2].toLowerCase() === 'm' ? 1_000_000 : m[2].toLowerCase() === 'k' ? 1_000 : 1;
    total = Math.max(total, base * mult);
  }
  return total;
}

export function matchesRewardFilter(opp: Opportunity, reward: RewardMixFilter): boolean {
  const prize = (opp.prizePool ?? '').toLowerCase();
  switch (reward) {
    case 'cash':
      return prize.includes('usd') || prize.includes('usdc') || prize.includes('prize');
    case 'grant':
      return opp.type === 'grant' || prize.includes('grant') || prize.includes('fellowship');
    case 'compute':
      return prize.includes('compute') || prize.includes('gpu') || prize.includes('credit');
    case 'equity':
      return (
        opp.type === 'venture_hub' ||
        prize.includes('investment') ||
        prize.includes('equity') ||
        prize.includes('syndicate') ||
        prize.includes('pilot')
      );
  }
}

export function matchesReadinessFilter(opp: Opportunity, filter: ReadinessFilter): boolean {
  const reqTypes = opp.requirements?.map((r) => r.type) ?? [];
  const prize = (opp.prizePool ?? '').toLowerCase();
  const summary = (opp.summary ?? '').toLowerCase();

  switch (filter) {
    case 'idea_concept':
      return opp.type === 'hackathon' || opp.type === 'grant';
    case 'working_prototype':
      return (
        opp.type === 'hackathon' ||
        reqTypes.includes('repo_link') ||
        reqTypes.includes('demo_video') ||
        reqTypes.includes('live_url')
      );
    case 'pitch_ready':
      return (
        reqTypes.includes('pitch_deck') ||
        opp.type === 'venture_hub' ||
        prize.includes('syndicate') ||
        summary.includes('pitch')
      );
    case 'revenue_traction':
      return (
        opp.type === 'venture_hub' ||
        prize.includes('equity') ||
        prize.includes('investment') ||
        prize.includes('syndicate') ||
        prize.includes('pilot') ||
        summary.includes('scale')
      );
  }
}

function matchesRolePreference(opp: Opportunity, role: RolePreference): boolean {
  const reqTypes = opp.requirements?.map((r) => r.type) ?? [];
  const summary = `${opp.title} ${opp.summary}`.toLowerCase();

  switch (role) {
    case 'engineer':
      return (
        opp.type === 'hackathon' ||
        reqTypes.includes('repo_link') ||
        opp.tags.includes('Developer Tools')
      );
    case 'designer':
      return (
        summary.includes('design') ||
        summary.includes('experience') ||
        summary.includes('creator') ||
        summary.includes('product') ||
        opp.type === 'hackathon'
      );
    case 'researcher':
      return (
        opp.type === 'grant' ||
        summary.includes('research') ||
        summary.includes('safety') ||
        summary.includes('diagnostic') ||
        summary.includes('benchmark')
      );
    case 'founder':
      return (
        opp.type === 'venture_hub' ||
        reqTypes.includes('pitch_deck') ||
        summary.includes('founder') ||
        summary.includes('startup') ||
        summary.includes('venture')
      );
  }
}

function matchesTeamSetupPreference(opp: Opportunity, setup: TeamSetupPreference): boolean {
  const reqTypes = opp.requirements?.map((r) => r.type) ?? [];
  const summary = (opp.summary ?? '').toLowerCase();

  switch (setup) {
    case 'solo':
      return (
        opp.type === 'grant' ||
        summary.includes('developer') ||
        summary.includes('maintainer')
      );
    case 'need_squad':
      return opp.type === 'hackathon' || opp.type === 'event';
    case 'full_team':
      return (
        opp.type === 'venture_hub' ||
        reqTypes.includes('pitch_deck') ||
        summary.includes('startup')
      );
  }
}

function matchesRegionPreference(opp: Opportunity, region: RegionPreference): boolean {
  const loc = (opp.location ?? '').toLowerCase();
  const isRemoteAccessible = opp.format === 'Online' || opp.format === 'Hybrid' || loc.includes('global');

  switch (region) {
    case 'west_africa':
      return (
        loc.includes('lagos') ||
        loc.includes('nigeria') ||
        loc.includes('accra') ||
        loc.includes('ghana') ||
        isRemoteAccessible
      );
    case 'east_africa':
      return loc.includes('nairobi') || loc.includes('kenya') || isRemoteAccessible;
    case 'southern_africa':
      return (
        loc.includes('johannesburg') ||
        loc.includes('south africa') ||
        loc.includes('cape town') ||
        isRemoteAccessible
      );
    case 'europe':
      return loc.includes('europe') || loc.includes('london') || loc.includes('berlin') || isRemoteAccessible;
    case 'north_america':
      return loc.includes('north america') || loc.includes('usa') || loc.includes('new york') || isRemoteAccessible;
    case 'asia':
      return (
        loc.includes('asia') ||
        loc.includes('apac') ||
        loc.includes('singapore') ||
        loc.includes('india') ||
        loc.includes('bengaluru') ||
        loc.includes('tokyo') ||
        loc.includes('seoul') ||
        loc.includes('dubai') ||
        isRemoteAccessible
      );
  }
}

function resolveActiveFormats(prefs?: RecommendationPreferences): OpportunityFormat[] {
  if (Array.isArray(prefs?.formats)) return prefs.formats;
  const single = prefs?.format ?? 'any';
  return single !== 'any' ? [single] : [];
}

export function scoreOpportunity(
  opp: Opportunity,
  prefs: RecommendationPreferences
): ScoredOpportunity {
  const interests = Array.isArray(prefs?.interests) ? prefs.interests : [];
  const activeFormats = resolveActiveFormats(prefs);
  const types = Array.isArray(prefs?.types) ? prefs.types : [];
  const rewards = Array.isArray(prefs?.rewards) ? prefs.rewards : [];
  const readiness = Array.isArray(prefs?.readiness) ? prefs.readiness : [];
  const roles = Array.isArray(prefs?.roles) ? prefs.roles : [];
  const teamSetups = Array.isArray(prefs?.teamSetups) ? prefs.teamSetups : [];
  const regions = Array.isArray(prefs?.regions) ? prefs.regions : [];

  const matchedTags =
    interests.length > 0
      ? opp.tags.filter((tag) => interests.includes(tag))
      : [];

  const matchesFormat = activeFormats.length === 0 || activeFormats.includes(opp.format);
  const matchesType = types.length === 0 || types.includes(opp.type);
  const matchesRewards = rewards.length === 0 || rewards.some((r) => matchesRewardFilter(opp, r));
  const matchesReadiness =
    readiness.length === 0 || readiness.some((r) => matchesReadinessFilter(opp, r));
  const matchesRoles = roles.length === 0 || roles.some((r) => matchesRolePreference(opp, r));
  const matchesTeams =
    teamSetups.length === 0 || teamSetups.some((t) => matchesTeamSetupPreference(opp, t));
  const matchesRegions =
    regions.length === 0 || regions.some((reg) => matchesRegionPreference(opp, reg));

  let score = 0;
  if (interests.length > 0) score += matchedTags.length * 4;
  if (activeFormats.length > 0 && matchesFormat) score += 3;
  if (types.length > 0 && matchesType) score += 3;
  if (rewards.length > 0 && matchesRewards) score += 3;
  if (readiness.length > 0 && matchesReadiness) score += 3;
  if (roles.length > 0 && matchesRoles) score += 3;
  if (teamSetups.length > 0 && matchesTeams) score += 2;
  if (regions.length > 0 && matchesRegions) score += 3;

  const reasons: string[] = [];
  if (matchedTags.length > 0) {
    reasons.push(...matchedTags.slice(0, 2));
  }
  if (activeFormats.length > 0 && matchesFormat) {
    reasons.push(opp.format);
  }

  return {
    opportunity: opp,
    score,
    matchedTags,
    matchesFormat,
    matchesType,
    prizeValue: parsePrizeValue(opp.prizePool),
    deadlineMs: new Date(opp.applicationDeadline).getTime(),
    reasons,
  };
}

export function hasActiveRecommendationPrefs(prefs: RecommendationPreferences): boolean {
  const interests = Array.isArray(prefs?.interests) ? prefs.interests : [];
  const activeFormats = resolveActiveFormats(prefs);
  const priority = prefs?.priority ?? 'best_match';
  const types = Array.isArray(prefs?.types) ? prefs.types : [];
  const rewards = Array.isArray(prefs?.rewards) ? prefs.rewards : [];
  const readiness = Array.isArray(prefs?.readiness) ? prefs.readiness : [];
  const roles = Array.isArray(prefs?.roles) ? prefs.roles : [];
  const teamSetups = Array.isArray(prefs?.teamSetups) ? prefs.teamSetups : [];
  const regions = Array.isArray(prefs?.regions) ? prefs.regions : [];
  return (
    interests.length > 0 ||
    activeFormats.length > 0 ||
    priority !== 'best_match' ||
    types.length > 0 ||
    rewards.length > 0 ||
    readiness.length > 0 ||
    roles.length > 0 ||
    teamSetups.length > 0 ||
    regions.length > 0
  );
}

export function rankOpportunitiesWithScores(
  items: Opportunity[],
  prefs: RecommendationPreferences,
  customIds?: Set<string>
): ScoredOpportunity[] {
  const activeFormats = resolveActiveFormats(prefs);
  const safePrefs: RecommendationPreferences = {
    interests: Array.isArray(prefs?.interests) ? prefs.interests : [],
    format: prefs?.format ?? 'any',
    formats: activeFormats,
    priority: prefs?.priority ?? 'best_match',
    types: Array.isArray(prefs?.types) ? prefs.types : [],
    rewards: Array.isArray(prefs?.rewards) ? prefs.rewards : [],
    readiness: Array.isArray(prefs?.readiness) ? prefs.readiness : [],
    roles: Array.isArray(prefs?.roles) ? prefs.roles : [],
    teamSetups: Array.isArray(prefs?.teamSetups) ? prefs.teamSetups : [],
    regions: Array.isArray(prefs?.regions) ? prefs.regions : [],
  };
  const scored = items.map((opp) => scoreOpportunity(opp, safePrefs));
  const hasFilterCriteria =
    safePrefs.interests.length > 0 ||
    activeFormats.length > 0 ||
    safePrefs.types.length > 0 ||
    (safePrefs.rewards?.length ?? 0) > 0 ||
    (safePrefs.readiness?.length ?? 0) > 0 ||
    (safePrefs.roles?.length ?? 0) > 0 ||
    (safePrefs.teamSetups?.length ?? 0) > 0 ||
    (safePrefs.regions?.length ?? 0) > 0;

  return scored.sort((a, b) => {
    const aHasFit = !hasFilterCriteria || a.score > 0;
    const bHasFit = !hasFilterCriteria || b.score > 0;
    if (aHasFit && !bHasFit) return -1;
    if (!aHasFit && bHasFit) return 1;

    if (safePrefs.priority === 'closing_soon') {
      if (a.deadlineMs !== b.deadlineMs) return a.deadlineMs - b.deadlineMs;
      if (b.score !== a.score) return b.score - a.score;
    } else if (safePrefs.priority === 'top_rewards') {
      if (b.prizeValue !== a.prizeValue) return b.prizeValue - a.prizeValue;
      if (b.score !== a.score) return b.score - a.score;
    } else {
      if (b.score !== a.score) return b.score - a.score;
    }

    if (customIds) {
      const aCustom = customIds.has(a.opportunity.id);
      const bCustom = customIds.has(b.opportunity.id);
      if (aCustom && !bCustom) return -1;
      if (!aCustom && bCustom) return 1;
    }

    return a.deadlineMs - b.deadlineMs;
  });
}

export function rankOpportunities(
  items: Opportunity[],
  prefs: RecommendationPreferences,
  customIds?: Set<string>
): Opportunity[] {
  return rankOpportunitiesWithScores(items, prefs, customIds).map((s) => s.opportunity);
}

export function computeInterestTagCounts(items: Opportunity[]): Record<string, number> {
  const counts: Record<string, number> = {};
  ALL_INTEREST_TAGS.forEach((tag) => {
    counts[tag] = 0;
  });
  for (const opp of items) {
    for (const tag of opp.tags) {
      counts[tag] = (counts[tag] ?? 0) + 1;
    }
  }
  return counts;
}
