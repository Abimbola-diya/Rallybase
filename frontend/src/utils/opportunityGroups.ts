import { Rocket, Trophy, Users, Wallet } from 'lucide-react';
import { Opportunity, OpportunityType } from '../types';

export type OpportunityGroupTab = 'all' | OpportunityType;

export interface GroupTabMeta {
  id: OpportunityGroupTab;
  label: string;
}

export interface GroupCardMeta {
  id: OpportunityType;
  label: string;
  description: string;
  backlayClass: string;
  icon: typeof Trophy;
  avatarSrc?: string;
}

/**
 * Canonical public `/avatars` paths keyed by opportunity category.
 * Drop new `<type>-avatar.png` assets into `frontend/public/avatars/` and register them here.
 */
export const GROUP_AVATARS: Partial<Record<OpportunityType, string>> = {
  hackathon: '/avatars/hackathon-avatar.png',
  event: '/avatars/event-avatar.png',
  grant: '/avatars/grant-avatar.png',
  venture_hub: '/avatars/venture-hub-avatar.png',
};

export const OPPORTUNITY_GROUP_TABS: GroupTabMeta[] = [
  { id: 'all', label: 'All Groups' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'event', label: 'Tech Events' },
  { id: 'grant', label: 'Grants' },
  { id: 'venture_hub', label: 'Venture Hubs' },
];

export const GROUP_CARDS: GroupCardMeta[] = [
  {
    id: 'hackathon',
    label: 'Hackathons',
    description: 'Sprint-based buildathons, prototypes and protocol bounties.',
    backlayClass: 'bg-[#8A0B48]',
    icon: Trophy,
    avatarSrc: GROUP_AVATARS.hackathon,
  },
  {
    id: 'event',
    label: 'Tech Events',
    description: 'Demo days, open source summits and developer conferences.',
    backlayClass: 'bg-[#C2410C]',
    icon: Users,
    avatarSrc: GROUP_AVATARS.event,
  },
  {
    id: 'grant',
    label: 'Grants',
    description: 'Non-dilutive micro-grants, public goods funds and bounties.',
    backlayClass: 'bg-[#065F46]',
    icon: Wallet,
    avatarSrc: GROUP_AVATARS.grant,
  },
  {
    id: 'venture_hub',
    label: 'Venture Hubs',
    description: 'Tier-1 accelerator cohorts, venture studios and fellowships.',
    backlayClass: 'bg-[#3730A3]',
    icon: Rocket,
    avatarSrc: GROUP_AVATARS.venture_hub,
  },
];

/**
 * Computes per-group opportunity counts for the group tabs and bento cards.
 */
export function computeOpportunityGroupCounts(
  opportunities: Opportunity[]
): Record<OpportunityGroupTab, number> {
  const counts: Record<OpportunityGroupTab, number> = {
    all: opportunities.length,
    hackathon: 0,
    event: 0,
    grant: 0,
    venture_hub: 0,
  };
  opportunities.forEach((opp) => {
    if (counts[opp.type] !== undefined) {
      counts[opp.type] += 1;
    }
  });
  return counts;
}
