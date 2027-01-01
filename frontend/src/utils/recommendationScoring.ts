import { ALL_INTEREST_TAGS, Opportunity, OpportunityFormat, OpportunityType } from '../types';

export type RecommendationFormatFilter = 'any' | OpportunityFormat;
export type RecommendationPriority = 'best_match' | 'closing_soon' | 'top_rewards';

export interface RecommendationPreferences {
  interests: string[];
  format: RecommendationFormatFilter;
  priority: RecommendationPriority;
  types: OpportunityType[];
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

export function scoreOpportunity(
  opp: Opportunity,
  prefs: RecommendationPreferences
): ScoredOpportunity {
  const interests = Array.isArray(prefs?.interests) ? prefs.interests : [];
  const format = prefs?.format ?? 'any';
  const types = Array.isArray(prefs?.types) ? prefs.types : [];

  const matchedTags =
    interests.length > 0
      ? opp.tags.filter((tag) => interests.includes(tag))
      : [];

  const matchesFormat = format === 'any' || opp.format === format;
  const matchesType = types.length === 0 || types.includes(opp.type);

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
  return (
    interests.length > 0 ||
    format !== 'any' ||
    priority !== 'best_match' ||
    types.length > 0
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
  };
  const scored = items.map((opp) => scoreOpportunity(opp, safePrefs));
  const hasFilterCriteria =
    safePrefs.interests.length > 0 || safePrefs.format !== 'any' || safePrefs.types.length > 0;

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
