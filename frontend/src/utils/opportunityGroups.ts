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
    description: 'Hackathons, challenges and competitions',
    backlayClass: 'bg-[#A31558]',
    icon: Trophy,
    avatarSrc: GROUP_AVATARS.hackathon,
  },
  {
    id: 'event',
    label: 'Tech Events',
    description: 'Conferences, meetups and workshops',
    backlayClass: 'bg-[#CE4A12]',
    icon: Users,
    avatarSrc: GROUP_AVATARS.event,
  },
  {
    id: 'grant',
    label: 'Funding & Rewards',
    description: 'Grants, scholarships and prizes',
    backlayClass: 'bg-[#097456]',
    icon: Wallet,
    avatarSrc: GROUP_AVATARS.grant,
  },
  {
    id: 'venture_hub',
    label: 'Programs & Growth',
    description: 'Accelerators, fellowships and incubators',
    backlayClass: 'bg-[#463EB8]',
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
