import { MOCK_OPEN_TEAMS, MOCK_WINNERS, type OpenTeamListing } from '../../data/mockWinners';

export type CommunityDirectionId =
  | 'portrait-bento'
  | 'human-roster'
  | 'squad-stage'
  | 'editorial-spread'
  | 'polaroid-pinboard'
  | 'role-lanes'
  | 'matchmaker-deck'
  | 'casting-call'
  | 'skill-matrix'
  | 'duo-cards'
  | 'live-ticker-grid'
  | 'carousel-portraits'
  | 'swiss-ledger'
  | 'circle-clusters'
  | 'pitch-quotes'
  | 'cobalt-studio'
  | 'dark-studio'
  | 'monochrome-press'
  | 'minimal-faces'
  | 'compact-social-wall';

export interface CommunityDirectionOption {
  id: CommunityDirectionId;
  num: string;
  label: string;
  group: 'Portraits' | 'Matching' | 'Feed' | 'Editorial';
  hint: string;
}

export const COMMUNITY_DIRECTIONS: ReadonlyArray<CommunityDirectionOption> = [
  {
    id: 'portrait-bento',
    num: '01',
    label: 'Portrait Bento',
    group: 'Portraits',
    hint: 'Large builder portraits leading crisp ink-bordered cards with role need & target build.',
  },
  {
    id: 'human-roster',
    num: '02',
    label: 'People Directory',
    group: 'Portraits',
    hint: 'Read.cv / Linear inspired horizontal human index rows with clean visual breathing room.',
  },
  {
    id: 'squad-stage',
    num: '03',
    label: 'Squad Showcase',
    group: 'Portraits',
    hint: 'Co-builders side-by-side at full portrait scale rather than tiny footer circles.',
  },
  {
    id: 'editorial-spread',
    num: '04',
    label: 'Feature + Roster',
    group: 'Portraits',
    hint: 'Asymmetric magazine spotlight paired with clickable builder roster alongside it.',
  },
  {
    id: 'polaroid-pinboard',
    num: '05',
    label: 'Maker Pinboard',
    group: 'Portraits',
    hint: 'Tactile print-shop portrait cards with city tags, craft needs, and stamp CTAs.',
  },
  {
    id: 'role-lanes',
    num: '06',
    label: 'Craft Columns',
    group: 'Matching',
    hint: 'Grouped by who you need to team up with: Design & Pitch, Frontend & Mobile, Systems & AI.',
  },
  {
    id: 'matchmaker-deck',
    num: '07',
    label: 'Matchmaker',
    group: 'Matching',
    hint: 'Interactive two-pane teammate inspector with skill fit and 1-click invite.',
  },
  {
    id: 'casting-call',
    num: '08',
    label: 'Casting Board',
    group: 'Matching',
    hint: 'Typographic role-call cards led by the exact open seat beside the captain’s portrait.',
  },
  {
    id: 'skill-matrix',
    num: '09',
    label: 'Craft Filter',
    group: 'Matching',
    hint: 'Zero-clutter craft filter pills above clean portrait cards for Design, Mobile, AI, Solidity.',
  },
  {
    id: 'duo-cards',
    num: '10',
    label: 'Co-Builder Duos',
    group: 'Matching',
    hint: 'Split side-by-side portraits highlighting active teams missing just 1–2 builders.',
  },
  {
    id: 'live-ticker-grid',
    num: '11',
    label: 'Live Pulse',
    group: 'Feed',
    hint: 'Real-time recruiting status strip paired with crisp human presence tiles.',
  },
  {
    id: 'carousel-portraits',
    num: '12',
    label: 'Human Carousel',
    group: 'Feed',
    hint: 'Horizontal portrait shelf echoing Picks above with sleek black/white circular controls.',
  },
  {
    id: 'swiss-ledger',
    num: '13',
    label: 'Swiss Ledger',
    group: 'Feed',
    hint: 'Grid-aligned international typography, 1px hairline rules, tabular win counts, crisp faces.',
  },
  {
    id: 'circle-clusters',
    num: '14',
    label: 'Circle Presence',
    group: 'Feed',
    hint: 'Soft sculptural circular portraits with live availability rings and warm whitespace.',
  },
  {
    id: 'pitch-quotes',
    num: '15',
    label: 'Builder Voices',
    group: 'Feed',
    hint: 'First-person human callouts leading directly into who you would be building alongside.',
  },
  {
    id: 'cobalt-studio',
    num: '16',
    label: 'Cobalt Studio',
    group: 'Editorial',
    hint: 'Color-synced with Spaces Totem cobalt (#2755E0) and stark ink white paper.',
  },
  {
    id: 'dark-studio',
    num: '17',
    label: 'Midnight Gallery',
    group: 'Editorial',
    hint: 'Matte obsidian #09090B surface making human portraits and Totem coral pop.',
  },
  {
    id: 'monochrome-press',
    num: '18',
    label: 'Newsprint',
    group: 'Editorial',
    hint: 'Editorial newspaper black-and-white print layout with zero pastel badge noise.',
  },
  {
    id: 'minimal-faces',
    num: '19',
    label: 'Pure Faces',
    group: 'Editorial',
    hint: 'Radical reduction: full-bleed portrait frames, name, craft, and clean + Join action.',
  },
  {
    id: 'compact-social-wall',
    num: '20',
    label: 'People Mosaic',
    group: 'Editorial',
    hint: 'Asymmetric community bento mixing recruiting captains, open seats, and past winners.',
  },
];

export type MatchmakerLeftDirectionId =
  | 'chowdeck-ledger'
  | 'tools-rail'
  | 'event-grouped'
  | 'roster-strips'
  | 'seat-meter'
  | 'obsidian-console'
  | 'role-filter-rail'
  | 'cobalt-directory'
  | 'braun-hardware'
  | 'swiss-index'
  | 'open-role-hero'
  | 'warm-paper'
  | 'blueprint-grid'
  | 'mission-snippets'
  | 'stack-led'
  | 'ticket-stubs'
  | 'signal-bar'
  | 'sticky-event-chips'
  | 'minimal-hairline'
  | 'poster-badges';

export interface MatchmakerLeftDirectionOption {
  id: MatchmakerLeftDirectionId;
  num: string;
  label: string;
  group: 'Editorial' | 'System' | 'Collaboration' | 'Expressive';
  hint: string;
}

export const MATCHMAKER_LEFT_DIRECTIONS: ReadonlyArray<MatchmakerLeftDirectionOption> = [
  {
    id: 'chowdeck-ledger',
    num: '01',
    label: 'Chowdeck Ledger',
    group: 'Editorial',
    hint: 'Borderless editorial dividers & #EAB308 active line matching the right roster.',
  },
  {
    id: 'tools-rail',
    num: '02',
    label: 'Tools Rail',
    group: 'System',
    hint: 'Syncs with Rally Tools selector: bold Open teams title + solid ink active pill.',
  },
  {
    id: 'event-grouped',
    num: '03',
    label: 'Event Grouped',
    group: 'Collaboration',
    hint: 'Groups recruiting teams directly under each Hackathon / Event header.',
  },
  {
    id: 'roster-strips',
    num: '04',
    label: 'Roster Strips',
    group: 'Collaboration',
    hint: 'Overlapping current teammates + dashed + Seat ring beside every team name.',
  },
  {
    id: 'seat-meter',
    num: '05',
    label: 'Seat Meter',
    group: 'Collaboration',
    hint: 'Visual filled/empty seat blocks showing exact open capacity at a glance.',
  },
  {
    id: 'obsidian-console',
    num: '06',
    label: 'Obsidian Console',
    group: 'System',
    hint: 'Matte #09090B dark control column contrasted against the crisp white team sheet.',
  },
  {
    id: 'role-filter-rail',
    num: '07',
    label: 'Role Filter',
    group: 'Collaboration',
    hint: 'Filter open team spaces by the seat you want to fill: Design, Frontend, Systems.',
  },
  {
    id: 'cobalt-directory',
    num: '08',
    label: 'Cobalt Header',
    group: 'System',
    hint: 'Rally #2755E0 Totem Cobalt header bar & crisp hairline team-space ledger.',
  },
  {
    id: 'braun-hardware',
    num: '09',
    label: 'Braun Hardware',
    group: 'System',
    hint: 'Matte aluminum surface, tactile detents, orange active LED & tabular seat readout.',
  },
  {
    id: 'swiss-index',
    num: '10',
    label: 'Swiss Index',
    group: 'Editorial',
    hint: 'Numbered 01–06 international grid index with stark inverted ink selection.',
  },
  {
    id: 'open-role-hero',
    num: '11',
    label: 'Seat-First Scan',
    group: 'Collaboration',
    hint: 'Leads with the open teammate role (+ Designer) above team space & hackathon.',
  },
  {
    id: 'warm-paper',
    num: '12',
    label: 'Warm Zine',
    group: 'Editorial',
    hint: 'Warm archival paper surface with ink divider rules and coral open-seat stamps.',
  },
  {
    id: 'blueprint-grid',
    num: '13',
    label: 'Blueprint Spec',
    group: 'System',
    hint: 'Technical schematic hairline grid with Event // Stack // Seats telemetry.',
  },
  {
    id: 'mission-snippets',
    num: '14',
    label: 'Mission Hook',
    group: 'Editorial',
    hint: 'Pairs Team Space + Event with a crisp 1-line what we are building pitch excerpt.',
  },
  {
    id: 'stack-led',
    num: '15',
    label: 'Stack Led',
    group: 'Collaboration',
    hint: 'Surfaces build stack tags right under each team space so builders match tech fit fast.',
  },
  {
    id: 'ticket-stubs',
    num: '16',
    label: 'Sprint Stubs',
    group: 'Expressive',
    hint: 'Two-cell perforated collaboration stubs pairing 2/4 capacity blocks with role tags.',
  },
  {
    id: 'signal-bar',
    num: '17',
    label: 'Signal Accent',
    group: 'Editorial',
    hint: 'Clean flush white rows anchored by bold color-coded event edge indicators.',
  },
  {
    id: 'sticky-event-chips',
    num: '18',
    label: 'Event Badges',
    group: 'Expressive',
    hint: 'Distinct hackathon tag pills paired with teammate stacks and crisp arrow cue.',
  },
  {
    id: 'minimal-hairline',
    num: '19',
    label: 'Minimal Quiet',
    group: 'Editorial',
    hint: 'Radical restraint: airy typography, muted event/seats meta, zero box clutter.',
  },
  {
    id: 'poster-badges',
    num: '20',
    label: 'Poster Blocks',
    group: 'Expressive',
    hint: 'Tactile lime, pink, gold & sky seat blocks framing Team Spaces & + List team CTA.',
  },
];

export interface MatchmakerHeaderNameOption {
  id: string;
  num: string;
  label: string;
  hint: string;
}

export const MATCHMAKER_HEADER_NAMES: ReadonlyArray<MatchmakerHeaderNameOption> = [
  {
    id: 'open-seats',
    num: '01',
    label: 'Open Seats',
    hint: 'Direct & scannable: tells solo builders immediately these are open spots to claim.',
  },
  {
    id: 'teams-recruiting',
    num: '02',
    label: 'Teams Recruiting',
    hint: 'Signals two-sided intent: formed teams actively seeking missing roles.',
  },
  {
    id: 'join-a-squad',
    num: '03',
    label: 'Join a Squad',
    hint: 'Action-first wording centered on plugging straight into an active team.',
  },
  {
    id: 'fill-these-seats',
    num: '04',
    label: 'Fill These Seats',
    hint: 'Highlights the exact purpose of the list: open seats waiting for builders.',
  },
  {
    id: 'need-a-teammate',
    num: '05',
    label: 'Need a Teammate',
    hint: 'Human, conversational callout directly from teams missing a collaborator.',
  },
  {
    id: 'squads-seeking',
    num: '06',
    label: 'Squads Seeking',
    hint: 'Concise editorial phrasing echoing Rally Squads without corporate jargon.',
  },
  {
    id: 'build-with-us',
    num: '07',
    label: 'Build With Us',
    hint: 'Warm Chowdeck Founder-Story cadence inviting co-builders into active sprints.',
  },
  {
    id: 'open-lineups',
    num: '08',
    label: 'Open Lineups',
    hint: 'Sports/hack-sprint metaphor emphasizing rosters forming for upcoming events.',
  },
  {
    id: 'who-needs-you',
    num: '09',
    label: 'Teams Missing +1',
    hint: 'Concrete visual cue showing squads that only need 1–2 builders to complete.',
  },
  {
    id: 'co-build-now',
    num: '10',
    label: 'Co-Build Roster',
    hint: 'Connects the left selector directly to the live team roster shown on the right.',
  },
];

export interface CommunityBuilderPerson {
  id: string;
  teamId?: string;
  vectorIndex: number;
  name: string;
  handle: string;
  city: string;
  role: string;
  craftBucket: 'design' | 'frontend' | 'systems';
  avatarUrl: string;
  verifiedWins: number;
  projectName: string;
  quote: string;
  lookingFor: string;
  opportunityId: string;
  opportunitySlug: string;
  opportunityTitle: string;
  seatsFilled: number;
  seatsTotal: number;
  stack: string[];
  coBuilders: Array<{ name: string; role: string; avatarUrl: string; vectorIndex: number }>;
  availabilityLabel: string;
}

const TEAM_EXTRA_META: Record<
  string,
  {
    handle: string;
    city: string;
    craftBucket: 'design' | 'frontend' | 'systems';
    verifiedWins: number;
    quote: string;
    availabilityLabel: string;
  }
> = {
  'team-kudimesh': {
    handle: '@emeka_sol',
    city: 'Lagos · WAT',
    craftBucket: 'systems',
    verifiedWins: 2,
    quote:
      'Farouk and I already have the BLE USSD relay passing packets offline — need a designer who thinks mobile-first.',
    availabilityLabel: 'Online now',
  },
  'team-tracegrid': {
    handle: '@amara_pitch',
    city: 'Nairobi · EAT',
    craftBucket: 'design',
    verifiedWins: 5,
    quote:
      'Trace capture and deck narrative are locked. Looking for an ML/eval engineer to sharpen our benchmark harness.',
    availabilityLabel: 'Active today',
  },
  'team-solpay': {
    handle: '@zainab_ux',
    city: 'Lagos · WAT',
    craftBucket: 'design',
    verifiedWins: 4,
    quote:
      'Contracts and Paystack webhooks are live on devnet. Need a sharp frontend motion engineer before Sunday.',
    availabilityLabel: 'Online now',
  },
};

function buildFromOpenTeam(team: OpenTeamListing, idx: number): CommunityBuilderPerson {
  const lead = team.members[0];
  const meta = TEAM_EXTRA_META[team.id];
  const leadAvatar =
    team.id === 'team-kudimesh'
      ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80'
      : lead?.avatarUrl ?? '';
  return {
    id: `builder-${team.id}`,
    teamId: team.id,
    vectorIndex: idx,
    name: lead?.name ?? team.projectName,
    handle: meta?.handle ?? `@${(lead?.name ?? 'builder').toLowerCase().replace(/\s+/g, '')}`,
    city: meta?.city ?? 'Remote',
    role: lead?.role ?? 'Builder',
    craftBucket: meta?.craftBucket ?? 'systems',
    avatarUrl: leadAvatar,
    verifiedWins: meta?.verifiedWins ?? 2,
    projectName: team.projectName,
    quote: meta?.quote ?? team.pitch,
    lookingFor: team.lookingFor.join(' / '),
    opportunityId: team.opportunityId,
    opportunitySlug: team.opportunitySlug,
    opportunityTitle: team.opportunityTitle,
    seatsFilled: team.seatsFilled,
    seatsTotal: team.seatsTotal,
    stack: team.stackTags,
    coBuilders: team.members.slice(1).map((m, mIdx) => ({
      ...m,
      vectorIndex: (idx + mIdx + 1) % 5,
    })),
    availabilityLabel: meta?.availabilityLabel ?? 'Available',
  };
}

export const COMMUNITY_PEOPLE: CommunityBuilderPerson[] = [
  ...MOCK_OPEN_TEAMS.map((t, idx) => buildFromOpenTeam(t, idx)),
  {
    id: 'builder-tobi',
    vectorIndex: 3,
    name: MOCK_WINNERS[0].name,
    handle: MOCK_WINNERS[0].handle,
    city: 'Abuja · WAT',
    role: MOCK_WINNERS[0].role,
    craftBucket: 'systems',
    avatarUrl: MOCK_WINNERS[0].avatarUrl,
    verifiedWins: MOCK_WINNERS[0].verifiedWinsCount,
    projectName: MOCK_WINNERS[0].featuredProject.name,
    quote:
      'Won Lagos FinTech Buildathon in Rust. Open to partnering with a strong product UI builder for ETHSafari or Paystack.',
    lookingFor: 'Product Designer',
    opportunityId: 'lagos-fintech-buildathon',
    opportunitySlug: 'lagos-fintech-buildathon',
    opportunityTitle: 'Lagos FinTech Buildathon',
    seatsFilled: 1,
    seatsTotal: 3,
    stack: ['Rust', 'Solana', 'TypeScript'],
    coBuilders: [],
    availabilityLabel: 'Open to team',
  },
  {
    id: 'builder-kofi',
    vectorIndex: 4,
    name: 'Kofi Mensah',
    handle: '@kofi_anchor',
    city: 'Accra · GMT',
    role: 'Anchor & Zero-Knowledge Engineer',
    craftBucket: 'systems',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    verifiedWins: 3,
    projectName: 'SeedVault ZK',
    quote:
      'Shipping compressed state proof verifiers for mobile wallets. Looking for someone who owns pitch & React Native.',
    lookingFor: 'Mobile / Pitch',
    opportunityId: 'solana-radar-africa',
    opportunitySlug: 'solana-radar-africa',
    opportunityTitle: 'Solana Radar Africa',
    seatsFilled: 2,
    seatsTotal: 3,
    stack: ['Anchor', 'Rust', 'Circom'],
    coBuilders: [
      {
        name: 'Sade Adeyemi',
        role: 'Backend APIs',
        avatarUrl:
          'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&auto=format&fit=crop&q=80',
        vectorIndex: 1,
      },
    ],
    availabilityLabel: 'Online now',
  },
  {
    id: 'builder-sade',
    vectorIndex: 5,
    name: 'Sade Adeyemi',
    handle: '@sade_ships',
    city: 'London / Lagos',
    role: 'Full-Stack & Payment Infra',
    craftBucket: 'frontend',
    avatarUrl:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&auto=format&fit=crop&q=80',
    verifiedWins: 2,
    projectName: 'SettleKit SDK',
    quote:
      'Built checkout orchestration at scale. Down to team up with an AI agent engineer or motion designer this sprint.',
    lookingFor: 'AI / Motion Dev',
    opportunityId: 'global-ai-agents-hackathon',
    opportunitySlug: 'global-ai-agents-hackathon',
    opportunityTitle: 'Global AI Agents Hackathon',
    seatsFilled: 1,
    seatsTotal: 3,
    stack: ['Next.js', 'Go', 'Postgres'],
    coBuilders: [],
    availabilityLabel: 'Active today',
  },
];
