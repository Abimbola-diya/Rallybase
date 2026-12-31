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
    id: 'teams-that-need-you',
    num: '01',
    label: 'Teams That need you',
    hint: 'Connects both sides cleanly: creators listed spaces here because they need a teammate.',
  },
  {
    id: 'be-a-teammate',
    num: '02',
    label: 'Be a Teammate',
    hint: 'Same quiet cadence as Need a Teammate, written directly for the builder coming to join.',
  },
  {
    id: 'join-a-team',
    num: '03',
    label: 'Join a Team',
    hint: 'Simplest 3-word explanation of what every listed space below lets you do.',
  },
  {
    id: 'find-your-team',
    num: '04',
    label: 'Find Your Team',
    hint: 'Visitor-first framing: browse teams already formed for upcoming sprints.',
  },
  {
    id: 'take-a-seat',
    num: '05',
    label: 'Take a Seat',
    hint: 'Quiet conversational invitation linking straight to the open seats on the right.',
  },
  {
    id: 'teammate-wanted',
    num: '06',
    label: 'Teammate Wanted',
    hint: 'Classic notice-board clarity showing every team has an open role waiting.',
  },
  {
    id: 'pick-a-team',
    num: '07',
    label: 'Pick a Team',
    hint: 'Tactile, straightforward selector prompt telling builders what to click next.',
  },
  {
    id: 'join-their-team',
    num: '08',
    label: 'Join Their Team',
    hint: 'Warm human phrasing reminding visitors real builders are waiting on the right.',
  },
  {
    id: 'needs-a-teammate',
    num: '09',
    label: 'Needs a Teammate',
    hint: 'Third-person label framing each row as a team looking for its next builder.',
  },
  {
    id: 'team-up-here',
    num: '10',
    label: 'Team Up Here',
    hint: 'Simple, unhurried callout welcoming solo builders into existing event teams.',
  },
];

export interface MatchmakerBannerPaletteOption {
  id: string;
  num: string;
  label: string;
  hint: string;
  bgClass: string;
  textClass: string;
  ringClass: string;
  dotClass: string;
  actionClass: string;
  swatchHex: string;
}

export const MATCHMAKER_BANNER_PALETTES: ReadonlyArray<MatchmakerBannerPaletteOption> = [
  {
    id: 'forest-gold',
    num: '01',
    label: 'Forest & Gold',
    hint: 'Signature Chowdeck deep forest green #0C513F with white type & gold accent.',
    bgClass: 'bg-[#0C513F]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FACC15]',
    actionClass: 'text-[#FACC15] hover:text-white',
    swatchHex: '#0C513F',
  },
  {
    id: 'ink-gold',
    num: '02',
    label: 'Black & White',
    hint: 'Pure monochrome matte black #09090B banner with white outer ring and black center dot.',
    bgClass: 'bg-[#09090B]',
    textClass: 'text-white',
    ringClass: 'bg-white',
    dotClass: 'bg-[#09090B]',
    actionClass: 'text-white hover:text-white/80',
    swatchHex: '#09090B',
  },
  {
    id: 'rally-cobalt',
    num: '03',
    label: 'Rally Cobalt',
    hint: 'Tied straight to Squads Totem cobalt #2755E0 with yellow core dot.',
    bgClass: 'bg-[#2755E0]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FACC15]',
    actionClass: 'text-[#FACC15] hover:text-white',
    swatchHex: '#2755E0',
  },
  {
    id: 'sun-gold',
    num: '04',
    label: 'Sun Gold',
    hint: 'Echoes the bright #FACC15 active captain highlight in high-contrast ink.',
    bgClass: 'bg-[#FACC15]',
    textClass: 'text-[#09090B]',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-white',
    actionClass: 'text-[#09090B] hover:opacity-70',
    swatchHex: '#FACC15',
  },
  {
    id: 'pure-white',
    num: '05',
    label: 'Pure White',
    hint: 'Crisp pure white studio header with bold ink typography and cobalt CTA.',
    bgClass: 'bg-white',
    textClass: 'text-[#09090B]',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FACC15]',
    actionClass: 'text-[#2755E0] hover:text-[#09090B]',
    swatchHex: '#FFFFFF',
  },
  {
    id: 'vermilion',
    num: '06',
    label: 'Vermilion Coral',
    hint: 'Warm Rally flame #EC563B matching Picks embers and Totem eye.',
    bgClass: 'bg-[#EC563B]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FACC15]',
    actionClass: 'text-[#FFF5D6] hover:text-white',
    swatchHex: '#EC563B',
  },
  {
    id: 'acid-lime',
    num: '07',
    label: 'Acid Lime',
    hint: 'Vibrant #B5F267 neon paper header contrasting sharply with ink black.',
    bgClass: 'bg-[#B5F267]',
    textClass: 'text-[#09090B]',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#B5F267]',
    actionClass: 'text-[#09090B] underline underline-offset-4',
    swatchHex: '#B5F267',
  },
  {
    id: 'studio-pink',
    num: '08',
    label: 'Studio Pink',
    hint: 'Synced with Rally Idea Lab #FFC4EB rose paper and ink bullseye.',
    bgClass: 'bg-[#FFC4EB]',
    textClass: 'text-[#09090B]',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-white',
    actionClass: 'text-[#09090B] hover:opacity-70',
    swatchHex: '#FFC4EB',
  },
  {
    id: 'aubergine',
    num: '09',
    label: 'Deep Plum',
    hint: 'Rich plum #3B1D3F editorial banner paired with soft pink beacon.',
    bgClass: 'bg-[#3B1D3F]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FFC4EB]',
    actionClass: 'text-[#FFC4EB] hover:text-white',
    swatchHex: '#3B1D3F',
  },
  {
    id: 'klein-azure',
    num: '10',
    label: 'Klein Azure',
    hint: 'International Klein Blue #002FA7 print banner with gold accent.',
    bgClass: 'bg-[#002FA7]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-white',
    actionClass: 'text-[#FACC15] hover:text-white',
    swatchHex: '#002FA7',
  },
  {
    id: 'espresso',
    num: '11',
    label: 'Espresso Cream',
    hint: 'Warm dark espresso #2A1B12 with archival cream typography.',
    bgClass: 'bg-[#2A1B12]',
    textClass: 'text-[#FBF7EE]',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#FACC15]',
    actionClass: 'text-[#FACC15] hover:text-white',
    swatchHex: '#2A1B12',
  },
  {
    id: 'midnight-mint',
    num: '12',
    label: 'Slate & Mint',
    hint: 'Deep slate #0F172A paired with live-recruiting mint #4ADE80 pulse.',
    bgClass: 'bg-[#0F172A]',
    textClass: 'text-white',
    ringClass: 'bg-[#09090B]',
    dotClass: 'bg-[#4ADE80]',
    actionClass: 'text-[#4ADE80] hover:text-white',
    swatchHex: '#0F172A',
  },
];

export type LedgerSeatBadgeId =
  | 'poster-stacked'
  | 'explicit-phrase'
  | 'human-slots'
  | 'split-badge'
  | 'need-first'
  | 'ring-gauge'
  | 'tally-tile'
  | 'double-cell'
  | 'mono-ratio'
  | 'pip-poster';

export interface LedgerSeatBadgeOption {
  id: LedgerSeatBadgeId;
  num: string;
  label: string;
  hint: string;
}

export const LEDGER_SEAT_BADGE_DIRECTIONS: ReadonlyArray<LedgerSeatBadgeOption> = [
  {
    id: 'poster-stacked',
    num: '01',
    label: 'Tile + Open',
    hint: 'Poster square pairing 2/4 with clear "2 open" label inside the colored block.',
  },
  {
    id: 'explicit-phrase',
    num: '02',
    label: 'In + Open',
    hint: 'Zero ambiguity: "2 in" teammates formed over "+2 open" roles to fill.',
  },
  {
    id: 'human-slots',
    num: '03',
    label: 'Seat Matrix',
    hint: 'Visual 2x2 / 3-slot mini grid showing filled members vs dashed open seats.',
  },
  {
    id: 'split-badge',
    num: '04',
    label: 'Split Stamp',
    hint: 'Two-band bordered square: filled ratio top strip + dark "NEED 2" bottom strip.',
  },
  {
    id: 'need-first',
    num: '05',
    label: '+Need First',
    hint: 'Leads large with +2 needed above quiet 2/4 squad context inside the square.',
  },
  {
    id: 'ring-gauge',
    num: '06',
    label: 'Progress Ring',
    hint: 'Circular arc inside the poster tile visualizing filled vs remaining seats.',
  },
  {
    id: 'tally-tile',
    num: '07',
    label: 'Slot Bars',
    hint: 'Filled vs dashed capacity segments right above "+2 need" inside the square.',
  },
  {
    id: 'double-cell',
    num: '08',
    label: 'Dual Pill',
    hint: 'Fused two-cell chip separating teammates in ("2") from seeking ("+2").',
  },
  {
    id: 'mono-ratio',
    num: '09',
    label: 'Mono Ledger',
    hint: 'Clean neutral index square lighting up on selection with explicit open count.',
  },
  {
    id: 'pip-poster',
    num: '10',
    label: 'Corner Pip',
    hint: 'Chunky 2/4 poster tile from your reference with a +2 dark corner pip.',
  },
];

export type DossierMetaStyleId =
  | 'editorial_rule'
  | 'split_stamp'
  | 'square_tags'
  | 'mono_spec'
  | 'ink_index'
  | 'ink_lavender'
  | 'underbar_ink'
  | 'bracket_code'
  | 'inverted_dot'
  | 'quiet_byline';

export interface DossierMetaStyleOption {
  id: DossierMetaStyleId;
  num: string;
  label: string;
  hint: string;
}

export const DOSSIER_META_DIRECTIONS: ReadonlyArray<DossierMetaStyleOption> = [
  {
    id: 'editorial_rule',
    num: '01',
    label: 'Editorial Rule',
    hint: 'Zero pills or bubbles: pure ink typography separated by a crisp vertical hairline.',
  },
  {
    id: 'split_stamp',
    num: '02',
    label: 'Split Stamp',
    hint: 'Single sharp Swiss two-cell stamp: white build cell + solid black wins cell.',
  },
  {
    id: 'square_tags',
    num: '03',
    label: 'Square Tags',
    hint: 'Sharp 0px square monochrome chips matching Picks deadline badges.',
  },
  {
    id: 'mono_spec',
    num: '04',
    label: 'Mono Spec',
    hint: 'Developer-style monospace readout paired with a sharp bordered wins counter.',
  },
  {
    id: 'ink_index',
    num: '05',
    label: 'Ink Spine',
    hint: '2px black left ledger rule anchoring the active build and verified win count.',
  },
  {
    id: 'ink_lavender',
    num: '06',
    label: 'Ink + Lavender',
    hint: 'Harmonized with your card Save pill: black project block + #DECAFF wins tag.',
  },
  {
    id: 'underbar_ink',
    num: '07',
    label: 'Underbar Spec',
    hint: 'Underlined active build title paired with a compact 2W dark square stamp.',
  },
  {
    id: 'bracket_code',
    num: '08',
    label: 'Bracket Index',
    hint: 'Clean bracketed monospace project title alongside a thin monochrome award badge.',
  },
  {
    id: 'inverted_dot',
    num: '09',
    label: 'Square Pip',
    hint: 'Crisp black status square + unboxed project name + ink-outlined wins stamp.',
  },
  {
    id: 'quiet_byline',
    num: '10',
    label: 'Quiet Byline',
    hint: 'Minimal single-line subtitle below the team name — zero badges or clutter.',
  },
];

export type DossierFooterVariantId =
  | 'split_ledger'
  | 'bracket_match'
  | 'two_cell_stamp'
  | 'stacked_columns'
  | 'editorial_sentence'
  | 'surface_bar'
  | 'twin_chips'
  | 'spine_event'
  | 'mono_pair'
  | 'compact_kv';

export interface DossierFooterVariantOption {
  id: DossierFooterVariantId;
  num: string;
  label: string;
  hint: string;
}

export const DOSSIER_FOOTER_DIRECTIONS: ReadonlyArray<DossierFooterVariantOption> = [
  {
    id: 'split_ledger',
    num: '01',
    label: 'Split Ledger',
    hint: 'Two labeled editorial columns: Role needed on the left, Sprint link on the right.',
  },
  {
    id: 'bracket_match',
    num: '02',
    label: 'Bracket Match',
    hint: 'Mirrors [ Project ] above: [ Role: ... ] paired cleanly with a purple sprint link.',
  },
  {
    id: 'two_cell_stamp',
    num: '03',
    label: 'Two-Cell Stamp',
    hint: 'Black/white sharp role stamp paired with a matching monochrome bordered sprint box.',
  },
  {
    id: 'stacked_columns',
    num: '04',
    label: 'Stacked Labels',
    hint: 'Box-free 2-column hierarchy: small uppercase labels above Role needed and Event.',
  },
  {
    id: 'editorial_sentence',
    num: '05',
    label: 'Inline Phrase',
    hint: 'Single natural editorial line: "Looking for ... · Sprint ->" with zero boxes.',
  },
  {
    id: 'surface_bar',
    num: '06',
    label: 'Surface Strip',
    hint: 'Soft #FAFAFB container tying the open role and sprint link into one unified footer.',
  },
  {
    id: 'twin_chips',
    num: '07',
    label: 'Twin Chips',
    hint: 'Matching sharp-cornered blocks: crisp outlined role chip + solid black event chip.',
  },
  {
    id: 'spine_event',
    num: '08',
    label: 'Ink Spine',
    hint: '2px black left rule anchoring Role needed opposite the purple sprint link.',
  },
  {
    id: 'mono_pair',
    num: '09',
    label: 'Mono Ledger',
    hint: 'Technical uppercase ROLE // ... readout aligned with a clean bordered event badge.',
  },
  {
    id: 'compact_kv',
    num: '10',
    label: 'Compact Quiet',
    hint: 'Minimal key-value row using #09090B ink throughout for calm monochrome balance.',
  },
];

export interface CommunityBuilderPerson {
  id: string;
  teamId?: string;
  teamName: string;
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
    teamName: string;
    handle: string;
    city: string;
    craftBucket: 'design' | 'frontend' | 'systems';
    verifiedWins: number;
    quote: string;
    availabilityLabel: string;
  }
> = {
  'team-kudimesh': {
    teamName: 'USSD Crew',
    handle: '@emeka_sol',
    city: 'Lagos · WAT',
    craftBucket: 'systems',
    verifiedWins: 2,
    quote:
      'Farouk and I already have the BLE USSD relay passing packets offline — need a designer who thinks mobile-first.',
    availabilityLabel: 'Online now',
  },
  'team-tracegrid': {
    teamName: 'Eval Squad',
    handle: '@amara_pitch',
    city: 'Nairobi · EAT',
    craftBucket: 'design',
    verifiedWins: 5,
    quote:
      'Trace capture and deck narrative are locked. Looking for an ML/eval engineer to sharpen our benchmark harness.',
    availabilityLabel: 'Active today',
  },
  'team-solpay': {
    teamName: '0xBora',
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
    teamName: meta?.teamName ?? `${(lead?.name ?? 'Sprint').split(' ')[0]}'s Crew`,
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
    teamName: 'Team Tobi',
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
    teamName: 'ZK Accra',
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
    teamName: 'Midnight Shippers',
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
