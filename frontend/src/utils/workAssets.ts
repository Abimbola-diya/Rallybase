import { Opportunity, WorkspaceRecord, WorkspaceSectionId } from '../types';
import { getRelativeDeadline } from './dateUtils';

export type SpaceScope = 'solo' | 'team';

export type WorkToolLabel = 'Idea Lab' | 'GitHub Repo' | 'Slide Deck' | 'Proposal AI';

export interface WorkAssetItem {
  id: string;
  spaceId: string;
  spaceTitle: string;
  scope: SpaceScope;
  title: string;
  toolLabel: WorkToolLabel;
  section: WorkspaceSectionId;
  statusLabel: string;
  accentColor: string;
  updatedLabel: string;
}

export const WORK_TOOL_COLORS: Record<WorkToolLabel, string> = {
  'Idea Lab': '#FBA1B9',
  'GitHub Repo': '#9EC6E7',
  'Slide Deck': '#ECA741',
  'Proposal AI': '#F58853',
};

export function inferSpaceScope(ws: WorkspaceRecord, opp: Opportunity): SpaceScope {
  if (opp.tags.includes('Solo Space')) return 'solo';
  if (ws.config?.sections?.team || opp.type === 'hackathon') return 'team';
  return 'solo';
}

export function buildWorkAssets(
  savedWorkspaces: Record<string, WorkspaceRecord>,
  allOpportunities: Opportunity[]
): WorkAssetItem[] {
  const entries = Object.values(savedWorkspaces)
    .map((ws) => {
      const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
      if (!opp) return null;
      return {
        workspace: ws,
        opportunity: opp,
        scope: inferSpaceScope(ws, opp),
      };
    })
    .filter(
      (item): item is { workspace: WorkspaceRecord; opportunity: Opportunity; scope: SpaceScope } =>
        item !== null
    )
    .sort(
      (a, b) =>
        new Date(a.opportunity.applicationDeadline).getTime() -
        new Date(b.opportunity.applicationDeadline).getTime()
    );

  const assets: WorkAssetItem[] = [];
  for (const { workspace, opportunity, scope } of entries) {
    if (workspace.selectedIdeaId || workspace.notes) {
      assets.push({
        id: `${workspace.id}-idea`,
        spaceId: opportunity.id,
        spaceTitle: opportunity.title,
        scope,
        title: workspace.selectedIdeaId ? 'Selected Idea Angle & Notes' : 'Research Notes',
        toolLabel: 'Idea Lab',
        section: 'ideas',
        statusLabel: workspace.selectedIdeaId ? 'Angle locked' : 'In notes',
        accentColor: WORK_TOOL_COLORS['Idea Lab'],
        updatedLabel: getRelativeDeadline(opportunity.applicationDeadline).label,
      });
    }

    if (workspace.githubRepoUrl) {
      const repoTail = workspace.githubRepoUrl.split('/').slice(-1)[0] || 'repo';
      assets.push({
        id: `${workspace.id}-repo`,
        spaceId: opportunity.id,
        spaceTitle: opportunity.title,
        scope,
        title: `${repoTail} · Repo & Deck context`,
        toolLabel: 'GitHub Repo',
        section: 'pitch_documents',
        statusLabel: 'Connected',
        accentColor: WORK_TOOL_COLORS['GitHub Repo'],
        updatedLabel: getRelativeDeadline(opportunity.applicationDeadline).label,
      });
    }

    const openTasks = (workspace.tasks ?? []).filter((t) => !t.completed).length;
    const doneReqs = opportunity.requirements.filter(
      (r) => workspace.items[r.id]?.completed
    ).length;
    const checklistTool: WorkToolLabel =
      opportunity.type === 'grant' ? 'Proposal AI' : 'Slide Deck';
    assets.push({
      id: `${workspace.id}-checklist`,
      spaceId: opportunity.id,
      spaceTitle: opportunity.title,
      scope,
      title:
        opportunity.type === 'grant'
          ? 'Proposal & submission requirements'
          : 'Submission checklist & pitch prep',
      toolLabel: checklistTool,
      section: opportunity.type === 'grant' ? 'application' : 'tasks_deadlines',
      statusLabel:
        openTasks > 0
          ? `${openTasks} ${openTasks === 1 ? 'task' : 'tasks'} left`
          : `${doneReqs}/${opportunity.requirements.length} reqs`,
      accentColor: WORK_TOOL_COLORS[checklistTool],
      updatedLabel: getRelativeDeadline(opportunity.applicationDeadline).label,
    });
  }

  return assets;
}
