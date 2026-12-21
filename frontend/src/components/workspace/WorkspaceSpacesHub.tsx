import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileText,
  GripHorizontal,
  Lightbulb,
  Lock,
  Plus,
  Presentation,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Opportunity, OpportunityType, WorkspaceRecord } from '../../types';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { inferSpaceScope } from '../../utils/workAssets';

export type SpacesHubDirection =
  | 'clean-launcher'
  | 'pipeline-map'
  | 'editorial-comic'
  | 'command-deck';

export type SpacesBorderWeight = 'thick' | 'thin' | 'soft';

export const SPACES_BORDER_OPTIONS: ReadonlyArray<{
  id: SpacesBorderWeight;
  label: string;
  hint: string;
}> = [
  {
    id: 'thick',
    label: 'Thick Dark',
    hint: 'Bold 2px dark outlines on outer panels, workflow nodes, and My Work cards',
  },
  {
    id: 'thin',
    label: 'Less Thick',
    hint: 'Finer 1px dark outlines across outer panels and inner workflow cards',
  },
  {
    id: 'soft',
    label: 'Hairline',
    hint: 'Light subtle gray borders for an airy canvas look',
  },
];

export const SPACES_HUB_DIRECTIONS: ReadonlyArray<{
  id: SpacesHubDirection;
  label: string;
  hint: string;
}> = [
  {
    id: 'clean-launcher',
    label: 'Clean Launcher',
    hint: 'Serene Solo/Team project switcher + connected-node Create a Space card & My Work shelf',
  },
  {
    id: 'pipeline-map',
    label: 'Pipeline Map',
    hint: 'Select any live Space on the left to inspect & jump across its Brief -> Idea -> Deliverables pipeline',
  },
  {
    id: 'editorial-comic',
    label: 'Rally Editorial',
    hint: 'Editorial ink outlines and Blush/Sky/Cream workflow nodes (tune weight via Borders)',
  },
  {
    id: 'command-deck',
    label: 'Command Deck',
    hint: 'Closest urgent cutoff pinned on the left + 1-click Hackathon, Grant & Custom Build presets',
  },
];

type SpaceScopeFilter = 'all' | 'solo' | 'team';

type SpacesBgPattern = 'plain' | 'right-dots' | 'both-dots' | 'section-dots';

const DOT_GRID_STYLE: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  backgroundImage: 'radial-gradient(#D4D4D8 1.05px, transparent 1.05px)',
  backgroundSize: '16px 16px',
};

const SPACES_BG_OPTIONS: ReadonlyArray<{
  id: SpacesBgPattern;
  label: string;
  hint: string;
}> = [
  {
    id: 'plain',
    label: 'Normal',
    hint: 'Clean solid white card backgrounds with zero dot pattern',
  },
  {
    id: 'right-dots',
    label: 'Create Dots',
    hint: 'Subtle dot-grid canvas behind the Create a Space workflow panel',
  },
  {
    id: 'both-dots',
    label: 'Both Dots',
    hint: 'Dot-grid texture inside both Projects and Create a Space panels',
  },
  {
    id: 'section-dots',
    label: 'Outer Dots',
    hint: 'Dotted section backdrop behind solid white Projects and Create a Space cards',
  },
];

const SpacesBgThumb: React.FC<{
  variant: SpacesBgPattern;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : '#F4F4F5';
  const dot = isActive ? 'rgba(24,24,27,0.48)' : 'rgba(244,244,245,0.55)';
  return (
    <svg viewBox="0 0 22 14" fill="none" aria-hidden="true" className="w-4 h-3 shrink-0">
      <rect x="1" y="1" width="20" height="12" rx="2.2" stroke={stroke} strokeWidth="1.1" />
      <line x1="7.5" y1="1.5" x2="7.5" y2="12.5" stroke={stroke} strokeWidth="0.9" opacity="0.55" />
      {(variant === 'both-dots' || variant === 'section-dots') && (
        <>
          <circle cx="3.3" cy="4.2" r="0.7" fill={dot} />
          <circle cx="5.4" cy="4.2" r="0.7" fill={dot} />
          <circle cx="3.3" cy="7" r="0.7" fill={dot} />
          <circle cx="5.4" cy="7" r="0.7" fill={dot} />
          <circle cx="3.3" cy="9.8" r="0.7" fill={dot} />
          <circle cx="5.4" cy="9.8" r="0.7" fill={dot} />
        </>
      )}
      {variant !== 'plain' && (
        <>
          <circle cx="11" cy="4.2" r="0.7" fill={dot} />
          <circle cx="14.2" cy="4.2" r="0.7" fill={dot} />
          <circle cx="17.4" cy="4.2" r="0.7" fill={dot} />
          <circle cx="11" cy="7" r="0.7" fill={dot} />
          <circle cx="14.2" cy="7" r="0.7" fill={dot} />
          <circle cx="17.4" cy="7" r="0.7" fill={dot} />
          <circle cx="11" cy="9.8" r="0.7" fill={dot} />
          <circle cx="14.2" cy="9.8" r="0.7" fill={dot} />
          <circle cx="17.4" cy="9.8" r="0.7" fill={dot} />
        </>
      )}
    </svg>
  );
};

export const SpacesDirectionThumb: React.FC<{
  variant: SpacesHubDirection;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : '#F4F4F5';
  const muted = isActive ? 'rgba(24,24,27,0.18)' : 'rgba(255,255,255,0.22)';

  return (
    <svg viewBox="0 0 28 16" fill="none" aria-hidden="true" className="w-5 h-3.5 shrink-0">
      {variant === 'clean-launcher' && (
        <>
          <rect x="1" y="2" width="7" height="12" rx="1.8" stroke={stroke} strokeWidth="1.2" />
          <line x1="2.8" y1="5.5" x2="6.2" y2="5.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="2.8" y1="8.5" x2="6.2" y2="8.5" stroke={muted} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="10" y="2" width="17" height="12" rx="1.8" stroke={stroke} strokeWidth="1.2" />
          <circle cx="15.5" cy="7.5" r="1.4" stroke={stroke} strokeWidth="1.1" />
          <circle cx="21.5" cy="7.5" r="1.4" stroke={stroke} strokeWidth="1.1" />
          <line x1="17" y1="7.5" x2="20" y2="7.5" stroke={stroke} strokeWidth="1.1" />
        </>
      )}
      {variant === 'pipeline-map' && (
        <>
          <rect x="1" y="2" width="7.5" height="12" rx="1.8" stroke={stroke} strokeWidth="1.2" />
          <rect x="2.5" y="4.2" width="4.5" height="2" rx="0.8" fill={stroke} />
          <rect x="2.5" y="7.5" width="4.5" height="2" rx="0.8" fill={muted} />
          <rect x="10.5" y="2" width="16.5" height="12" rx="1.8" stroke={stroke} strokeWidth="1.2" />
          <rect x="12" y="5.5" width="3.5" height="5" rx="0.8" stroke={stroke} strokeWidth="1.1" />
          <rect x="17" y="5.5" width="3.5" height="5" rx="0.8" stroke={stroke} strokeWidth="1.1" />
          <rect x="22" y="5.5" width="3.5" height="5" rx="0.8" stroke={stroke} strokeWidth="1.1" />
          <line x1="15.5" y1="8" x2="17" y2="8" stroke={stroke} strokeWidth="1" />
          <line x1="20.5" y1="8" x2="22" y2="8" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {variant === 'editorial-comic' && (
        <>
          <rect
            x="1.2"
            y="2"
            width="7.2"
            height="12"
            rx="1.8"
            fill="#FBA1B9"
            stroke={stroke}
            strokeWidth="1.35"
          />
          <rect
            x="10.2"
            y="2"
            width="16.5"
            height="12"
            rx="1.8"
            fill="#FAECC4"
            stroke={stroke}
            strokeWidth="1.35"
          />
          <rect x="13" y="5.5" width="4.5" height="4.5" rx="1" fill="#9EC6E7" stroke={stroke} strokeWidth="0.95" />
          <rect x="20" y="5.5" width="4.5" height="4.5" rx="1" fill="#92D0A9" stroke={stroke} strokeWidth="0.95" />
        </>
      )}
      {variant === 'command-deck' && (
        <>
          <rect x="1" y="2" width="7.5" height="12" rx="1.8" stroke={stroke} strokeWidth="1.2" />
          <rect x="10" y="2" width="17" height="5" rx="1.4" stroke={stroke} strokeWidth="1.2" />
          <rect x="10" y="8.5" width="5" height="5.5" rx="1.2" fill={muted} stroke={stroke} strokeWidth="1" />
          <rect x="16" y="8.5" width="5" height="5.5" rx="1.2" fill={muted} stroke={stroke} strokeWidth="1" />
          <rect x="22" y="8.5" width="5" height="5.5" rx="1.2" fill={muted} stroke={stroke} strokeWidth="1" />
        </>
      )}
    </svg>
  );
};

export const SpacesBorderThumb: React.FC<{
  variant: SpacesBorderWeight;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : '#F4F4F5';
  const subtle = isActive ? 'rgba(24,24,27,0.42)' : 'rgba(244,244,245,0.45)';
  return (
    <svg viewBox="0 0 22 14" fill="none" aria-hidden="true" className="w-4 h-3 shrink-0">
      <rect
        x="1.5"
        y="1.5"
        width="19"
        height="11"
        rx="2.4"
        stroke={variant === 'soft' ? subtle : stroke}
        strokeWidth={variant === 'thick' ? 2.1 : variant === 'thin' ? 1.15 : 0.85}
      />
      <rect
        x="11"
        y="4"
        width="6.5"
        height="6"
        rx="1.2"
        stroke={variant === 'soft' ? subtle : stroke}
        strokeWidth={variant === 'thick' ? 1.45 : variant === 'thin' ? 0.85 : 0.65}
      />
    </svg>
  );
};

/**
 * Clean minimal connected-node illustration modeled after the workspace empty-state flow,
 * tailored for Rally's Opportunity -> Idea Lab & Repo -> Deliverables pipeline.
 */
const RallyWorkflowDiagram: React.FC<{
  editorial?: boolean;
  borderWeight?: SpacesBorderWeight;
  onQuickAction?: () => void;
}> = ({ editorial = false, borderWeight = 'soft', onQuickAction }) => {
  const isThick = borderWeight === 'thick';
  const isThin = borderWeight === 'thin';

  const boxBorder = editorial
    ? isThick
      ? 'border-[#09090B] border-[1.75px]'
      : isThin
        ? 'border-[#18181B]/45 border'
        : 'border-[#D4D4D8] border'
    : isThick
      ? 'border-[#09090B] border-[1.6px]'
      : isThin
        ? 'border-[#18181B]/45 border'
        : 'border-[#E4E4E7] border';

  const lineColor =
    isThick
      ? '#09090B'
      : isThin
        ? '#52525B'
        : editorial
          ? '#71717A'
          : '#93B4F5';
  const dotFill = '#FFFFFF';
  const dotStroke = lineColor;
  const lineWidth = isThick ? 1.65 : isThin ? 1.05 : 1.25;
  const dotWidth = isThick ? 1.35 : isThin ? 0.95 : 1.15;
  const innerTileBorder = isThick
    ? 'border-[#09090B]/90 border-[1.2px]'
    : isThin
      ? 'border-[#18181B]/35 border-[0.85px]'
      : 'border-[#18181B]/20 border-[0.75px]';

  return (
    <div
      onClick={onQuickAction}
      className="relative mx-auto w-[250px] sm:w-[292px] h-[116px] select-none"
      aria-hidden="true"
    >
      {/* Curved Bezier node connectors */}
      <svg
        viewBox="0 0 292 116"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M 118 32 C 138 32, 138 66, 158 66"
          stroke={lineColor}
          strokeWidth={lineWidth}
          strokeLinecap="round"
        />
        <path
          d="M 104 82 C 132 82, 136 66, 158 66"
          stroke={lineColor}
          strokeWidth={lineWidth}
          strokeLinecap="round"
        />
        <circle cx="118" cy="32" r="2.6" fill={dotFill} stroke={dotStroke} strokeWidth={dotWidth} />
        <circle cx="104" cy="82" r="2.6" fill={dotFill} stroke={dotStroke} strokeWidth={dotWidth} />
        <circle cx="158" cy="66" r="2.6" fill={dotFill} stroke={dotStroke} strokeWidth={dotWidth} />
      </svg>

      {/* Node 1 (Top-left): Opportunity & Dates */}
      <div
        className={`absolute left-[48px] top-[10px] w-[70px] h-[44px] rounded-lg px-2 py-1.5 flex flex-col justify-between shadow-[0_2px_8px_rgba(9,9,11,0.03)] transition-transform duration-200 hover:-translate-y-0.5 ${
          editorial ? 'bg-[#9EC6E7]' : 'bg-white'
        } ${boxBorder}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`w-3.5 h-1.5 rounded-full ${
              editorial ? 'bg-[#09090B]' : 'bg-[#FBA1B9]'
            }`}
          />
          <span className={`w-1.5 h-1.5 rounded-full ${editorial ? 'bg-[#09090B]/50' : 'bg-[#D4D4D8]'}`} />
        </div>
        <div className="space-y-1">
          <div className={`h-1 w-9 rounded-full ${editorial ? 'bg-[#09090B]/70' : 'bg-[#E4E4E7]'}`} />
          <div className={`h-1 w-6 rounded-full ${editorial ? 'bg-[#09090B]/40' : 'bg-[#F4F4F6]'}`} />
        </div>
      </div>

      {/* Node 2 (Bottom-left): Idea Lab & Repo */}
      <div
        className={`absolute left-[14px] top-[56px] w-[90px] h-[50px] rounded-lg px-2.5 py-2 flex flex-col justify-between shadow-[0_2px_8px_rgba(9,9,11,0.03)] transition-transform duration-200 hover:-translate-y-0.5 ${
          editorial ? 'bg-[#FAECC4]' : 'bg-white'
        } ${boxBorder}`}
      >
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${editorial ? 'bg-[#09090B]' : 'bg-[#92D0A9]'}`} />
          <div className={`h-1.5 w-10 rounded-full ${editorial ? 'bg-[#09090B]/75' : 'bg-[#D4D4D8]'}`} />
        </div>
        <div className="space-y-1">
          <div className={`h-1 w-14 rounded-full ${editorial ? 'bg-[#09090B]/55' : 'bg-[#E4E4E7]'}`} />
          <div className={`h-1 w-11 rounded-full ${editorial ? 'bg-[#09090B]/35' : 'bg-[#F4F4F6]'}`} />
        </div>
      </div>

      {/* Node 3 (Right output): Deliverables Space Card */}
      <div
        className={`absolute right-[10px] top-[24px] w-[124px] h-[82px] rounded-xl p-2.5 flex flex-col justify-between shadow-[0_3px_10px_rgba(9,9,11,0.04)] transition-transform duration-200 hover:-translate-y-0.5 ${
          editorial ? 'bg-[#92D0A9]' : 'bg-white'
        } ${boxBorder}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider ${
              editorial ? 'bg-[#09090B] text-white' : 'bg-[#F4F4F6] text-[#52525B]'
            }`}
          >
            Space
          </span>
          <span className={`text-[9px] font-semibold ${editorial ? 'text-[#09090B]' : 'text-[#71717A]'}`}>
            Ready
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <div className={`h-6 rounded ${editorial ? `bg-[#FDE2EC] ${innerTileBorder}` : `bg-[#FBA1B9]/25 ${isThick || isThin ? innerTileBorder : ''}`}`} />
          <div className={`h-6 rounded ${editorial ? `bg-[#DCEEFB] ${innerTileBorder}` : `bg-[#9EC6E7]/35 ${isThick || isThin ? innerTileBorder : ''}`}`} />
          <div className={`h-6 rounded ${editorial ? `bg-[#FAECC4] ${innerTileBorder}` : `bg-[#FAECC4]/70 ${isThick || isThin ? innerTileBorder : ''}`}`} />
        </div>
      </div>
    </div>
  );
};

export interface WorkspaceSpacesHubProps {
  dockPlacement?: 'inline' | 'floating' | 'none';
  direction?: SpacesHubDirection;
  onDirectionChange?: (dir: SpacesHubDirection) => void;
  borderWeight?: SpacesBorderWeight;
}

export const WorkspaceSpacesHub: React.FC<WorkspaceSpacesHubProps> = ({
  dockPlacement = 'none',
  direction: controlledDirection,
  onDirectionChange,
  borderWeight = 'thin',
}) => {
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const publishOpportunity = useWorkspaceStore((state) => state.publishOpportunity);
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);

  const [internalDirection, setInternalDirection] =
    useState<SpacesHubDirection>('editorial-comic');
  const direction = controlledDirection ?? internalDirection;
  const setDirection = (next: SpacesHubDirection) => {
    setInternalDirection(next);
    onDirectionChange?.(next);
  };
  const [scopeFilter, setScopeFilter] = useState<SpaceScopeFilter>('all');
  const [spacesBg, setSpacesBg] = useState<SpacesBgPattern>('right-dots');
  const [isBgDockOpen, setIsBgDockOpen] = useState(true);
  const [bgDockOffset, setBgDockOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const bgDockRef = useRef<HTMLDivElement | null>(null);
  const bgPillRef = useRef<HTMLButtonElement | null>(null);
  const didDragBgDockRef = useRef(false);
  const [isDirectionDockOpen, setIsDirectionDockOpen] = useState(true);

  const activeBgMeta =
    SPACES_BG_OPTIONS.find((opt) => opt.id === spacesBg) ?? SPACES_BG_OPTIONS[0];

  const startBgDockDrag = (
    e: React.PointerEvent<HTMLElement>,
    el: HTMLElement | null
  ) => {
    if (e.button !== 0 || !el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origDx = bgDockOffset.dx;
    const origDy = bgDockOffset.dy;
    const minDx = 12 - rect.left + origDx;
    const maxDx = window.innerWidth - 12 - rect.right + origDx;
    const minDy = 12 - rect.top + origDy;
    const maxDy = window.innerHeight - 12 - rect.bottom + origDy;
    didDragBgDockRef.current = false;

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        didDragBgDockRef.current = true;
      }
      setBgDockOffset({
        dx: Math.min(maxDx, Math.max(minDx, origDx + deltaX)),
        dy: Math.min(maxDy, Math.max(minDy, origDy + deltaY)),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const spaceEntries = useMemo(() => {
    return Object.values(savedWorkspaces)
      .map((ws) => {
        const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
        if (!opp) return null;
        const scope = inferSpaceScope(ws, opp);
        return { workspace: ws, opportunity: opp, scope };
      })
      .filter(
        (item): item is { workspace: WorkspaceRecord; opportunity: Opportunity; scope: 'solo' | 'team' } =>
          item !== null
      )
      .sort(
        (a, b) =>
          new Date(a.opportunity.applicationDeadline).getTime() -
          new Date(b.opportunity.applicationDeadline).getTime()
      );
  }, [savedWorkspaces, allOpportunities]);

  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(
    () => spaceEntries[0]?.workspace.id ?? null
  );

  const selectedEntry = useMemo(
    () =>
      spaceEntries.find((e) => e.workspace.id === selectedSpaceId) ??
      spaceEntries[0] ??
      null,
    [spaceEntries, selectedSpaceId]
  );

  const unsavedOpportunities = useMemo(
    () => allOpportunities.filter((opp) => !savedWorkspaces[opp.id]),
    [allOpportunities, savedWorkspaces]
  );

  // Create-a-Space modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createSource, setCreateSource] = useState<'opportunity' | 'custom'>('opportunity');
  const [chosenOppId, setChosenOppId] = useState<string>(
    () => unsavedOpportunities[0]?.id ?? allOpportunities[0]?.id ?? ''
  );
  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<OpportunityType>('hackathon');
  const [createScope, setCreateScope] = useState<'solo' | 'team'>('team');
  const [customDeadlineDays, setCustomDeadlineDays] = useState(14);

  const openCreateModal = (preset?: { scope?: 'solo' | 'team'; type?: OpportunityType }) => {
    if (preset?.scope) setCreateScope(preset.scope);
    if (preset?.type) {
      setCustomType(preset.type);
      setCreateSource('custom');
    } else if (unsavedOpportunities.length > 0) {
      setCreateSource('opportunity');
      setChosenOppId(unsavedOpportunities[0].id);
    } else {
      setCreateSource('custom');
    }
    setCreateOpen(true);
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (createSource === 'opportunity' && chosenOppId) {
      saveOpportunity(chosenOppId);
      const target = allOpportunities.find((o) => o.id === chosenOppId);
      toast.success('Space created', {
        description: target ? `Opened command room for "${target.title}".` : 'Ready to build.',
      });
      setCreateOpen(false);
      navigate(`/workspaces/${chosenOppId}`);
      return;
    }

    const trimmedTitle = customTitle.trim();
    if (!trimmedTitle) {
      toast.error('Give your Space a short name first.');
      return;
    }

    const deadlineIso = new Date(
      Date.now() + Math.max(1, customDeadlineDays) * 24 * 60 * 60 * 1000
    ).toISOString();

    const created = publishOpportunity({
      title: trimmedTitle,
      summary: `${createScope === 'team' ? 'Team' : 'Solo'} project workspace created in Rally.`,
      descriptionMarkdown: `Working build hub for **${trimmedTitle}**. Track deliverables, ideas, repos, and pitch assets in one place.`,
      type: customType,
      format: 'Online',
      prizePool: customType === 'grant' ? 'Grant Track' : 'Custom Build',
      tags: createScope === 'team' ? ['Team Space', 'Product Build'] : ['Solo Space', 'Draft'],
      organizerName: 'My Space',
      applicationDeadline: deadlineIso,
      registrationOpens: new Date().toISOString(),
      externalPortalUrl: 'https://rally.build',
      requirements: [
        {
          id: `req-${Date.now()}-1`,
          step: 'Step 1: Project Scope',
          title: 'Define problem & core build pitch',
          type: 'text_prompt',
          mandatory: true,
        },
        {
          id: `req-${Date.now()}-2`,
          step: 'Step 2: Repo & Demo',
          title: 'Attach GitHub repo link',
          type: 'repo_link',
          mandatory: true,
        },
      ],
      themeContext: {
        theme: `${trimmedTitle} execution`,
        problemStatements: ['Clarify the problem, target user, and edge before building.'],
        judgingCriteria: [
          {
            name: 'Execution & Clarity',
            weight: '50%',
            description: 'Working demo, focused scope, and clear narrative.',
          },
        ],
      },
    });

    saveOpportunity(created.id);
    setCustomTitle('');
    setCreateOpen(false);
    toast.success('Space created', {
      description: `Created "${created.title}" (${createScope === 'team' ? 'Team' : 'Solo'} Space).`,
    });
    navigate(`/workspaces/${created.id}`);
  };

  const activeDirectionMeta =
    SPACES_HUB_DIRECTIONS.find((d) => d.id === direction) ?? SPACES_HUB_DIRECTIONS[0];

  const isEditorial = direction === 'editorial-comic';
  const resolvedBorderClass =
    borderWeight === 'thick'
      ? 'border-2 border-[#09090B]'
      : borderWeight === 'thin'
        ? 'border border-[#18181B]/45'
        : isEditorial
          ? 'border border-[#D4D4D8]'
          : '';
  const soloEntries = spaceEntries.filter((s) => s.scope === 'solo');
  const teamEntries = spaceEntries.filter((s) => s.scope === 'team');
  const soloCount = soloEntries.length;
  const teamCount = teamEntries.length;

  const isDrillIntoScope = direction !== 'pipeline-map' && scopeFilter !== 'all';
  const activeDrillEntries = scopeFilter === 'team' ? teamEntries : soloEntries;
  const activeDrillDotColor = scopeFilter === 'team' ? 'bg-[#FBA1B9]' : 'bg-[#F58853]';

  const renderProjectLinkRow = (opportunity: Opportunity, dotColor: string) => {
    const rel = getRelativeDeadline(opportunity.applicationDeadline);
    return (
      <Link
        key={opportunity.id}
        to={`/workspaces/${opportunity.id}`}
        data-subproject-link={opportunity.id}
        className="group/sub flex items-center justify-between gap-2 rounded-lg text-start px-2.5 py-2 hover:bg-[#F4F4F6] transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full ${dotColor} shrink-0`}
          />
          <span className="text-[12.5px] font-medium text-[#18181B] truncate">
            {opportunity.title}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 shrink-0 text-[10px] font-mono text-[#71717A] group-hover/sub:text-[#18181B]">
          <span>{rel.label}</span>
          <ChevronRight className="w-3 h-3 opacity-60" aria-hidden="true" />
        </span>
      </Link>
    );
  };

  const switcherPanel = (
    <div
      data-spaces-direction-dock
      className={
        dockPlacement === 'inline'
          ? 'flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-3.5 py-2.5 shadow-[0_10px_24px_rgba(0,0,0,0.12)] border border-black/10 select-none'
          : 'fixed z-[9999] flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 select-none max-w-[min(92vw,720px)]'
      }
      style={dockPlacement === 'floating' ? { right: 20, bottom: 20 } : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 flex-1 min-w-0">
          <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">
            Spaces UI
          </span>
          {SPACES_HUB_DIRECTIONS.map((opt) => {
            const isActive = direction === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-spaces-direction-choice={opt.id}
                onClick={() => setDirection(opt.id)}
                aria-pressed={isActive}
                title={opt.hint}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#18181B]'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <SpacesDirectionThumb variant={opt.id} isActive={isActive} />
                {opt.label}
              </button>
            );
          })}
        </div>
        {dockPlacement === 'floating' && (
          <button
            type="button"
            data-spaces-dock-close
            onClick={() => setIsDirectionDockOpen(false)}
            aria-label="Close Spaces UI controls"
            className="ms-0.5 rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="px-1.5 text-[10.5px] text-white/65 leading-snug">
        {activeDirectionMeta.hint}
      </p>
    </div>
  );

  return (
    <section
      data-workspace-spaces-hub
      data-spaces-direction={direction}
      data-spaces-bg={spacesBg}
      style={
        spacesBg === 'section-dots'
          ? {
              backgroundColor: '#FCFCFE',
              backgroundImage: 'radial-gradient(#D4D4D8 1.05px, transparent 1.05px)',
              backgroundSize: '18px 18px',
            }
          : undefined
      }
      className={
        spacesBg === 'section-dots'
          ? 'space-y-5 rounded-3xl border border-[#E4E4E7]/85 p-4 sm:p-5'
          : 'space-y-5'
      }
    >
      {dockPlacement === 'inline' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {switcherPanel}
        </div>
      )}
      {/* Top Two-Column Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] gap-4 sm:gap-5 items-stretch">
        {/* LEFT PANEL */}
        <div
          style={spacesBg === 'both-dots' ? DOT_GRID_STYLE : undefined}
          className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 ${
            resolvedBorderClass
              ? `bg-white ${resolvedBorderClass}`
              : 'surface-card'
          }`}
        >
          <div className="space-y-3.5">
            {/* Panel header matching "Projects >   +" or "< Solo space   +" in Drill-Down */}
            <div className="flex items-center justify-between gap-2">
              {isDrillIntoScope ? (
                <button
                  type="button"
                  data-drill-back
                  onClick={() => setScopeFilter('all')}
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#18181B] hover:text-[#52525B] transition-colors cursor-pointer min-w-0"
                >
                  <ChevronLeft className="w-4 h-4 text-[#18181B] shrink-0" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className={`w-3 h-3 rounded-[3px] shrink-0 border border-black/10 ${
                      scopeFilter === 'team' ? 'bg-[#E9D5FF]' : 'bg-[#FACC15]'
                    }`}
                  />
                  <span className="truncate">
                    {scopeFilter === 'team' ? 'Team space' : 'Solo space'}
                  </span>
                  {scopeFilter === 'team' && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-[#FBA1B9] text-[#09090B] shrink-0">
                      TEAMS
                    </span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setScopeFilter('all')}
                  className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#18181B] hover:text-[#52525B] transition-colors cursor-pointer"
                >
                  <span>
                    {direction === 'pipeline-map'
                      ? 'Active Spaces'
                      : direction === 'command-deck'
                        ? 'Space Mode'
                        : 'Projects'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  openCreateModal(isDrillIntoScope ? { scope: scopeFilter } : undefined)
                }
                aria-label="Create new space"
                title="Create new space"
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isEditorial
                    ? 'bg-[#09090B] text-white hover:bg-[#27272A]'
                    : 'bg-[#F4F4F6] text-[#18181B] hover:bg-[#E4E4E7]'
                }`}
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
              </button>
            </div>

            {/* Direction-specific left list */}
            {direction === 'pipeline-map' ? (
              <div className="space-y-1.5">
                {spaceEntries.map(({ workspace, opportunity, scope }) => {
                  const isActive = selectedEntry?.workspace.id === workspace.id;
                  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
                  const dotColor =
                    deadline.urgency === 'critical'
                      ? 'bg-[#F58853]'
                      : deadline.urgency === 'warning'
                        ? 'bg-[#FEC827]'
                        : 'bg-[#92D0A9]';
                  return (
                    <button
                      key={workspace.id}
                      type="button"
                      data-pipeline-space-item={workspace.id}
                      onClick={() => setSelectedSpaceId(workspace.id)}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#18181B] text-white'
                          : 'hover:bg-[#F4F4F6] text-[#18181B]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 rounded-sm shrink-0 ${dotColor}`}
                        />
                        <span className="text-[12.5px] font-semibold truncate">
                          {opportunity.title}
                        </span>
                      </span>
                      {scope === 'team' ? (
                        <Users
                          className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white/75' : 'text-[#71717A]'}`}
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white/75' : 'text-[#71717A]'}`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : isDrillIntoScope ? (
              <div
                data-drill-project-list={scopeFilter}
                className="space-y-1 max-h-[192px] overflow-y-auto pe-1"
              >
                {activeDrillEntries.map(({ opportunity }) =>
                  renderProjectLinkRow(opportunity, activeDrillDotColor)
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  data-scope-row="solo"
                  onClick={() => setScopeFilter('solo')}
                  className="w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer hover:bg-[#F4F4F6]/80 text-[#18181B]"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-[4px] bg-[#FACC15] shrink-0 border border-black/10"
                    />
                    <span className="text-[13px] font-medium truncate">Solo space</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <span className="text-[10.5px] font-mono opacity-65">{soloCount}</span>
                    <Lock className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  data-scope-row="team"
                  onClick={() => setScopeFilter('team')}
                  className="w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer hover:bg-[#F4F4F6]/80 text-[#18181B]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-[4px] bg-[#E9D5FF] shrink-0 border border-black/10"
                    />
                    <span className="text-[13px] font-medium truncate">Team space</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide shrink-0 ${
                        isEditorial
                          ? 'bg-[#FBA1B9] text-[#09090B]'
                          : 'bg-[#FCE7F3] text-[#DB2777]'
                      }`}
                    >
                      TEAMS
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <span className="text-[10.5px] font-mono opacity-65">{teamCount}</span>
                    <Users className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                  </span>
                </button>
              </div>
            )}

            {/* Extra pinned urgent card in Command Deck */}
            {direction === 'command-deck' && selectedEntry && (
              <div className="pt-2 border-t border-[#E4E4E7] space-y-2">
                <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                  <span>Closest cutoff</span>
                  <span className="font-mono text-[#18181B]">
                    {getRelativeDeadline(selectedEntry.opportunity.applicationDeadline).label}
                  </span>
                </div>
                <Link
                  to={`/workspaces/${selectedEntry.opportunity.id}`}
                  className="block rounded-xl bg-[#FAFAFB] hover:bg-[#F4F4F6] border border-[#E4E4E7] p-2.5 transition-colors"
                >
                  <p className="text-[12px] font-semibold text-[#18181B] truncate">
                    {selectedEntry.opportunity.title}
                  </p>
                  <p className="text-[11px] text-[#52525B] mt-0.5 inline-flex items-center gap-1">
                    <span>Open Space</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </p>
                </Link>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#F4F4F6] flex items-center justify-between text-[11px] text-[#71717A]">
            <span>
              {isDrillIntoScope
                ? `${activeDrillEntries.length} ${scopeFilter} projects`
                : `${spaceEntries.length} active spaces`}
            </span>
            {scopeFilter !== 'all' ? (
              <button
                type="button"
                onClick={() => setScopeFilter('all')}
                className="font-semibold text-[#18181B] hover:underline cursor-pointer"
              >
                {isDrillIntoScope ? 'All folders' : 'Show all'}
              </button>
            ) : (
              <span className="font-mono text-[10.5px]">Rally Hub</span>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div
          style={
            spacesBg === 'right-dots' || spacesBg === 'both-dots'
              ? DOT_GRID_STYLE
              : undefined
          }
          className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-center ${
            resolvedBorderClass
              ? `bg-white ${resolvedBorderClass}`
              : 'surface-card'
          }`}
        >
          {direction === 'pipeline-map' && selectedEntry ? (
            /* Live Interactive Pipeline for Selected Space */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                        (CATEGORY_THEMES[selectedEntry.opportunity.type] ?? CATEGORY_THEMES.hackathon)
                          .badgeClasses
                      }`}
                    >
                      {(CATEGORY_THEMES[selectedEntry.opportunity.type] ?? CATEGORY_THEMES.hackathon).label}
                    </span>
                    <span className="text-[11px] font-mono text-[#52525B]">
                      {getRelativeDeadline(selectedEntry.opportunity.applicationDeadline).label}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#18181B] tracking-tight truncate">
                    {selectedEntry.opportunity.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/workspaces/${selectedEntry.opportunity.id}`)}
                  className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <span>Open Space</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* 3 connected interactive stage cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 relative">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/workspaces/${selectedEntry.opportunity.id}?tab=tasks_deadlines`)
                  }
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-2 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#18181B]">
                      <Calendar className="w-3.5 h-3.5 text-[#52525B]" aria-hidden="true" />
                      1. Brief & Dates
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#71717A] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-[12px] text-[#52525B]">
                    {selectedEntry.opportunity.requirements.filter(
                      (r) => selectedEntry.workspace.items[r.id]?.completed
                    ).length}
                    /{selectedEntry.opportunity.requirements.length} requirements checked
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/workspaces/${selectedEntry.opportunity.id}?tab=ideas`)
                  }
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-2 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#18181B]">
                      <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                      2. Idea Lab & Repo
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#71717A] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-[12px] text-[#52525B] truncate">
                    {selectedEntry.workspace.githubRepoUrl
                      ? `Repo: ${selectedEntry.workspace.githubRepoUrl.split('/').slice(-1)[0]}`
                      : selectedEntry.workspace.selectedIdeaId
                        ? 'Idea angle selected'
                        : 'Pick project angle'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/workspaces/${selectedEntry.opportunity.id}?tab=pitch_documents`)
                  }
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-2 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#18181B]">
                      <Presentation className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                      3. Pitch & Submit
                    </span>
                    <ArrowRight className="w-3 h-3 text-[#71717A] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-[12px] text-[#52525B]">
                    {(selectedEntry.workspace.tasks ?? []).filter((t) => !t.completed).length} tasks
                    remaining
                  </p>
                </button>
              </div>
            </div>
          ) : direction === 'command-deck' ? (
            /* Command Deck: Connected workflow strip + 1-click Track Presets */
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#18181B] tracking-tight">
                    Create a Space by track
                  </h2>
                  <p className="text-[12.5px] text-[#52525B]">
                    Spin up a room preloaded with the tools your track actually needs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="btn-tactile-primary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <span>New space</span>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => openCreateModal({ type: 'hackathon', scope: 'team' })}
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-1.5 transition-all cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#18181B]">
                    <Rocket className="w-3.5 h-3.5 text-[#7C3AED]" aria-hidden="true" />
                    Hackathon Pack
                  </span>
                  <p className="text-[11px] text-[#52525B] leading-snug">
                    Idea Lab · Teams · Slide Deck · Demo Studio
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openCreateModal({ type: 'grant', scope: 'solo' })}
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-1.5 transition-all cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#18181B]">
                    <FileText className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    Grant & Cohort
                  </span>
                  <p className="text-[11px] text-[#52525B] leading-snug">
                    Requirements · Idea Lab · Proposal AI
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openCreateModal({ type: 'event', scope: 'solo' })}
                  className="text-start rounded-xl border border-[#E4E4E7] hover:border-[#09090B] bg-[#FAFAFB] hover:bg-white p-3.5 space-y-1.5 transition-all cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#18181B]">
                    <Code2 className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                    Custom Build
                  </span>
                  <p className="text-[11px] text-[#52525B] leading-snug">
                    GitHub Repo · Pitch Coach · Showcase
                  </p>
                </button>
              </div>
            </div>
          ) : (
            /* Clean Launcher & Rally Editorial center stage */
            <div className="flex flex-col items-center text-center py-2 sm:py-4 space-y-3.5">
              <RallyWorkflowDiagram
                editorial={isEditorial}
                borderWeight={borderWeight}
                onQuickAction={() => openCreateModal()}
              />

              <div className="space-y-1 max-w-md">
                <h2 className="text-[16px] sm:text-[18px] font-bold text-[#18181B] tracking-tight">
                  Create a space
                </h2>
                <p className="text-[12.5px] sm:text-[13px] text-[#52525B] leading-relaxed">
                  Keep requirements, dates, ideas, repo context, and deliverables in one place.
                </p>
              </div>

              <button
                type="button"
                data-new-space-cta
                onClick={() => openCreateModal()}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                  isEditorial
                    ? 'bg-[#09090B] text-white hover:bg-[#27272A]'
                    : 'bg-[#F4F4F6] text-[#18181B] hover:bg-[#E4E4E7]'
                }`}
              >
                <span>New space</span>
                <Plus className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: "My work >" link to dedicated My Work page */}
      <div className="flex items-center justify-center pt-1">
        <Link
          to="/my-work"
          data-my-work-link
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#18181B] hover:text-[#52525B] transition-colors group"
        >
          <span>My work</span>
          <ChevronRight
            className="w-3.5 h-3.5 text-[#71717A] group-hover:translate-x-0.5 transition-transform"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Create a Space Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create a new Space"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#09090B] shadow-[0_14px_40px_rgba(9,9,11,0.18)] w-full max-w-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#09090B] text-white flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold text-[#18181B]">Create a Space</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSpace} className="space-y-4">
              {/* Source switch */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F4F6]">
                <button
                  type="button"
                  onClick={() => setCreateSource('opportunity')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    createSource === 'opportunity'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B]'
                  }`}
                >
                  From Opportunity
                </button>
                <button
                  type="button"
                  onClick={() => setCreateSource('custom')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    createSource === 'custom'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B]'
                  }`}
                >
                  Custom Build
                </button>
              </div>

              {createSource === 'opportunity' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#18181B]">
                    Pick an opportunity to spin up a Space
                  </label>
                  <select
                    value={chosenOppId}
                    onChange={(e) => setChosenOppId(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#18181B] bg-white focus:outline-none focus:border-[#09090B]"
                  >
                    {allOpportunities.map((opp) => (
                      <option key={opp.id} value={opp.id}>
                        {opp.title} ({CATEGORY_THEMES[opp.type]?.label ?? opp.type})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#18181B]">Space name</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="e.g. ETHGlobal Bangkok Agent Build"
                      className="w-full rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs text-[#18181B] focus:outline-none focus:border-[#09090B]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#18181B]">Track</label>
                      <select
                        value={customType}
                        onChange={(e) => setCustomType(e.target.value as OpportunityType)}
                        className="w-full rounded-xl border border-[#E4E4E7] px-2.5 py-2 text-xs text-[#18181B] bg-white"
                      >
                        <option value="hackathon">Hackathon</option>
                        <option value="grant">Grant / Cohort</option>
                        <option value="event">Event / Demo</option>
                        <option value="venture_hub">Accelerator</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#18181B]">
                        Target days left
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={customDeadlineDays}
                        onChange={(e) => setCustomDeadlineDays(Number(e.target.value) || 14)}
                        className="w-full rounded-xl border border-[#E4E4E7] px-2.5 py-2 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Solo vs Team */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCreateScope('solo')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                    createScope === 'solo'
                      ? 'border-[#09090B] bg-[#FAFAFB] text-[#18181B]'
                      : 'border-[#E4E4E7] text-[#71717A]'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  Solo Space
                </button>
                <button
                  type="button"
                  onClick={() => setCreateScope('team')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                    createScope === 'team'
                      ? 'border-[#09090B] bg-[#FAFAFB] text-[#18181B]'
                      : 'border-[#E4E4E7] text-[#71717A]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  Team Space
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#52525B] hover:bg-[#F4F4F6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create & Open</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movable Floating Dot-Grid Background Comparison Dock */}
      {typeof document !== 'undefined' &&
        createPortal(
          isBgDockOpen ? (
            <div
              ref={bgDockRef}
              data-spaces-bg-dock
              style={{
                left: '50%',
                bottom: 20,
                transform: `translate(calc(-50% + ${bgDockOffset.dx}px), ${bgDockOffset.dy}px)`,
              }}
              className="fixed z-[9999] flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-3 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.26)] border border-white/10 select-none w-max max-w-[min(94vw,640px)]"
            >
              <div
                onPointerDown={(e) => startBgDockDrag(e, bgDockRef.current)}
                onDoubleClick={() => setBgDockOffset({ dx: 0, dy: 0 })}
                title="Drag to move · Double-click to center"
                className="flex items-center justify-between gap-2 pb-1 border-b border-white/10 cursor-grab active:cursor-grabbing touch-none"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">
                  <GripHorizontal className="w-3.5 h-3.5 text-white/50" aria-hidden="true" />
                  <span>Spaces Backdrop</span>
                  <span className="hidden sm:inline text-white/35 normal-case font-normal">
                    · drag to move
                  </span>
                </div>
                <button
                  type="button"
                  data-bg-dock-close
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setIsBgDockOpen(false)}
                  aria-label="Collapse Spaces Backdrop controls"
                  className="rounded-full p-1 text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {SPACES_BG_OPTIONS.map((opt) => {
                  const isActive = spacesBg === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-spaces-bg-choice={opt.id}
                      onClick={() => setSpacesBg(opt.id)}
                      aria-pressed={isActive}
                      title={opt.hint}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#18181B]'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <SpacesBgThumb variant={opt.id} isActive={isActive} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="px-1 text-[10.5px] text-white/65 leading-snug">
                {activeBgMeta.hint}
              </p>
            </div>
          ) : (
            <button
              ref={bgPillRef}
              type="button"
              data-bg-dock-open
              onPointerDown={(e) => startBgDockDrag(e, bgPillRef.current)}
              onClick={() => {
                if (didDragBgDockRef.current) {
                  didDragBgDockRef.current = false;
                  return;
                }
                setIsBgDockOpen(true);
              }}
              aria-label="Open Spaces Backdrop controls (drag to move)"
              title="Click to open · Drag to move"
              style={{
                left: '50%',
                bottom: 20,
                transform: `translate(calc(-50% + ${bgDockOffset.dx}px), ${bgDockOffset.dy}px)`,
              }}
              className="fixed z-[9999] inline-flex items-center gap-1.5 rounded-full bg-[#18181B] text-white px-3.5 py-1.5 text-[11px] font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 hover:bg-[#27272A] transition-colors cursor-grab active:cursor-grabbing touch-none select-none"
            >
              <GripHorizontal className="w-3.5 h-3.5 text-white/55" aria-hidden="true" />
              <SlidersHorizontal className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
              <span>Spaces Backdrop</span>
            </button>
          ),
          document.body
        )}

      {/* Floating visual direction switcher dock */}
      {dockPlacement === 'floating' &&
        typeof document !== 'undefined' &&
        createPortal(
          isDirectionDockOpen ? (
            switcherPanel
          ) : (
            <button
              type="button"
              data-spaces-dock-open
              onClick={() => setIsDirectionDockOpen(true)}
              style={{ right: 20, bottom: 20 }}
              className="fixed z-[9999] inline-flex items-center gap-1.5 rounded-full bg-[#18181B] text-white px-3 py-1.5 text-[11px] font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
              Spaces UI
            </button>
          ),
          document.body
        )}
    </section>
  );
};
