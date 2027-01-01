import { ALL_INTEREST_TAGS, Opportunity, OpportunityFormat, OpportunityType } from '../types';

export type RecommendationFormatFilter = 'any' | OpportunityFormat;
export type RecommendationPriority = 'best_match' | 'closing_soon' | 'top_rewards';
export type RewardMixFilter = 'cash' | 'grant' | 'compute' | 'equity';
export type ReadinessFilter = 'light_apply' | 'code_demo' | 'video_pitch' | 'fast_sprint';

export interface RecommendationPreferences {
  interests: string[];
  format: RecommendationFormatFilter;
  priority: RecommendationPriority;
  types: OpportunityType[];
  rewards?: RewardMixFilter[];
  readiness?: ReadinessFilter[];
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
  switch (filter) {
    case 'light_apply':
      return !reqTypes.includes('pitch_deck');
    case 'code_demo':
      return reqTypes.includes('repo_link') || reqTypes.includes('live_url');
    case 'video_pitch':
      return reqTypes.includes('demo_video');
    case 'fast_sprint': {
      const daysLeft = (new Date(opp.applicationDeadline).getTime() - Date.now()) / 86_400_000;
      return Boolean(opp.buildClockHours && opp.buildClockHours <= 72) || (daysLeft > 0 && daysLeft <= 7);
    }
  }
}

export function scoreOpportunity(
  opp: Opportunity,
  prefs: RecommendationPreferences
): ScoredOpportunity {
  const interests = Array.isArray(prefs?.interests) ? prefs.interests : [];
  const format = prefs?.format ?? 'any';
  const types = Array.isArray(prefs?.types) ? prefs.types : [];
  const rewards = Array.isArray(prefs?.rewards) ? prefs.rewards : [];
  const readiness = Array.isArray(prefs?.readiness) ? prefs.readiness : [];

  const matchedTags =
    interests.length > 0
      ? opp.tags.filter((tag) => interests.includes(tag))
      : [];

  const matchesFormat = format === 'any' || opp.format === format;
  const matchesType = types.length === 0 || types.includes(opp.type);
  const matchesRewards = rewards.length === 0 || rewards.some((r) => matchesRewardFilter(opp, r));
  const matchesReadiness =
    readiness.length === 0 || readiness.some((r) => matchesReadinessFilter(opp, r));

  let score = 0;
  if (interests.length > 0) {
    score += matchedTags.length * 4;
  }
  if (format !== 'any' && matchesFormat) {
    score += 3;
  }
  if (types.length > 0 && matchesType) {
    score += 3;
  }
  if (rewards.length > 0 && matchesRewards) {
    score += 3;
  }
  if (readiness.length > 0 && matchesReadiness) {
    score += 3;
  }

  const reasons: string[] = [];
  if (matchedTags.length > 0) {
    reasons.push(...matchedTags.slice(0, 2));
  }
  if (format !== 'any' && matchesFormat) {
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
  const format = prefs?.format ?? 'any';
  const priority = prefs?.priority ?? 'best_match';
  const types = Array.isArray(prefs?.types) ? prefs.types : [];
  const rewards = Array.isArray(prefs?.rewards) ? prefs.rewards : [];
  const readiness = Array.isArray(prefs?.readiness) ? prefs.readiness : [];
  return (
    interests.length > 0 ||
    format !== 'any' ||
    priority !== 'best_match' ||
    types.length > 0 ||
    rewards.length > 0 ||
    readiness.length > 0
  );
}

export function rankOpportunitiesWithScores(
  items: Opportunity[],
  prefs: RecommendationPreferences,
  customIds?: Set<string>
): ScoredOpportunity[] {
  const safePrefs: RecommendationPreferences = {
    interests: Array.isArray(prefs?.interests) ? prefs.interests : [],
    format: prefs?.format ?? 'any',
    priority: prefs?.priority ?? 'best_match',
    types: Array.isArray(prefs?.types) ? prefs.types : [],
    rewards: Array.isArray(prefs?.rewards) ? prefs.rewards : [],
    readiness: Array.isArray(prefs?.readiness) ? prefs.readiness : [],
  };
  const scored = items.map((opp) => scoreOpportunity(opp, safePrefs));
  const hasFilterCriteria =
    safePrefs.interests.length > 0 ||
    safePrefs.format !== 'any' ||
    safePrefs.types.length > 0 ||
    (safePrefs.rewards?.length ?? 0) > 0 ||
    (safePrefs.readiness?.length ?? 0) > 0;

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
