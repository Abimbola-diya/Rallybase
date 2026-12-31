import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  MapPin,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { MOCK_WINNERS } from '../../data/mockWinners';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { CrewMemberVector } from './ExplainerTopCrewVector';
import { Github, Linkedin, Twitter } from '../ui/BrandIcons';
import {
  COMMUNITY_PEOPLE,
  DOSSIER_FOOTER_DIRECTIONS,
  MATCHMAKER_BANNER_PALETTES,
  MATCHMAKER_HEADER_NAMES,
  type CommunityBuilderPerson,
  type CommunityDirectionId,
  type DossierFooterVariantId,
  type DossierMetaStyleId,
  type LedgerSeatBadgeId,
  type MatchmakerLeftDirectionId,
} from './communityDirections';
import { MatchmakerLeftPane } from './MatchmakerLeftPane';

const PERSON_TONES = [
  'bg-[#EFF4FF] text-[#1E3A8A]',
  'bg-[#FDE2EC] text-[#831843]',
  'bg-[#FFF2EC] text-[#9A3412]',
  'bg-[#F4F4F5] text-[#18181B]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PERSON_TONES[Math.abs(hash) % PERSON_TONES.length];
}

interface PersonPhotoProps {
  src?: string;
  name: string;
  className?: string;
  grayscale?: boolean;
}

const PersonPhoto: React.FC<PersonPhotoProps> = ({
  src,
  name,
  className = 'w-14 h-14 rounded-2xl',
  grayscale = false,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center font-bold select-none shrink-0 ${getTone(
        name
      )} ${className}`}
    >
      <span aria-hidden={Boolean(src && loaded && !failed)}>{getInitials(name)}</span>
      {src && !failed && (
        <img
          src={src}
          alt={name}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-200 ${
            grayscale ? 'grayscale contrast-110' : ''
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
};

interface JoinCtaButtonProps {
  person: CommunityBuilderPerson;
  requested: boolean;
  onToggle: (person: CommunityBuilderPerson) => void;
  variant?: 'ink' | 'white' | 'cobalt' | 'link' | 'dark-coral';
  label?: string;
  size?: 'sm' | 'lg';
}

const JoinCtaButton: React.FC<JoinCtaButtonProps> = ({
  person,
  requested,
  onToggle,
  variant = 'ink',
  label = 'Team up',
  size = 'sm',
}) => {
  if (variant === 'link') {
    return (
      <button
        type="button"
        onClick={() => onToggle(person)}
        className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-tight cursor-pointer transition-colors ${
          requested ? 'text-[#059669]' : 'text-[#09090B] hover:text-[#2755E0]'
        }`}
      >
        {requested ? (
          <>
            <Check className="w-3.5 h-3.5 stroke-[2.4]" aria-hidden="true" />
            <span>Requested</span>
          </>
        ) : (
          <>
            <span className="underline underline-offset-4 decoration-[#09090B]/40">{label}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </>
        )}
      </button>
    );
  }

  const classesByVariant = requested
    ? 'border-[1.75px] border-[#059669] bg-[#ECFDF5] text-[#065F46]'
    : variant === 'white'
      ? 'border-[1.75px] border-[#09090B] bg-white text-[#09090B] hover:bg-[#09090B] hover:text-white'
      : variant === 'cobalt'
        ? 'border-[1.75px] border-[#2755E0] bg-[#2755E0] text-white hover:bg-[#1E40AF]'
        : variant === 'dark-coral'
          ? 'border border-[#EC563B] bg-[#EC563B] text-white hover:bg-[#D94329]'
          : 'border-[1.75px] border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]';

  const sizeClasses =
    size === 'lg'
      ? 'gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-[13.5px] sm:text-sm font-bold min-h-[44px] sm:min-h-[48px]'
      : 'gap-1.5 px-3.5 py-1.5 text-[12px] font-semibold';
  const iconSizeClass = size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <button
      type="button"
      onClick={() => onToggle(person)}
      className={`inline-flex items-center justify-center rounded-full transition-all cursor-pointer shrink-0 ${sizeClasses} ${classesByVariant}`}
    >
      {requested ? (
        <>
          <Check className={`${iconSizeClass} stroke-[2.4]`} aria-hidden="true" />
          <span>Requested</span>
        </>
      ) : (
        <>
          <UserPlus className={`${iconSizeClass} stroke-[2]`} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export const DiscoverCommunitySection: React.FC = () => {
  const allOpportunities = useAllOpportunities();
  const userProfile = useWorkspaceStore((state) => state.userProfile);
  const direction = 'matchmaker-deck' as CommunityDirectionId;
  const leftDirection = 'chowdeck-ledger' as MatchmakerLeftDirectionId;
  const leftHeaderNameId = 'teams-that-need-you';
  const bannerPaletteId = 'ink-gold';
  const seatBadgeStyle = 'mono-ratio' as LedgerSeatBadgeId;
  const dossierMetaStyle = 'bracket_code' as DossierMetaStyleId;
  const [footerLayoutVariant, setFooterLayoutVariant] =
    useState<DossierFooterVariantId>('two_cell_stamp');
  const [requestedIds, setRequestedIds] = useState<Record<string, boolean>>({});
  const [postedSeats, setPostedSeats] = useState<CommunityBuilderPerson[]>([]);
  const [isPostOpen, setIsPostOpen] = useState(false);
  const [postOppId, setPostOppId] = useState<string>(() => allOpportunities[0]?.id ?? '');
  const [postTeamName, setPostTeamName] = useState('');
  const [postRole, setPostRole] = useState('Product Designer');
  const [postPitch, setPostPitch] = useState('');
  const [activePersonId, setActivePersonId] = useState<string>(COMMUNITY_PEOPLE[0].id);
  const [selectedRosterKey, setSelectedRosterKey] = useState<string | null>(null);
  const [hoveredRosterKey, setHoveredRosterKey] = useState<string | null>(null);
  const [craftFilter, setCraftFilter] = useState<'all' | 'design' | 'frontend' | 'systems'>('all');
  const [dockExpanded, setDockExpanded] = useState(true);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  // Draggable dock state
  const [dockOffset, setDockOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const maxX = Math.max(120, window.innerWidth * 0.42);
      const minY = -(window.innerHeight - 140);
      setDockOffset({
        x: Math.max(-maxX, Math.min(maxX, d.origX + (e.clientX - d.startX))),
        y: Math.max(minY, Math.min(0, d.origY + (e.clientY - d.startY))),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const clampedDock = useMemo(() => {
    if (typeof window === 'undefined') return dockOffset;
    const maxX = Math.max(120, window.innerWidth * 0.42);
    const minY = -(window.innerHeight - 140);
    return {
      x: Math.max(-maxX, Math.min(maxX, dockOffset.x)),
      y: Math.max(minY, Math.min(0, dockOffset.y)),
    };
  }, [dockOffset]);

  const peopleList = useMemo(
    () => [...postedSeats, ...COMMUNITY_PEOPLE],
    [postedSeats]
  );

  const handlePublishSeat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRole = postRole.trim() || 'Co-Builder';
    const trimmedPitch = postPitch.trim();
    if (!trimmedPitch) {
      toast.error('Add a short 1-line note about what you are building.');
      return;
    }
    const targetOpp =
      allOpportunities.find((o) => o.id === postOppId) ?? allOpportunities[0];
    const craftBucket: 'design' | 'frontend' | 'systems' = /design|ui|ux|pitch/i.test(
      trimmedRole
    )
      ? 'design'
      : /front|mobile|react|motion/i.test(trimmedRole)
        ? 'frontend'
        : 'systems';

    const created: CommunityBuilderPerson = {
      id: `builder-custom-${Date.now()}`,
      teamName: postTeamName.trim() || `${userProfile.name.split(' ')[0]}'s Team`,
      vectorIndex: 0,
      name: userProfile.name,
      handle: userProfile.handle,
      city: 'Your Squad',
      role: userProfile.roleTitle,
      craftBucket,
      avatarUrl: userProfile.avatarUrl,
      verifiedWins: 1,
      projectName: targetOpp ? `${targetOpp.title} Build` : 'Sprint Prototype',
      quote: trimmedPitch,
      lookingFor: trimmedRole,
      opportunityId: targetOpp?.id ?? 'custom',
      opportunitySlug: targetOpp?.slug ?? 'discover',
      opportunityTitle: targetOpp?.title ?? 'Upcoming Sprint',
      seatsFilled: 1,
      seatsTotal: 3,
      stack: ['TypeScript', 'React'],
      coBuilders: [],
      availabilityLabel: 'Online now',
    };

    setPostedSeats((prev) => [created, ...prev]);
    setActivePersonId(created.id);
    setPostTeamName('');
    setPostPitch('');
    setIsPostOpen(false);
    toast.success('Open seat published to Squads', {
      description: `Looking for ${trimmedRole}${targetOpp ? ` · ${targetOpp.title}` : ''}`,
    });
  };

  const deadlineMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const person of peopleList) {
      const opp = allOpportunities.find((o) => o.id === person.opportunityId);
      if (opp) {
        map[person.id] = getRelativeDeadline(opp.applicationDeadline).label.replace('Closes in ', '');
      }
    }
    return map;
  }, [allOpportunities, peopleList]);

  const handleToggleRequest = (person: CommunityBuilderPerson) => {
    const next = !requestedIds[person.id];
    setRequestedIds((prev) => ({ ...prev, [person.id]: next }));
    if (next) {
      toast.success(`Request sent to ${person.teamName}`, {
        description: `${person.projectName} · Looking for ${person.lookingFor}`,
      });
    } else {
      toast.info(`Withdrew request to ${person.teamName}`);
    }
  };

  const activeNameIndex = MATCHMAKER_HEADER_NAMES.findIndex((n) => n.id === leftHeaderNameId);
  const activeNameMeta = MATCHMAKER_HEADER_NAMES[Math.max(0, activeNameIndex)];

  const activePaletteIndex = MATCHMAKER_BANNER_PALETTES.findIndex(
    (p) => p.id === bannerPaletteId
  );
  const activePaletteMeta = MATCHMAKER_BANNER_PALETTES[Math.max(0, activePaletteIndex)];

  const activeFooterIndex = DOSSIER_FOOTER_DIRECTIONS.findIndex(
    (f) => f.id === footerLayoutVariant
  );
  const activeFooterMeta = DOSSIER_FOOTER_DIRECTIONS[Math.max(0, activeFooterIndex)];
  const stepFooterLayout = (delta: number) => {
    const idx =
      (activeFooterIndex + delta + DOSSIER_FOOTER_DIRECTIONS.length) %
      DOSSIER_FOOTER_DIRECTIONS.length;
    setFooterLayoutVariant(DOSSIER_FOOTER_DIRECTIONS[idx].id);
  };

  const peopleFour = peopleList.slice(0, 4);
  const activeSpotlight =
    peopleList.find((p) => p.id === activePersonId) ?? peopleList[0];
  const filteredByCraft = useMemo(() => {
    if (craftFilter === 'all') return peopleList.slice(0, 4);
    const matched = peopleList.filter((p) => p.craftBucket === craftFilter);
    return matched.length > 0 ? matched : peopleList.slice(0, 3);
  }, [craftFilter, peopleList]);

  const isDarkSurface = direction === 'dark-studio';
  const headingTitle = 'Squads';

  return (
    <section
      data-discover-community
      aria-labelledby="discover-community-heading"
      className={`min-w-0 transition-colors duration-200 ${
        isDarkSurface
          ? 'rounded-[28px] bg-[#09090B] text-white p-6 sm:p-8 lg:p-10 space-y-7'
          : 'space-y-6'
      }`}
    >
      {/* Unified Editorial Header harmonized with Picks & Spaces */}
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center gap-x-6 lg:gap-x-10 gap-y-3.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <div className="inline-flex items-center gap-3.5 sm:gap-5">
            <h2
              id="discover-community-heading"
              className={`text-[40px] sm:text-[60px] lg:text-[62px] xl:text-[80px] font-extrabold tracking-[-0.035em] leading-[0.95] ${
                isDarkSurface ? 'text-white' : 'text-[#09090B]'
              }`}
            >
              <span className="block whitespace-nowrap">{headingTitle}</span>
            </h2>

            {/* Bespoke Rally Vector Crew Cluster beside Title */}
            <div
              className="flex items-center -space-x-2 sm:-space-x-2.5 pt-0.5"
              aria-hidden="true"
            >
              {[0, 1, 2, 4].map((vecIdx, i) => (
                <div
                  key={vecIdx}
                  style={{ zIndex: 4 - i }}
                  className={`rounded-full overflow-hidden ring-[2.5px] w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 ${
                    isDarkSurface
                      ? 'ring-[#09090B] border border-white/25'
                      : 'ring-white border-[1.5px] border-[#09090B]'
                  }`}
                >
                  <CrewMemberVector index={vecIdx} className="w-full h-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sm:col-start-1 sm:row-start-2">
          <button
            type="button"
            onClick={() => setIsPostOpen(true)}
            className={`group inline-flex items-center gap-1.5 py-0.5 pe-1.5 text-left text-xs sm:text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-none cursor-pointer ${
              isDarkSurface
                ? 'text-[#EC563B] hover:text-white focus-visible:text-white'
                : 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9] hover:underline focus-visible:underline underline-offset-4 decoration-2'
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-110"
            >
              <UserPlus className="w-3.5 h-3.5 stroke-[2.15]" />
            </span>
            <span className="sm:whitespace-nowrap">
              Fill open seats or join a squad
            </span>
            <ArrowRight
              aria-hidden="true"
              className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 shrink-0"
            />
          </button>
        </div>

        <div className="sm:col-start-2 sm:row-start-1 sm:self-center grid grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-[304px] sm:max-w-none sm:w-[304px] lg:w-[324px] xl:w-[356px] shrink-0">
          <Link
            to="/winners"
            className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors ${
              isDarkSurface
                ? 'border-[2px] sm:border-[2.5px] border-white/25 bg-white/10 text-white hover:bg-white hover:text-[#09090B]'
                : 'border-[2px] sm:border-[2.5px] border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]'
            }`}
          >
            <Award className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.25] shrink-0" aria-hidden="true" />
            <span>Winners ({MOCK_WINNERS.length})</span>
          </Link>
          <Link
            to="/saved"
            className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors group/find ${
              isDarkSurface
                ? 'bg-[#EC563B] border-[2px] sm:border-[2.5px] border-[#EC563B] text-white hover:bg-[#D94329]'
                : 'border-[2px] sm:border-[2.5px] border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]'
            }`}
          >
            <span>My squad</span>
            <ArrowRight
              aria-hidden="true"
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.25] shrink-0 transition-transform duration-150 group-hover/find:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* 01 · Portrait Bento */}
      {direction === 'portrait-bento' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {peopleFour.map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-white border-[1.75px] border-[#09090B] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#F4F4F6] overflow-hidden border-b-[1.5px] border-[#09090B]">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-full h-full rounded-none text-2xl"
                  />
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#09090B] px-2.5 py-0.5 text-[10.5px] font-bold text-[#09090B]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    <span>{person.availabilityLabel}</span>
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-full bg-[#09090B] text-white px-2.5 py-0.5 text-[10.5px] font-semibold">
                    {person.verifiedWins} wins
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#09090B] tracking-tight truncate">
                      {person.name}
                    </h3>
                    <p className="text-[12px] font-medium text-[#52525B] truncate">
                      {person.role}
                    </p>
                  </div>

                  <div className="pt-1 border-t border-[#E4E4E7] flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="text-[#71717A]">Needs</span>
                    <span className="font-bold text-[#09090B] truncate">{person.lookingFor}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                <Link
                  to={`/opportunities/${person.opportunitySlug}`}
                  className="text-[11px] font-semibold text-[#2755E0] hover:underline truncate"
                >
                  {person.opportunityTitle}
                </Link>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 02 · People Directory (Horizontal Human Rows) */}
      {direction === 'human-roster' && (
        <div className="rounded-2xl border-[1.75px] border-[#09090B] bg-white divide-y divide-[#E4E4E7] overflow-hidden">
          {peopleList.slice(0, 5).map((person) => (
            <div
              key={person.id}
              className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFAFB] transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <PersonPhoto
                  src={person.avatarUrl}
                  name={person.name}
                  className="w-14 h-14 rounded-xl border border-[#09090B]/20 text-base"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[15px] font-bold text-[#09090B]">{person.name}</h3>
                    <span className="text-[11.5px] font-mono text-[#71717A]">{person.handle}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#52525B]">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {person.city}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#52525B] truncate">
                    {person.role} · Building <span className="font-semibold text-[#09090B]">{person.projectName}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:justify-end shrink-0">
                <span className="rounded-full border border-[#09090B]/20 bg-[#FAFAFB] px-3 py-1 text-[11.5px] font-semibold text-[#09090B]">
                  + {person.lookingFor}
                </span>
                <Link
                  to={`/opportunities/${person.opportunitySlug}`}
                  className="text-[11.5px] font-semibold text-[#2755E0] hover:underline"
                >
                  {person.opportunityTitle}
                </Link>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 03 · Squad Showcase (Big Portraits Side-by-Side) */}
      {direction === 'squad-stage' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {peopleList.slice(0, 3).map((person) => {
            const members = [
              { name: person.name, role: person.role, avatarUrl: person.avatarUrl },
              ...person.coBuilders,
            ];
            return (
              <article
                key={person.id}
                className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/opportunities/${person.opportunitySlug}`}
                      className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2755E0] hover:underline truncate"
                    >
                      {person.opportunityTitle}
                    </Link>
                    <span className="text-[11px] font-mono font-bold text-[#09090B]">
                      {person.seatsFilled}/{person.seatsTotal} builders
                    </span>
                  </div>

                  {/* People at full prominence */}
                  <div className="grid grid-cols-2 gap-3">
                    {members.slice(0, 2).map((m) => (
                      <div key={m.name} className="space-y-1.5 min-w-0">
                        <PersonPhoto
                          src={m.avatarUrl}
                          name={m.name}
                          className="w-full aspect-square rounded-xl border border-[#09090B]"
                        />
                        <p className="text-[12.5px] font-bold text-[#09090B] truncate">{m.name}</p>
                        <p className="text-[11px] text-[#52525B] truncate">{m.role}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-[12.5px] text-[#52525B] leading-relaxed line-clamp-2">
                    “{person.quote}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Open seat
                    </span>
                    <span className="block text-[12.5px] font-bold text-[#09090B] truncate">
                      {person.lookingFor}
                    </span>
                  </div>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    label="Claim seat"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 04 · Feature + Roster (Asymmetric Magazine Spread) */}
      {direction === 'editorial-spread' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <article className="lg:col-span-7 rounded-2xl bg-[#09090B] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <PersonPhoto
                src={activeSpotlight.avatarUrl}
                name={activeSpotlight.name}
                className="w-28 h-28 sm:w-36 sm:h-40 rounded-2xl border-2 border-white/20 text-3xl"
              />
              <div className="space-y-3 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded-full bg-[#2755E0] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {activeSpotlight.availabilityLabel}
                  </span>
                  <span className="text-xs font-mono text-white/60">
                    {activeSpotlight.city} · {activeSpotlight.verifiedWins} wins
                  </span>
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {activeSpotlight.name}
                  </h3>
                  <p className="text-sm text-white/75">{activeSpotlight.role}</p>
                </div>
                <p className="text-sm text-white/85 leading-relaxed">
                  “{activeSpotlight.quote}”
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-widest text-white/50">
                  Teaming up for · {activeSpotlight.opportunityTitle}
                </span>
                <span className="text-sm font-bold text-white">
                  Seeking: {activeSpotlight.lookingFor}
                </span>
              </div>
              <JoinCtaButton
                person={activeSpotlight}
                requested={Boolean(requestedIds[activeSpotlight.id])}
                onToggle={handleToggleRequest}
                variant="dark-coral"
                label={`Join ${activeSpotlight.name.split(' ')[0]}`}
              />
            </div>
          </article>

          <div className="lg:col-span-5 rounded-2xl border-[1.75px] border-[#09090B] bg-white divide-y divide-[#E4E4E7] flex flex-col justify-between overflow-hidden">
            {peopleList.slice(0, 4).map((person) => {
              const selected = person.id === activeSpotlight.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => setActivePersonId(person.id)}
                  className={`w-full text-left p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selected ? 'bg-[#F4F4F5]' : 'hover:bg-[#FAFAFB]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <PersonPhoto
                      src={person.avatarUrl}
                      name={person.name}
                      className="w-12 h-12 rounded-xl border border-[#09090B]/20 text-sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#09090B] truncate">{person.name}</p>
                      <p className="text-xs text-[#52525B] truncate">Needs: {person.lookingFor}</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-[#2755E0]' : 'text-[#71717A]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 05 · Maker Pinboard */}
      {direction === 'polaroid-pinboard' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          {peopleFour.map((person, idx) => {
            const tiltClass =
              idx % 2 === 0 ? 'lg:-rotate-[0.75deg] hover:rotate-0' : 'lg:rotate-[0.75deg] hover:rotate-0';
            return (
              <article
                key={person.id}
                className={`rounded-xl bg-white border-[1.75px] border-[#09090B] p-3.5 shadow-[4px_4px_0_#09090B] transition-transform duration-150 ${tiltClass} flex flex-col justify-between gap-3.5`}
              >
                <div className="space-y-3">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#09090B]">
                    <PersonPhoto
                      src={person.avatarUrl}
                      name={person.name}
                      className="w-full h-full rounded-none text-2xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-extrabold text-[#09090B] truncate">
                        {person.name}
                      </h3>
                      <span className="text-[10.5px] font-mono text-[#71717A] shrink-0">
                        {person.city.split(' · ')[0]}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#52525B] line-clamp-2">{person.quote}</p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-dashed border-[#09090B]/30 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#09090B] truncate">
                    + {person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    variant="white"
                    label="Connect"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 06 · Craft Columns (Role-Based Lanes) */}
      {direction === 'role-lanes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                key: 'design' as const,
                title: 'Product, Design & Pitch',
                accent: 'border-[#EC563B]',
                people: peopleList.filter((p) => p.craftBucket === 'design'),
              },
              {
                key: 'frontend' as const,
                title: 'Frontend & Mobile Apps',
                accent: 'border-[#2755E0]',
                people: peopleList.filter((p) => p.craftBucket === 'frontend' || p.id === 'builder-team-solpay'),
              },
              {
                key: 'systems' as const,
                title: 'Systems, AI & Contracts',
                accent: 'border-[#09090B]',
                people: peopleList.filter((p) => p.craftBucket === 'systems').slice(0, 2),
              },
            ] as const
          ).map((lane) => (
            <div
              key={lane.key}
              className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-4 space-y-3"
            >
              <div className={`pb-2.5 border-b-2 ${lane.accent} flex items-center justify-between`}>
                <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-[#09090B]">
                  {lane.title}
                </h3>
                <span className="text-[11px] font-mono font-bold text-[#71717A]">
                  {lane.people.length}
                </span>
              </div>

              <div className="space-y-3">
                {lane.people.map((person) => (
                  <div
                    key={person.id}
                    className="rounded-xl border border-[#E4E4E7] p-3 space-y-2.5 hover:border-[#09090B] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <PersonPhoto
                        src={person.avatarUrl}
                        name={person.name}
                        className="w-11 h-11 rounded-full"
                      />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-bold text-[#09090B] truncate">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-[#52525B] truncate">{person.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#52525B] truncate">
                        Needs {person.lookingFor}
                      </span>
                      <JoinCtaButton
                        person={person}
                        requested={Boolean(requestedIds[person.id])}
                        onToggle={handleToggleRequest}
                        variant="link"
                        label="Team up"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 07 · Matchmaker Inspector (Left Team-Space Collaboration Controls + Right Large Roster Dossier) */}
      {direction === 'matchmaker-deck' && (
        <div className="rounded-none border-0 shadow-[0_2px_14px_rgba(9,9,11,0.06)] bg-white grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          <MatchmakerLeftPane
            leftDirection={leftDirection}
            headerLabel={activeNameMeta.label}
            bannerPalette={activePaletteMeta}
            seatBadgeStyle={seatBadgeStyle}
            teams={peopleList}
            activeTeamId={activeSpotlight.id}
            onSelectTeam={setActivePersonId}
            onOpenPostTeam={() => setIsPostOpen(true)}
          />

          {/* Right big column: crisp Chowdeck-spaced member roster + open seat ledger */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:px-8 lg:pt-6 lg:pb-8 flex flex-col justify-between gap-5 bg-white">
            {/* Compact Dossier Header */}
            <div className="flex flex-col items-start gap-2.5">
              <div className="flex items-start gap-4 w-full min-w-0">
                <PersonPhoto
                  src={activeSpotlight.avatarUrl}
                  name={activeSpotlight.name}
                  className="w-16 h-16 rounded-xl border-0 text-xl"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#09090B] tracking-tight">
                      {activeSpotlight.teamName}
                    </h3>

                    {dossierMetaStyle === 'editorial_rule' && (
                      <div className="inline-flex items-center gap-2.5 text-[14px] text-[#52525B] flex-wrap">
                        <span>
                          Building{' '}
                          <span className="font-semibold text-[#09090B]">
                            {activeSpotlight.projectName}
                          </span>
                        </span>
                        <span aria-hidden="true" className="text-[#D4D4D8]">
                          |
                        </span>
                        <Link
                          to="/winners"
                          aria-label={`View ${activeSpotlight.verifiedWins} verified wins on Winners`}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:underline underline-offset-4 transition-colors cursor-pointer"
                        >
                          <Award
                            className="w-4 h-4 text-[#09090B]"
                            aria-hidden="true"
                          />
                          <span>{activeSpotlight.verifiedWins} wins</span>
                        </Link>
                      </div>
                    )}

                    {dossierMetaStyle === 'split_stamp' && (
                      <div className="inline-flex items-stretch border-[1.5px] border-[#09090B] text-[13px] leading-none">
                        <span className="px-3 py-1.5 bg-white text-[#09090B] font-semibold">
                          {activeSpotlight.projectName}
                        </span>
                        <span className="px-2.5 py-1.5 bg-[#09090B] text-white font-mono font-bold uppercase tracking-wider inline-flex items-center">
                          {activeSpotlight.verifiedWins} wins
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'square_tags' && (
                      <div className="inline-flex items-center gap-3.5 sm:gap-4 flex-wrap">
                        <span className="bg-[#F4F4F6] text-[#09090B] px-2.5 py-1.5 text-[13px] font-semibold leading-none">
                          Building {activeSpotlight.projectName}
                        </span>
                        <span className="bg-[#09090B] text-white px-2.5 py-1.5 text-[13px] font-mono font-bold leading-none">
                          {activeSpotlight.verifiedWins} wins
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'mono_spec' && (
                      <div className="inline-flex items-center gap-3.5 sm:gap-4 flex-wrap font-mono text-[13px]">
                        <span className="uppercase tracking-[0.06em] text-[#52525B]">
                          Build // <strong className="text-[#09090B]">{activeSpotlight.projectName}</strong>
                        </span>
                        <span className="border-[1.5px] border-[#09090B] px-2 py-1 text-[12px] font-bold text-[#09090B] uppercase leading-none">
                          {String(activeSpotlight.verifiedWins).padStart(2, '0')}× wins
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'ink_index' && (
                      <div className="inline-flex items-center gap-2.5 border-l-2 border-[#09090B] pl-3 text-[14px]">
                        <span className="font-bold text-[#09090B]">
                          {activeSpotlight.projectName}
                        </span>
                        <span className="text-[#71717A] font-medium">
                          · {activeSpotlight.verifiedWins} hackathon wins
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'ink_lavender' && (
                      <div className="inline-flex items-center gap-3.5 sm:gap-4 flex-wrap">
                        <span className="bg-[#09090B] text-white px-3 py-1.5 text-[13px] font-semibold leading-none">
                          {activeSpotlight.projectName}
                        </span>
                        <span className="bg-[#DECAFF] text-[#18181B] px-3 py-1.5 text-[13px] font-bold leading-none">
                          {activeSpotlight.verifiedWins} wins
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'underbar_ink' && (
                      <div className="inline-flex items-center gap-3.5 sm:gap-4 flex-wrap">
                        <span className="text-[14.5px] font-bold text-[#09090B] border-b-[1.5px] border-[#09090B] pb-0.5 leading-tight">
                          {activeSpotlight.projectName}
                        </span>
                        <span className="bg-[#09090B] text-white px-2 py-1 text-[12px] font-mono font-bold leading-none">
                          {activeSpotlight.verifiedWins}W
                        </span>
                      </div>
                    )}

                    {dossierMetaStyle === 'bracket_code' && (
                      <div className="inline-flex items-center gap-4 sm:gap-5 flex-wrap">
                        <span className="font-mono text-[13.5px] font-semibold text-[#09090B]">
                          [ {activeSpotlight.projectName} ]
                        </span>
                        <Link
                          to="/winners"
                          aria-label={`View ${activeSpotlight.verifiedWins} verified wins on Winners`}
                          className="inline-flex items-center gap-1.5 border-[1.5px] border-[#09090B]/30 hover:border-[#09090B] hover:bg-[#FAFAFB] px-2.5 py-1 text-[12.5px] font-semibold text-[#09090B] leading-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30"
                        >
                          <Award
                            className="w-3.5 h-3.5 text-[#09090B]"
                            aria-hidden="true"
                          />
                          <span>{activeSpotlight.verifiedWins} wins</span>
                        </Link>
                      </div>
                    )}

                    {dossierMetaStyle === 'inverted_dot' && (
                      <div className="inline-flex items-center gap-3.5 sm:gap-4 flex-wrap text-[14px]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#09090B]">
                          <span aria-hidden="true" className="w-2 h-2 bg-[#09090B]" />
                          <span>{activeSpotlight.projectName}</span>
                        </span>
                        <span className="border-[1.5px] border-[#09090B] px-2.5 py-1 text-[12.5px] font-bold text-[#09090B] leading-none">
                          {activeSpotlight.verifiedWins} wins
                        </span>
                      </div>
                    )}
                  </div>

                  {dossierMetaStyle === 'quiet_byline' && (
                    <p className="text-[13.5px] font-medium text-[#52525B]">
                      Shipping{' '}
                      <span className="font-semibold text-[#09090B]">
                        {activeSpotlight.projectName}
                      </span>{' '}
                      · {activeSpotlight.verifiedWins} hackathon wins
                    </p>
                  )}

                  <p className="text-xs sm:text-[13px] text-[#52525B] line-clamp-2 max-w-xl leading-relaxed">
                    “{activeSpotlight.quote}”
                  </p>
                </div>
              </div>

              <JoinCtaButton
                person={activeSpotlight}
                requested={Boolean(requestedIds[activeSpotlight.id])}
                onToggle={handleToggleRequest}
                label="Ask to join"
                size="lg"
              />
            </div>

            {/* Spaced Editorial Roster Rows (Femi | ANYWORK | [icons]) */}
            <div className="border-t border-[#E4E4E7]">
              {(() => {
                const rosterRows = [
                  {
                    key: activeSpotlight.id,
                    displayName: activeSpotlight.name.split(' ')[0],
                    craftLabel: activeSpotlight.role,
                    isOpenSeat: false,
                    handle: activeSpotlight.handle,
                  },
                  ...activeSpotlight.coBuilders.map((c) => ({
                    key: `${activeSpotlight.id}-${c.name}`,
                    displayName: c.name.split(' ')[0],
                    craftLabel: c.role,
                    isOpenSeat: false,
                    handle: `@${c.name.toLowerCase().replace(/\s+/g, '')}`,
                  })),
                  {
                    key: `${activeSpotlight.id}-open`,
                    displayName: '+ You',
                    craftLabel: `OPEN SEAT · ${activeSpotlight.seatsFilled}/${activeSpotlight.seatsTotal} FILLED`,
                    isOpenSeat: true,
                    handle: '',
                  },
                ];
                const memberRows = rosterRows.filter((r) => !r.isOpenSeat);
                const resolvedSelectedKey =
                  selectedRosterKey && memberRows.some((r) => r.key === selectedRosterKey)
                    ? selectedRosterKey
                    : null;
                const activeRosterKey = hoveredRosterKey ?? resolvedSelectedKey;

                return rosterRows.map((row) => {
                  const isHighlighted = !row.isOpenSeat && row.key === activeRosterKey;
                  return (
                    <div
                      key={row.key}
                      onMouseEnter={() => {
                        if (!row.isOpenSeat) setHoveredRosterKey(row.key);
                      }}
                      onMouseLeave={() => {
                        if (!row.isOpenSeat) {
                          setHoveredRosterKey((prev) => (prev === row.key ? null : prev));
                        }
                      }}
                      onClick={() => {
                        if (!row.isOpenSeat) setSelectedRosterKey(row.key);
                      }}
                      className={`py-4 sm:py-5 grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_88px] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_124px] items-center gap-3 sm:gap-5 border-b transition-colors ${
                        !row.isOpenSeat ? 'cursor-pointer' : ''
                      } ${
                        isHighlighted
                          ? 'border-[#FACC15]'
                          : 'border-[#E4E4E7] last:border-b-0 hover:border-[#09090B]/40'
                      }`}
                    >
                      {row.isOpenSeat ? (
                        <button
                          type="button"
                          onClick={() => handleToggleRequest(activeSpotlight)}
                          aria-label={`Request open seat for ${activeSpotlight.teamName}`}
                          className="text-left text-[21px] sm:text-[26px] font-medium tracking-[-0.025em] truncate text-[#2755E0] hover:underline underline-offset-4 decoration-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2755E0]/40 rounded-sm"
                        >
                          {row.displayName}
                        </button>
                      ) : (
                        <a
                          href={`https://x.com/${row.handle.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => setSelectedRosterKey(row.key)}
                          aria-label={`Open ${row.displayName} profile (${row.handle})`}
                          className={`text-[21px] sm:text-[26px] font-medium tracking-[-0.025em] truncate hover:underline underline-offset-4 decoration-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]/30 rounded-sm ${
                            isHighlighted ? 'text-[#EAB308]' : 'text-[#09090B]'
                          }`}
                        >
                          {row.displayName}
                        </a>
                      )}

                      <span
                        className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] truncate transition-colors ${
                          isHighlighted ? 'text-[#EAB308]' : 'text-[#18181B]'
                        }`}
                      >
                        {row.craftLabel}
                      </span>

                      {row.isOpenSeat ? (
                        <button
                          type="button"
                          onClick={() => handleToggleRequest(activeSpotlight)}
                          aria-label={`Request open seat for ${activeSpotlight.teamName}`}
                          className={`justify-self-end h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-[11px] font-bold border transition-all cursor-pointer shrink-0 ${
                            requestedIds[activeSpotlight.id]
                              ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                              : 'bg-white border-[#E4E4E7] hover:border-[#09090B] hover:bg-[#09090B] hover:text-white text-[#09090B]'
                          }`}
                        >
                          {requestedIds[activeSpotlight.id] ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Sent</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Claim</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="justify-self-end flex items-center gap-2 shrink-0">
                          <a
                            href={`https://x.com/${row.handle.replace(/^@/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setSelectedRosterKey(row.key)}
                            aria-label={`${row.displayName} X profile`}
                            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center border transition-colors ${
                              isHighlighted
                                ? 'bg-[#FACC15] border-[#FACC15] text-[#09090B] hover:bg-[#EAB308]'
                                : 'bg-white border-[#E4E4E7] text-[#09090B]'
                            }`}
                          >
                            <Twitter size={14} />
                          </a>
                          <a
                            href="https://github.com"
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setSelectedRosterKey(row.key)}
                            aria-label={`${row.displayName} GitHub`}
                            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center border transition-colors ${
                              isHighlighted
                                ? 'bg-[#FACC15] border-[#FACC15] text-[#09090B] hover:bg-[#EAB308]'
                                : 'bg-white border-[#E4E4E7] text-[#09090B]'
                            }`}
                          >
                            <Github size={14} />
                          </a>
                          <a
                            href="https://linkedin.com"
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setSelectedRosterKey(row.key)}
                            aria-label={`${row.displayName} LinkedIn`}
                            className={`hidden sm:inline-flex w-9 h-9 rounded-lg items-center justify-center border transition-colors ${
                              isHighlighted
                                ? 'bg-[#FACC15] border-[#FACC15] text-[#09090B] hover:bg-[#EAB308]'
                                : 'bg-white border-[#E4E4E7] text-[#09090B]'
                            }`}
                          >
                            <Linkedin size={14} />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            {/* Clean Footer Metadata: Role above the dividing line, Sprint link beneath */}
            <div className="space-y-3">
              {/* Role section above the separating line */}
              <div className="border-b border-[#E4E4E7] pb-3.5">
                {footerLayoutVariant === 'split_ledger' && (
                  <div className="inline-flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                      Role needed
                    </span>
                    <span className="text-[13px] font-bold text-[#09090B]">
                      {activeSpotlight.lookingFor}
                    </span>
                  </div>
                )}

                {footerLayoutVariant === 'bracket_match' && (
                  <span className="inline-block font-mono text-[12.5px] font-semibold text-[#09090B]">
                    [ Role: {activeSpotlight.lookingFor} ]
                  </span>
                )}

                {footerLayoutVariant === 'two_cell_stamp' && (
                  <div className="w-full flex items-stretch border-[1.5px] border-[#09090B] text-[12px] sm:text-[12.5px] leading-none">
                    <span className="px-3.5 py-2.5 bg-[#09090B] text-white font-mono font-bold uppercase tracking-wider shrink-0 flex items-center">
                      Role needed
                    </span>
                    <span className="flex-1 px-3.5 py-2.5 bg-white text-[#09090B] font-semibold flex items-center justify-center text-center">
                      {activeSpotlight.lookingFor}
                    </span>
                  </div>
                )}

                {footerLayoutVariant === 'stacked_columns' && (
                  <div className="space-y-0.5 min-w-0">
                    <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                      Role needed
                    </span>
                    <span className="block text-[13.5px] font-bold text-[#09090B] truncate">
                      {activeSpotlight.lookingFor}
                    </span>
                  </div>
                )}

                {footerLayoutVariant === 'editorial_sentence' && (
                  <p className="text-[13px] text-[#52525B]">
                    Seeking{' '}
                    <strong className="font-bold text-[#09090B]">
                      {activeSpotlight.lookingFor}
                    </strong>
                  </p>
                )}

                {footerLayoutVariant === 'surface_bar' && (
                  <div className="bg-[#FAFAFB] border border-[#E4E4E7] px-3.5 py-2 inline-flex items-center gap-2 text-[12.5px]">
                    <span aria-hidden="true" className="w-1.5 h-1.5 bg-[#09090B]" />
                    <span className="text-[#52525B] font-medium">Needs:</span>
                    <span className="font-bold text-[#09090B]">{activeSpotlight.lookingFor}</span>
                  </div>
                )}

                {footerLayoutVariant === 'twin_chips' && (
                  <span className="inline-block bg-white border-[1.5px] border-[#09090B]/25 px-3 py-1.5 text-[12px] font-semibold text-[#09090B] leading-none">
                    Need · {activeSpotlight.lookingFor}
                  </span>
                )}

                {footerLayoutVariant === 'spine_event' && (
                  <div className="border-l-2 border-[#09090B] pl-2.5 flex flex-col gap-0.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                      Role needed
                    </span>
                    <span className="text-[13px] font-bold text-[#09090B]">
                      {activeSpotlight.lookingFor}
                    </span>
                  </div>
                )}

                {footerLayoutVariant === 'mono_pair' && (
                  <span className="block font-mono text-[11.5px] uppercase tracking-[0.06em] text-[#52525B]">
                    Role //{' '}
                    <strong className="font-bold text-[#09090B]">
                      {activeSpotlight.lookingFor}
                    </strong>
                  </span>
                )}

                {footerLayoutVariant === 'compact_kv' && (
                  <span className="block text-[12.5px] text-[#52525B]">
                    Seeking <span className="font-bold text-[#09090B]">{activeSpotlight.lookingFor}</span>
                  </span>
                )}
              </div>

              {/* Event / Sprint link beneath the separating line */}
              <div
                className={`flex flex-wrap items-center gap-3 ${
                  footerLayoutVariant === 'split_ledger' ||
                  footerLayoutVariant === 'stacked_columns'
                    ? 'justify-between'
                    : footerLayoutVariant === 'two_cell_stamp'
                      ? 'justify-center'
                      : 'justify-end'
                }`}
              >
                {(footerLayoutVariant === 'split_ledger' ||
                  footerLayoutVariant === 'stacked_columns') && (
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                    {footerLayoutVariant === 'split_ledger' ? 'Sprint' : 'Event'}
                  </span>
                )}

                {footerLayoutVariant === 'two_cell_stamp' ? (
                  <Link
                    to={`/opportunities/${activeSpotlight.opportunitySlug}`}
                    className="group/event inline-flex items-center justify-center gap-2 text-[19px] sm:text-[22px] font-bold tracking-tight text-[#2755E0] hover:text-[#1D4ED8] hover:underline underline-offset-4 decoration-2 transition-colors"
                  >
                    <span>{activeSpotlight.opportunityTitle}</span>
                    <ArrowUpRight
                      className="w-5 h-5 stroke-[2.25] shrink-0 transition-transform duration-150 group-hover/event:translate-x-0.5 group-hover/event:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ) : footerLayoutVariant === 'mono_pair' ? (
                  <Link
                    to={`/opportunities/${activeSpotlight.opportunitySlug}`}
                    className="inline-flex items-center gap-1.5 border-[1.5px] border-[#09090B]/30 hover:border-[#09090B] hover:bg-[#FAFAFB] px-2.5 py-1.5 text-[12px] font-semibold text-[#09090B] leading-none transition-colors"
                  >
                    <span>{activeSpotlight.opportunityTitle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : footerLayoutVariant === 'twin_chips' ? (
                  <Link
                    to={`/opportunities/${activeSpotlight.opportunitySlug}`}
                    className="inline-flex items-center gap-1.5 bg-[#09090B] hover:bg-[#27272A] text-white px-3 py-1.5 text-[12px] font-semibold leading-none transition-colors"
                  >
                    <span>{activeSpotlight.opportunityTitle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : footerLayoutVariant === 'compact_kv' ? (
                  <Link
                    to={`/opportunities/${activeSpotlight.opportunitySlug}`}
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#09090B] hover:underline underline-offset-4 decoration-2"
                  >
                    <span>{activeSpotlight.opportunityTitle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    to={`/opportunities/${activeSpotlight.opportunitySlug}`}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline underline-offset-4 decoration-2"
                  >
                    <span>{activeSpotlight.opportunityTitle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 08 · Casting Board (Role Call Led by Person) */}
      {direction === 'casting-call' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {peopleList.slice(0, 3).map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10.5px] font-bold uppercase tracking-widest text-[#EC563B]">
                    Needed for {person.opportunityTitle}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#09090B] tracking-tight">
                    {person.lookingFor}
                  </h3>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFB] border border-[#E4E4E7] p-3">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-12 h-12 rounded-full border border-[#09090B]/30"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#09090B] truncate">
                      With {person.name}
                    </p>
                    <p className="text-[11px] text-[#52525B] truncate">
                      {person.role} · {person.verifiedWins} wins
                    </p>
                  </div>
                </div>

                <p className="text-[12.5px] text-[#52525B] leading-relaxed line-clamp-2">
                  “{person.quote}”
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <span className="text-[11px] font-mono text-[#71717A]">
                  {deadlineMap[person.id] ? `${deadlineMap[person.id]} left` : person.city}
                </span>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  label="Claim seat"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 09 · Clean Craft Filter Matrix */}
      {direction === 'skill-matrix' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Builders' },
                { id: 'design', label: 'Design & Pitch' },
                { id: 'frontend', label: 'Frontend & Mobile' },
                { id: 'systems', label: 'Rust, AI & Contracts' },
              ] as const
            ).map((pill) => {
              const active = craftFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setCraftFilter(pill.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#09090B] text-white border-[1.75px] border-[#09090B]'
                      : 'bg-white text-[#09090B] border-[1.75px] border-[#E4E4E7] hover:border-[#09090B]'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredByCraft.map((person) => (
              <article
                key={person.id}
                className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-14 h-14 rounded-2xl border border-[#09090B]/20"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[14.5px] font-bold text-[#09090B] truncate">
                      {person.name}
                    </h3>
                    <p className="text-[11.5px] text-[#52525B] line-clamp-2">{person.role}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                  <span className="text-[11.5px] font-semibold text-[#09090B] truncate">
                    + {person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    variant="white"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 10 · Co-Builder Duos */}
      {direction === 'duo-cards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {peopleList.slice(0, 3).map((person) => {
            const partner = person.coBuilders[0] ?? {
              name: person.lookingFor.split(' / ')[0],
              role: 'Open Co-Builder Seat',
              avatarUrl: '',
            };
            const isPartnerOpen = person.coBuilders.length === 0;
            return (
              <article
                key={person.id}
                className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <PersonPhoto
                      src={person.avatarUrl}
                      name={person.name}
                      className="w-16 h-16 rounded-2xl border border-[#09090B]"
                    />
                    <span className="text-sm font-black text-[#09090B]">+</span>
                    {isPartnerOpen ? (
                      <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-[#09090B] flex items-center justify-center text-xs font-bold text-[#09090B]">
                        YOU
                      </div>
                    ) : (
                      <PersonPhoto
                        src={partner.avatarUrl}
                        name={partner.name}
                        className="w-16 h-16 rounded-2xl border border-[#09090B]"
                      />
                    )}
                  </div>

                  <div>
                    <h3 className="text-[15px] font-extrabold text-[#09090B]">
                      {person.name} {!isPartnerOpen ? `& ${partner.name.split(' ')[0]}` : ''}
                    </h3>
                    <p className="text-[12px] text-[#52525B] line-clamp-2 mt-0.5">
                      {person.quote}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E4E4E7]">
                  <span className="text-[11.5px] font-bold text-[#2755E0] truncate">
                    Need: {person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    label="Join duo"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 11 · Live Pulse Activity Strip + Builder Grid */}
      {direction === 'live-ticker-grid' && (
        <div className="space-y-4">
          <div className="rounded-full border-[1.75px] border-[#09090B] bg-white px-4 py-2 flex items-center gap-4 overflow-x-auto no-scrollbar">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B] shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              Live Community
            </span>
            {peopleList.slice(0, 4).map((person) => (
              <span
                key={person.id}
                className="text-[12px] text-[#52525B] whitespace-nowrap shrink-0"
              >
                <strong className="text-[#09090B]">{person.name.split(' ')[0]}</strong> seeks{' '}
                <strong className="text-[#2755E0]">{person.lookingFor}</strong>
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {peopleFour.map((person) => (
              <article
                key={person.id}
                className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-14 h-14 rounded-full border border-[#09090B]"
                  />
                  <span className="rounded-full border border-[#E4E4E7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#09090B]">
                    {person.availabilityLabel}
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#09090B] truncate">{person.name}</h3>
                  <p className="text-[12px] text-[#52525B] truncate">{person.role}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                  <span className="text-[11px] font-bold text-[#09090B] truncate">
                    +{person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    variant="link"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 12 · Human Portrait Carousel (Echoes Picks Rhythm) */}
      {direction === 'carousel-portraits' && (
        <div className="space-y-3">
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Scroll builders left"
              onClick={() => carouselRef.current?.scrollBy({ left: -340, behavior: 'smooth' })}
              className="w-9 h-9 rounded-full border-[1.75px] border-[#09090B] bg-white text-[#09090B] hover:bg-[#09090B] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll builders right"
              onClick={() => carouselRef.current?.scrollBy({ left: 340, behavior: 'smooth' })}
              className="w-9 h-9 rounded-full border-[1.75px] border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar"
          >
            {peopleList.map((person) => (
              <article
                key={person.id}
                className="min-w-[270px] sm:min-w-[300px] snap-start rounded-2xl bg-white border-[1.75px] border-[#09090B] p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-16 h-16 rounded-2xl border border-[#09090B]"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-extrabold text-[#09090B] truncate">
                      {person.name}
                    </h3>
                    <p className="text-[12px] text-[#52525B] truncate">{person.role}</p>
                    <p className="text-[11px] font-semibold text-[#2755E0] mt-0.5 truncate">
                      {person.opportunityTitle}
                    </p>
                  </div>
                </div>
                <p className="text-[12px] text-[#52525B] line-clamp-2">“{person.quote}”</p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                  <span className="text-[11px] font-bold text-[#09090B] truncate">
                    Needs: {person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 13 · Swiss Ledger */}
      {direction === 'swiss-ledger' && (
        <div className="border-t-2 border-b-2 border-[#09090B] divide-y divide-[#09090B]/20 bg-white">
          <div className="hidden md:grid grid-cols-12 px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#71717A]">
            <div className="col-span-4">Builder</div>
            <div className="col-span-3">Craft &amp; Wins</div>
            <div className="col-span-3">Seeking for Sprint</div>
            <div className="col-span-2 text-right">Connect</div>
          </div>
          {peopleList.slice(0, 5).map((person) => (
            <div
              key={person.id}
              className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 px-3 py-3.5 hover:bg-[#F4F4F5] transition-colors"
            >
              <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                <PersonPhoto
                  src={person.avatarUrl}
                  name={person.name}
                  className="w-11 h-11 rounded-full border border-[#09090B]"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold text-[#09090B] truncate">{person.name}</p>
                  <p className="text-[11.5px] text-[#71717A] truncate">{person.city}</p>
                </div>
              </div>
              <div className="md:col-span-3 min-w-0">
                <p className="text-[12.5px] font-medium text-[#09090B] truncate">{person.role}</p>
                <p className="text-[11px] font-mono text-[#71717A] tabular-nums">
                  {person.verifiedWins} verified wins
                </p>
              </div>
              <div className="md:col-span-3 min-w-0">
                <p className="text-[12.5px] font-bold text-[#2755E0] truncate">
                  + {person.lookingFor}
                </p>
                <p className="text-[11px] text-[#52525B] truncate">{person.opportunityTitle}</p>
              </div>
              <div className="md:col-span-2 flex md:justify-end">
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="white"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 14 · Circle Presence (Sculptural Circular Community) */}
      {direction === 'circle-clusters' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {peopleFour.map((person) => (
            <article
              key={person.id}
              className="rounded-3xl bg-white border border-[#E4E4E7] hover:border-[#09090B] p-6 text-center flex flex-col items-center justify-between gap-4 transition-all hover:shadow-[0_10px_28px_rgba(9,9,11,0.06)]"
            >
              <div className="flex flex-col items-center space-y-3">
                <div className="p-1 rounded-full border-2 border-[#2755E0]">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-24 h-24 rounded-full text-xl"
                  />
                </div>
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#09090B]">{person.name}</h3>
                  <p className="text-[12px] text-[#52525B]">{person.role}</p>
                </div>
                <p className="text-[12px] text-[#52525B] line-clamp-2 leading-relaxed">
                  Needs <strong className="text-[#09090B]">{person.lookingFor}</strong> for{' '}
                  {person.opportunityTitle}
                </p>
              </div>

              <JoinCtaButton
                person={person}
                requested={Boolean(requestedIds[person.id])}
                onToggle={handleToggleRequest}
              />
            </article>
          ))}
        </div>
      )}

      {/* 15 · Builder Voices (Quote-First Human Callouts) */}
      {direction === 'pitch-quotes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {peopleList.slice(0, 3).map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <Sparkles className="w-4 h-4 text-[#2755E0]" aria-hidden="true" />
                <p className="text-[15px] font-semibold text-[#09090B] leading-snug">
                  “{person.quote}”
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-11 h-11 rounded-full border border-[#09090B]"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#09090B] truncate">{person.name}</p>
                    <p className="text-[11px] text-[#52525B] truncate">+{person.lookingFor}</p>
                  </div>
                </div>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="white"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 16 · Cobalt Studio (Matched to Totem #2755E0) */}
      {direction === 'cobalt-studio' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {peopleFour.map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-[#EFF4FF] border-[1.75px] border-[#2755E0] p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="aspect-square rounded-xl overflow-hidden border-[1.5px] border-[#2755E0] bg-white">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-full h-full rounded-none text-2xl"
                  />
                </div>
                <div>
                  <h3 className="text-[15.5px] font-extrabold text-[#09090B] truncate">
                    {person.name}
                  </h3>
                  <p className="text-[12px] text-[#1E3A8A] truncate">{person.role}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#2755E0]/20 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#09090B] truncate">
                  Needs {person.lookingFor}
                </span>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="cobalt"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 17 · Midnight Gallery (Dark Studio) */}
      {direction === 'dark-studio' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {peopleFour.map((person) => (
            <article
              key={person.id}
              className="rounded-2xl bg-[#141417] border border-white/15 p-4 flex flex-col justify-between gap-4 hover:border-white/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-full h-full rounded-none text-2xl"
                  />
                </div>
                <div>
                  <h3 className="text-[15.5px] font-bold text-white truncate">{person.name}</h3>
                  <p className="text-[12px] text-white/65 truncate">{person.role}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white/80 truncate">
                  +{person.lookingFor}
                </span>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="dark-coral"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 18 · Newsprint Editorial */}
      {direction === 'monochrome-press' && (
        <div className="grid grid-cols-1 md:grid-cols-3 border-[1.75px] border-[#09090B] bg-white divide-y md:divide-y-0 md:divide-x divide-[#09090B]">
          {peopleList.slice(0, 3).map((person) => (
            <article key={person.id} className="p-5 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-widest text-[#52525B] border-b border-[#09090B]/20 pb-2">
                  <span>{person.city}</span>
                  <span>{person.verifiedWins} WINS</span>
                </div>
                <div className="aspect-[16/10] overflow-hidden border border-[#09090B]">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    grayscale
                    className="w-full h-full rounded-none text-xl"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#09090B] tracking-tight">
                    {person.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#52525B] mt-0.5">{person.role}</p>
                  <p className="text-xs text-[#09090B]/80 leading-relaxed mt-2 line-clamp-2">
                    {person.quote}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#09090B]/20 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#09090B] truncate">
                  Need: {person.lookingFor}
                </span>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="link"
                  label="Reach out"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 19 · Pure Faces (Minimal Portraits & Names Only) */}
      {direction === 'minimal-faces' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {peopleFour.map((person) => (
            <article key={person.id} className="group space-y-2.5">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border-[1.75px] border-[#09090B] bg-[#F4F4F6]">
                <PersonPhoto
                  src={person.avatarUrl}
                  name={person.name}
                  className="w-full h-full rounded-none text-2xl transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-extrabold text-[#09090B] truncate">
                    {person.name}
                  </h3>
                  <p className="text-[11.5px] text-[#52525B] truncate">+{person.lookingFor}</p>
                </div>
                <JoinCtaButton
                  person={person}
                  requested={Boolean(requestedIds[person.id])}
                  onToggle={handleToggleRequest}
                  variant="white"
                  label="Join"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 20 · People Bento Mosaic */}
      {direction === 'compact-social-wall' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Hero Captain */}
          <article className="lg:col-span-6 rounded-2xl bg-white border-[1.75px] border-[#09090B] p-5 flex flex-col justify-between gap-5">
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <PersonPhoto
                src={peopleList[0].avatarUrl}
                name={peopleList[0].name}
                className="w-24 h-24 rounded-2xl border border-[#09090B] text-xl"
              />
              <div className="space-y-1.5 min-w-0">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#2755E0]">
                  Recruiting now · {peopleList[0].opportunityTitle}
                </span>
                <h3 className="text-xl font-extrabold text-[#09090B]">
                  {peopleList[0].name}
                </h3>
                <p className="text-xs text-[#52525B] leading-relaxed">
                  “{peopleList[0].quote}”
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#E4E4E7]">
              <span className="text-xs font-bold text-[#09090B]">
                Needs: {peopleList[0].lookingFor}
              </span>
              <JoinCtaButton
                person={peopleList[0]}
                requested={Boolean(requestedIds[peopleList[0].id])}
                onToggle={handleToggleRequest}
              />
            </div>
          </article>

          {/* Right 2 builders + Past Winner proof */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {peopleList.slice(1, 3).map((person) => (
              <article
                key={person.id}
                className="rounded-2xl bg-white border-[1.75px] border-[#09090B] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <PersonPhoto
                    src={person.avatarUrl}
                    name={person.name}
                    className="w-12 h-12 rounded-full border border-[#09090B]"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#09090B] truncate">{person.name}</h3>
                    <p className="text-[11px] text-[#52525B] truncate">{person.role}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E4E7]">
                  <span className="text-[11px] font-bold text-[#09090B] truncate">
                    +{person.lookingFor}
                  </span>
                  <JoinCtaButton
                    person={person}
                    requested={Boolean(requestedIds[person.id])}
                    onToggle={handleToggleRequest}
                    variant="link"
                  />
                </div>
              </article>
            ))}

            <Link
              to="/winners"
              className="sm:col-span-2 rounded-2xl bg-[#09090B] text-white p-4 flex items-center justify-between gap-4 hover:bg-[#18181B] transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex -space-x-2 shrink-0">
                  {MOCK_WINNERS.map((w) => (
                    <PersonPhoto
                      key={w.id}
                      src={w.avatarUrl}
                      name={w.name}
                      className="w-9 h-9 rounded-full ring-2 ring-[#09090B] text-[10px]"
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">
                    {MOCK_WINNERS.length} past Rally winners open to advise &amp; co-build
                  </p>
                  <p className="text-[11px] text-white/65 truncate">
                    See shipped demos, repos &amp; judge notes
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Post an Open Seat Modal */}
      {typeof document !== 'undefined' &&
        isPostOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Post an open squad seat"
            className="fixed inset-0 z-[10000] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
          <div className="bg-white text-[#09090B] rounded-2xl border-[1.75px] border-[#09090B] shadow-[0_18px_48px_rgba(9,9,11,0.2)] w-full max-w-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-extrabold tracking-tight">Post an open seat</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPostOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#71717A] hover:text-[#09090B] hover:bg-[#F4F4F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishSeat} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#09090B]">Target sprint</label>
                <select
                  value={postOppId}
                  onChange={(e) => setPostOppId(e.target.value)}
                  className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#09090B] bg-white focus:outline-none focus:border-[#09090B]"
                >
                  {allOpportunities.map((opp) => (
                    <option key={opp.id} value={opp.id}>
                      {opp.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#09090B]">Team name</label>
                <input
                  type="text"
                  value={postTeamName}
                  onChange={(e) => setPostTeamName(e.target.value)}
                  placeholder="e.g. Lagos Node, 0xPay, Midnight Shippers"
                  className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#09090B] focus:outline-none focus:border-[#09090B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#09090B]">Role needed</label>
                <input
                  type="text"
                  value={postRole}
                  onChange={(e) => setPostRole(e.target.value)}
                  placeholder="e.g. Product Designer, Smart Contracts, ML Dev"
                  className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#09090B] focus:outline-none focus:border-[#09090B]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#09090B]">What you have so far</label>
                <textarea
                  rows={2}
                  value={postPitch}
                  onChange={(e) => setPostPitch(e.target.value)}
                  placeholder="Backend API and pitch outline ready — looking for someone to own UI & prototyping."
                  className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#09090B] focus:outline-none focus:border-[#09090B] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPostOpen(false)}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#52525B] hover:bg-[#F4F4F6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#09090B] text-white hover:bg-[#27272A] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Publish seat</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Movable Bottom Visual Control Dock for Footer Layout Directions */}
      {typeof document !== 'undefined' &&
        !isPostOpen &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              bottom: 14,
              left: '50%',
              transform: `translate(calc(-50% + ${clampedDock.x}px), ${clampedDock.y}px)`,
              zIndex: 9999,
            }}
            role="region"
            aria-label="Footer layout visual direction explorer"
            className="flex flex-col gap-2 rounded-2xl bg-[#09090B]/95 backdrop-blur-md border border-white/15 px-3.5 py-2.5 shadow-[0_18px_48px_rgba(9,9,11,0.42)] w-fit max-w-[95vw] text-white select-none"
          >
            {/* Top Bar: Drag handle + Prev/Next + Active rationale + Toggle Grid */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span
                  onPointerDown={(e) => {
                    e.preventDefault();
                    dragRef.current = {
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: clampedDock.x,
                      origY: clampedDock.y,
                    };
                  }}
                  title="Drag to move"
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/60 cursor-grab active:cursor-grabbing shrink-0"
                >
                  <GripVertical className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Footer Layout ({activeFooterMeta.num}/10)</span>
                </span>

                <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-0.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous footer layout direction"
                    onClick={() => stepFooterLayout(-1)}
                    className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-[11.5px] font-bold whitespace-nowrap">
                    {activeFooterMeta.label}
                  </span>
                  <button
                    type="button"
                    aria-label="Next footer layout direction"
                    onClick={() => stepFooterLayout(1)}
                    className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="hidden lg:inline text-[11px] text-white/65 truncate max-w-[300px]">
                  {activeFooterMeta.hint}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDockExpanded((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-semibold cursor-pointer shrink-0"
              >
                {dockExpanded ? 'Hide' : 'Compare 10'}
              </button>
            </div>

            {/* Footer Layout Direction Buttons */}
            {dockExpanded && (
              <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/10 max-w-[920px]">
                {DOSSIER_FOOTER_DIRECTIONS.map((opt) => {
                  const active = footerLayoutVariant === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={`${opt.num} · ${opt.label}: ${opt.hint}`}
                      onClick={() => setFooterLayoutVariant(opt.id)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#09090B] shadow-xs'
                          : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <span className="opacity-55 mr-1 font-mono">{opt.num}</span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </section>
  );
};
