export interface WinnerProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  avatarUrl: string;
  totalPrizesWon: string;
  verifiedWinsCount: number;
  featuredProject: {
    name: string;
    hackathonName: string;
    prizeWon: string;
    year: string;
    problemSolved: string;
    whyTheyWon: string;
    repoUrl?: string;
    demoUrl?: string;
  };
  socials: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
}

export interface OpenTeamListing {
  id: string;
  projectName: string;
  pitch: string;
  opportunityId: string;
  opportunitySlug: string;
  opportunityTitle: string;
  seatsFilled: number;
  seatsTotal: number;
  lookingFor: string[];
  stackTags: string[];
  members: Array<{
    name: string;
    role: string;
    avatarUrl: string;
  }>;
}

export const MOCK_WINNERS: WinnerProfile[] = [
  {
    id: 'winner-1',
    name: 'Tobi Daniels',
    handle: '@tobidaniels',
    role: 'Rust & Distributed Systems Engineer',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    totalPrizesWon: '$45,000 USD',
    verifiedWinsCount: 3,
    featuredProject: {
      name: 'AfriFlow Protocol',
      hackathonName: 'Lagos FinTech & Stablecoin Buildathon 2025',
      prizeWon: '$20,000 Grand Prize Winner',
      year: '2025',
      problemSolved:
        'Automated stablecoin liquidity rebalancing across 5 fragmented West African fiat currency exchanges.',
      whyTheyWon:
        'Judges praised the clean Rust smart contract architecture and live testnet demonstration with real simulated mobile transfers.',
      repoUrl: 'https://github.com/afriflow/core-contracts',
      demoUrl: 'https://youtube.com',
    },
    socials: {
      twitter: 'https://x.com/tobidaniels',
      github: 'https://github.com/tobidaniels',
      linkedin: 'https://linkedin.com',
    },
  },
  {
    id: 'winner-2',
    name: 'Zainab Balogun',
    handle: '@zainab_ux',
    role: 'Lead Interaction & Product Designer',
    avatarUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    totalPrizesWon: '$38,000 USD',
    verifiedWinsCount: 4,
    featuredProject: {
      name: 'KudiSettle USSD',
      hackathonName: 'Paystack Emerging Markets Hackathon',
      prizeWon: '$15,000 Title Track Winner',
      year: '2025',
      problemSolved:
        'USSD-based stablecoin remittance app for non-internet feature phones with automated SMS receipts.',
      whyTheyWon:
        'Observed real physical market friction in open markets where internet fails; designed for zero-smartphone onboarding.',
      demoUrl: 'https://youtube.com',
    },
    socials: {
      twitter: 'https://x.com/zainab_ux',
      linkedin: 'https://linkedin.com',
    },
  },
  {
    id: 'winner-3',
    name: 'Amara Diallo',
    handle: '@amara_pitch',
    role: 'Fintech Founder & Narrative Architect',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    totalPrizesWon: '$52,000 USD',
    verifiedWinsCount: 5,
    featuredProject: {
      name: 'SwitchPay Escrow',
      hackathonName: 'ETHSafari Nairobi 2024',
      prizeWon: '$18,000 1st Prize DeFi Track',
      year: '2024',
      problemSolved:
        'Decentralized escrow protocol for cross-border goods procurement between African importers and overseas suppliers.',
      whyTheyWon:
        'Masterclass pitch delivery: timed perfectly to 180 seconds with undeniable customer letters of intent.',
      repoUrl: 'https://github.com/switchpay/escrow',
      demoUrl: 'https://youtube.com',
    },
    socials: {
      twitter: 'https://x.com/amara_pitch',
      github: 'https://github.com',
    },
  },
];

export const MOCK_OPEN_TEAMS: OpenTeamListing[] = [
  {
    id: 'team-kudimesh',
    projectName: 'KudiMesh Relay',
    pitch:
      'Offline-first USSD + Bluetooth mesh stablecoin relay for market merchants during network blackouts.',
    opportunityId: 'lagos-fintech-buildathon',
    opportunitySlug: 'lagos-fintech-buildathon',
    opportunityTitle: 'Lagos FinTech Buildathon',
    seatsFilled: 2,
    seatsTotal: 4,
    lookingFor: ['Product Designer', 'Smart Contracts'],
    stackTags: ['Solidity', 'React Native'],
    members: [
      {
        name: 'Emeka Nwosu',
        role: 'Rust / Protocol',
        avatarUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      },
      {
        name: 'Farouk Al-Hassan',
        role: 'Mobile Sync',
        avatarUrl:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      },
    ],
  },
  {
    id: 'team-tracegrid',
    projectName: 'TraceGrid Agents',
    pitch:
      'Verifiable edge-inference routing layer that benchmarks multi-agent tool calls with deterministic replay.',
    opportunityId: 'global-ai-agents-hackathon',
    opportunitySlug: 'global-ai-agents-hackathon',
    opportunityTitle: 'Global AI Agents Hackathon',
    seatsFilled: 2,
    seatsTotal: 3,
    lookingFor: ['ML / Eval Engineer'],
    stackTags: ['Python', 'TypeScript', 'Docker'],
    members: [
      {
        name: 'Amara Diallo',
        role: 'Product & Pitch',
        avatarUrl:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      },
      {
        name: 'Tunde Bello',
        role: 'Distributed Systems',
        avatarUrl:
          'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
      },
    ],
  },
  {
    id: 'team-solpay',
    projectName: 'BoraPay Ramp',
    pitch:
      'Instant mobile-money to USDC checkout widget with sub-second Solana settlement and merchant receipts.',
    opportunityId: 'solana-radar-africa',
    opportunitySlug: 'solana-radar-africa',
    opportunityTitle: 'Solana Radar Africa',
    seatsFilled: 3,
    seatsTotal: 4,
    lookingFor: ['Frontend / Motion'],
    stackTags: ['Anchor', 'Next.js'],
    members: [
      {
        name: 'Zainab Balogun',
        role: 'Interaction Design',
        avatarUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      },
      {
        name: 'Kofi Mensah',
        role: 'Anchor / Rust',
        avatarUrl:
          'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
      },
      {
        name: 'Sade Adeyemi',
        role: 'Backend APIs',
        avatarUrl:
          'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&auto=format&fit=crop&q=80',
      },
    ],
  },
];
