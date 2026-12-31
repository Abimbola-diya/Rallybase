import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileText,
  Lightbulb,
  Lock,
  Plus,
  Presentation,
  Rocket,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  BENTO_PALETTE_OPTIONS,
  SpacesFocusCard,
  type BentoPaletteId,
} from './SpacesFocusCard';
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
type SpacesCornerStyle = 'rounded' | 'square';

const SpacesCornerThumb: React.FC<{
  variant: SpacesCornerStyle;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#09090B' : 'rgba(255,255,255,0.8)';
  const fill = isActive ? 'rgba(9,9,11,0.08)' : 'rgba(255,255,255,0.08)';
  const rx = variant === 'square' ? 0 : 3.5;

  return (
    <svg
      viewBox="0 0 20 16"
      fill="none"
      aria-hidden="true"
      className="w-[18px] h-[14px] shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="17"
        height="13"
        rx={rx}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <line x1="7.5" y1="1.5" x2="7.5" y2="14.5" stroke={stroke} strokeWidth="1.1" />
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
        className={`absolute left-[48px] top-[10px] w-[70px] h-[44px] rounded-lg px-2 py-1.5 flex flex-col justify-between shadow-[0_2px_8px_rgba(9,9,11,0.03)] transition-transform duration-200 hover:-translate-y-0.5 ${editorial ? 'bg-[#9EC6E7]' : 'bg-white'
          } ${boxBorder}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`w-3.5 h-1.5 rounded-full ${editorial ? 'bg-[#09090B]' : 'bg-[#FBA1B9]'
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
        className={`absolute left-[14px] top-[56px] w-[90px] h-[50px] rounded-lg px-2.5 py-2 flex flex-col justify-between shadow-[0_2px_8px_rgba(9,9,11,0.03)] transition-transform duration-200 hover:-translate-y-0.5 ${editorial ? 'bg-[#FAECC4]' : 'bg-white'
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
        className={`absolute right-[10px] top-[24px] w-[124px] h-[82px] rounded-xl p-2.5 flex flex-col justify-between shadow-[0_3px_10px_rgba(9,9,11,0.04)] transition-transform duration-200 hover:-translate-y-0.5 ${editorial ? 'bg-[#92D0A9]' : 'bg-white'
          } ${boxBorder}`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider ${editorial ? 'bg-[#09090B] text-white' : 'bg-[#F4F4F6] text-[#52525B]'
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
  direction: controlledDirection,
  borderWeight = 'thin',
}) => {
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const publishOpportunity = useWorkspaceStore((state) => state.publishOpportunity);
  const saveOpportunity = useWorkspaceStore((state) => state.saveOpportunity);

  const direction: SpacesHubDirection = controlledDirection ?? 'editorial-comic';
  const [scopeFilter, setScopeFilter] = useState<SpaceScopeFilter>('all');
  const [bentoPalette, setBentoPalette] = useState<BentoPaletteId>('braun-hardware');
  const [cornerStyle, setCornerStyle] = useState<SpacesCornerStyle>('rounded');
  const panelCornerClass = cornerStyle === 'square' ? 'rounded-none' : 'rounded-2xl';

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

  const visibleEntries = useMemo(() => {
    if (scopeFilter === 'solo') return spaceEntries.filter((e) => e.scope === 'solo');
    if (scopeFilter === 'team') return spaceEntries.filter((e) => e.scope === 'team');
    return spaceEntries;
  }, [spaceEntries, scopeFilter]);

  const selectedEntry = useMemo(
    () =>
      visibleEntries.find((e) => e.workspace.id === selectedSpaceId) ??
      visibleEntries[0] ??
      null,
    [visibleEntries, selectedSpaceId]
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

  const renderProjectLinkRow = (
    workspace: WorkspaceRecord,
    opportunity: Opportunity,
    dotColor: string,
    index: number
  ) => {
    const rel = getRelativeDeadline(opportunity.applicationDeadline);
    const isActive = selectedEntry?.workspace.id === workspace.id;
    return (
      <button
        key={workspace.id}
        type="button"
        data-subproject-link={opportunity.id}
        aria-pressed={isActive}
        onClick={() => {
          setSelectedSpaceId(workspace.id);
          setBentoPalette(
            BENTO_PALETTE_OPTIONS[index % BENTO_PALETTE_OPTIONS.length].id
          );
        }}
        className={`group/sub w-full flex items-center justify-between gap-2 rounded-lg text-start px-2.5 py-2 transition-colors cursor-pointer ${isActive
          ? 'bg-[#18181B] text-white'
          : 'hover:bg-[#F4F4F6] text-[#18181B]'
          }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-white' : dotColor
              }`}
          />
          <span className="text-[12.5px] font-medium truncate">
            {opportunity.title}
          </span>
        </span>
        <span
          className={`inline-flex items-center gap-1 shrink-0 text-[10px] font-mono ${isActive
            ? 'text-white/75'
            : 'text-[#71717A] group-hover/sub:text-[#18181B]'
            }`}
        >
          <span>{rel.label}</span>
          <ChevronRight className="w-3 h-3 opacity-60" aria-hidden="true" />
        </span>
      </button>
    );
  };

  return (
    <section
      data-workspace-spaces-hub
      data-spaces-direction={direction}
      className="space-y-5"
    >
      {/* Top Two-Column Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] gap-4 sm:gap-5 items-stretch">
        {/* LEFT PANEL */}
        <div
          data-spaces-corner-style={cornerStyle}
          className={`${panelCornerClass} p-4 sm:p-5 lg:min-h-[288px] flex flex-col justify-between gap-4 ${resolvedBorderClass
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
                    className={`w-3 h-3 rounded-[3px] shrink-0 border border-black/10 ${scopeFilter === 'team' ? 'bg-[#E9D5FF]' : 'bg-[#FACC15]'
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
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${isEditorial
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
                      className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer ${isActive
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
                {activeDrillEntries.map(({ workspace, opportunity }, idx) =>
                  renderProjectLinkRow(workspace, opportunity, activeDrillDotColor, idx)
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  data-scope-row="solo"
                  onClick={() => {
                    if (spaceEntries.length === 0) {
                      openCreateModal({ scope: 'solo' });
                      return;
                    }
                    setScopeFilter('solo');
                    if (soloEntries[0]) setSelectedSpaceId(soloEntries[0].workspace.id);
                  }}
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
                  onClick={() => {
                    if (spaceEntries.length === 0) {
                      openCreateModal({ scope: 'team' });
                      return;
                    }
                    setScopeFilter('team');
                    if (teamEntries[0]) setSelectedSpaceId(teamEntries[0].workspace.id);
                  }}
                  className="w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors cursor-pointer hover:bg-[#F4F4F6]/80 text-[#18181B]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-[4px] bg-[#E9D5FF] shrink-0 border border-black/10"
                    />
                    <span className="text-[13px] font-medium truncate">Team space</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide shrink-0 ${isEditorial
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
        {(() => {
          const isFocusCardActive =
            direction !== 'pipeline-map' &&
            direction !== 'command-deck' &&
            visibleEntries.length > 0 &&
            Boolean(selectedEntry);

          return (
            <div
              data-spaces-corner-style={cornerStyle}
              className={`${panelCornerClass} overflow-hidden min-h-[272px] lg:min-h-[288px] flex flex-col ${isFocusCardActive ? 'p-0' : 'p-6 sm:p-8 justify-center'
                } ${resolvedBorderClass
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
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${(CATEGORY_THEMES[selectedEntry.opportunity.type] ?? CATEGORY_THEMES.hackathon)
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
              ) : visibleEntries.length > 0 && selectedEntry ? (
                <SpacesFocusCard
                  variant="bento-photo"
                  ringStyle="tick-dial"
                  bentoPalette={bentoPalette}
                  bentoPagerStyle="bottom-right-dock"
                  entry={selectedEntry}
                  allEntries={visibleEntries}
                  selectedIdx={Math.max(
                    0,
                    visibleEntries.findIndex(
                      (e) => e.workspace.id === selectedEntry.workspace.id
                    )
                  )}
                  totalCount={visibleEntries.length}
                  onCycleSpace={(delta) => {
                    if (visibleEntries.length > 1) {
                      const curIdx = Math.max(
                        0,
                        visibleEntries.findIndex(
                          (e) => e.workspace.id === selectedEntry.workspace.id
                        )
                      );
                      const nextIdx =
                        (curIdx + delta + visibleEntries.length) % visibleEntries.length;
                      setSelectedSpaceId(visibleEntries[nextIdx].workspace.id);
                    }
                    const curPaletteIdx = Math.max(
                      0,
                      BENTO_PALETTE_OPTIONS.findIndex((p) => p.id === bentoPalette)
                    );
                    const nextPaletteIdx =
                      (curPaletteIdx + delta + BENTO_PALETTE_OPTIONS.length) %
                      BENTO_PALETTE_OPTIONS.length;
                    setBentoPalette(BENTO_PALETTE_OPTIONS[nextPaletteIdx].id);
                  }}
                  onSelectSpace={(wsId) => setSelectedSpaceId(wsId)}
                />
              ) : (
                /* Empty state: Clean Launcher & Rally Editorial center stage */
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
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer active:scale-[0.98] ${isEditorial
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
          );
        })()}
      </div>

      {/* Bottom: "My work >" link + Corners visual toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="hidden sm:block sm:w-[190px]" aria-hidden="true" />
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

        <div
          role="group"
          aria-label="Spaces corners visual control"
          className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border border-[#09090B] p-1 text-white shadow-sm shrink-0"
        >
          <span className="px-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/60 select-none">
            Corners
          </span>
          {(
            [
              { id: 'rounded', label: 'Round', hint: 'Soft rounded panel corners' },
              { id: 'square', label: 'Square', hint: 'Crisp 90° square panel corners' },
            ] as const
          ).map((opt) => {
            const isActive = cornerStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCornerStyle(opt.id)}
                aria-pressed={isActive}
                title={opt.hint}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#09090B] shadow-xs'
                    : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                }`}
              >
                <SpacesCornerThumb variant={opt.id} isActive={isActive} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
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
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${createSource === 'opportunity'
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B]'
                    }`}
                >
                  From Opportunity
                </button>
                <button
                  type="button"
                  onClick={() => setCreateSource('custom')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${createSource === 'custom'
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
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${createScope === 'solo'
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
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${createScope === 'team'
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
    </section>
  );
};
