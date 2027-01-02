import {
  Opportunity,
  OpportunityType,
  ReminderInterval,
  WorkspaceRecord,
} from '../types';
import { getUserTimezone } from './dateUtils';

export type CalendarSyncScope = 'active_only' | 'all_saved' | 'selected';
export type CalendarBlockStyle = 'cutoff_marker' | 'prep_sprint' | 'all_day';
export type CalendarAvailability = 'free' | 'busy';
export type CalendarMilestoneKind = 'cutoff' | 'schedule' | 'task' | 'decision';

export interface CalendarSyncPreferences {
  scope: CalendarSyncScope;
  selectedOpportunityIds: string[];
  opportunityTypes: OpportunityType[];
  includeCutoffs: boolean;
  includeScheduleAndPitch: boolean;
  includeWorkspaceTasks: boolean;
  includeDecisions: boolean;
  autoClearApplied: boolean;
  reminderIntervals: ReminderInterval[];
  safetyBufferHours: 0 | 2 | 12 | 24;
  blockStyle: CalendarBlockStyle;
  availability: CalendarAvailability;
  privateTitles: boolean;
  timezone: string;
  googleConnected: boolean;
  appleSubscribed: boolean;
  feedToken: string;
}

export interface SyncedCalendarEvent {
  id: string;
  opportunityId: string;
  opportunitySlug: string;
  opportunityTitle: string;
  opportunityType: OpportunityType;
  kind: CalendarMilestoneKind;
  title: string;
  displayTitle: string;
  rawDateIso: string;
  syncedDateIso: string;
  durationMinutes: number;
  isAllDay: boolean;
  stage: WorkspaceRecord['stage'];
  format: Opportunity['format'];
  location?: string;
  mandatoryTotal: number;
  mandatoryDone: number;
  openTaskCount: number;
  taskId?: string;
}

export interface ScheduleConflictWindow {
  key: string;
  dateLabel: string;
  events: SyncedCalendarEvent[];
}

export const DEFAULT_CALENDAR_SYNC_PREFS: CalendarSyncPreferences = {
  scope: 'active_only',
  selectedOpportunityIds: [],
  opportunityTypes: [],
  includeCutoffs: true,
  includeScheduleAndPitch: true,
  includeWorkspaceTasks: true,
  includeDecisions: false,
  autoClearApplied: true,
  reminderIntervals: ['7d', '24h', '3h'],
  safetyBufferHours: 2,
  blockStyle: 'cutoff_marker',
  availability: 'free',
  privateTitles: false,
  timezone: getUserTimezone(),
  googleConnected: true,
  appleSubscribed: false,
  feedToken: 'feed-789a-4c2b-9bf1',
};

const INTERVAL_MINUTES_MAP: Record<ReminderInterval, number> = {
  '14d': 14 * 24 * 60,
  '7d': 7 * 24 * 60,
  '3d': 3 * 24 * 60,
  '24h': 24 * 60,
  '3h': 3 * 60,
};

function applyBuffer(iso: string, bufferHours: number): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return iso;
  return new Date(ts - bufferHours * 60 * 60 * 1000).toISOString();
}

function resolveDurationMinutes(style: CalendarBlockStyle): number {
  if (style === 'prep_sprint') return 120;
  if (style === 'all_day') return 24 * 60;
  return 30;
}

/**
 * Derive all calendar events that match the user's sync preferences from their saved Spaces,
 * enriched with workspace preparation readiness so CalendarPage can guide execution.
 */
export function buildSyncedCalendarEvents(
  savedWorkspaces: Record<string, WorkspaceRecord>,
  opportunities: Opportunity[],
  prefs: CalendarSyncPreferences
): SyncedCalendarEvent[] {
  const oppMap = new Map(opportunities.map((o) => [o.id, o]));
  const events: SyncedCalendarEvent[] = [];
  const durationMinutes = resolveDurationMinutes(prefs.blockStyle);
  const isAllDay = prefs.blockStyle === 'all_day';

  for (const ws of Object.values(savedWorkspaces)) {
    const opp = oppMap.get(ws.opportunityId);
    if (!opp) continue;

    if (
      prefs.opportunityTypes.length > 0 &&
      !prefs.opportunityTypes.includes(opp.type)
    ) {
      continue;
    }

    const isDoneStage = ws.stage === 'applied' || ws.stage === 'results';
    if (prefs.scope === 'active_only' && isDoneStage) {
      continue;
    }
    if (
      prefs.scope === 'selected' &&
      !prefs.selectedOpportunityIds.includes(opp.id)
    ) {
      continue;
    }

    const hideDoneCutoffs = prefs.autoClearApplied && isDoneStage;
    const mandatoryReqs = opp.requirements.filter((r) => r.mandatory);
    const mandatoryDone = mandatoryReqs.filter((r) => ws.items[r.id]?.completed).length;
    const openTaskCount = Array.isArray(ws.tasks)
      ? ws.tasks.filter((t) => !t.completed).length
      : 0;

    const addEvent = (
      suffix: string,
      kind: CalendarMilestoneKind,
      title: string,
      rawIso: string | undefined,
      useSafetyBuffer: boolean,
      taskId?: string
    ) => {
      if (!rawIso) return;
      const ts = new Date(rawIso).getTime();
      if (Number.isNaN(ts)) return;

      const syncedIso = useSafetyBuffer
        ? applyBuffer(rawIso, prefs.safetyBufferHours)
        : rawIso;

      const displayTitle = prefs.privateTitles
        ? kind === 'cutoff'
          ? 'Submission Window'
          : kind === 'task'
            ? 'Prep Task Deadline'
            : kind === 'schedule'
              ? 'Scheduled Session'
              : 'Program Update'
        : title;

      events.push({
        id: `${opp.id}::${suffix}`,
        opportunityId: opp.id,
        opportunitySlug: opp.slug,
        opportunityTitle: opp.title,
        opportunityType: opp.type,
        kind,
        title,
        displayTitle,
        rawDateIso: rawIso,
        syncedDateIso: syncedIso,
        durationMinutes,
        isAllDay,
        stage: ws.stage,
        format: opp.format,
        location: opp.location,
        mandatoryTotal: mandatoryReqs.length,
        mandatoryDone,
        openTaskCount,
        taskId,
      });
    };

    if (prefs.includeCutoffs && !hideDoneCutoffs) {
      const cutoffIso = opp.submissionCutoff || opp.applicationDeadline;
      const isBuildCutoff = Boolean(opp.submissionCutoff);
      addEvent(
        'cutoff',
        'cutoff',
        `${opp.title} — ${isBuildCutoff ? 'Submission Cutoff' : 'Application Deadline'}`,
        cutoffIso,
        true
      );
    }

    if (prefs.includeScheduleAndPitch) {
      addEvent('event_start', 'schedule', `${opp.title} — Starts`, opp.eventStart, false);
      addEvent('pitch', 'schedule', `${opp.title} — Pitch Slot`, opp.pitchSlotTime, false);
    }

    if (prefs.includeDecisions) {
      addEvent('judging', 'decision', `${opp.title} — Judging Opens`, opp.judgingStarts, false);
      addEvent('winners', 'decision', `${opp.title} — Results`, opp.winnersAnnounced, false);
    }

    if (prefs.includeWorkspaceTasks && Array.isArray(ws.tasks)) {
      for (const task of ws.tasks) {
        if (task.completed || !task.dueDate) continue;
        addEvent(
          `task::${task.id}`,
          'task',
          `${opp.title} — ${task.title}`,
          task.dueDate,
          false,
          task.id
        );
      }
    }
  }

  return events.sort(
    (a, b) => new Date(a.syncedDateIso).getTime() - new Date(b.syncedDateIso).getTime()
  );
}

/**
 * Identify calendar days where 2+ distinct opportunities collide on official cutoffs or live sessions.
 * Personal prep tasks are excluded from hard collision alerts because users can freely reschedule them.
 */
export function detectScheduleConflicts(
  events: SyncedCalendarEvent[],
  timezone: string
): ScheduleConflictWindow[] {
  const dayBuckets = new Map<string, { label: string; events: SyncedCalendarEvent[] }>();

  for (const ev of events) {
    if (ev.kind !== 'cutoff' && ev.kind !== 'schedule') continue;
    const d = new Date(ev.syncedDateIso);
    let dayKey: string;
    let label: string;
    try {
      dayKey = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(d);
      label = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        month: 'short',
        day: 'numeric',
      }).format(d);
    } catch {
      dayKey = d.toISOString().slice(0, 10);
      label = dayKey;
    }

    const bucket = dayBuckets.get(dayKey);
    if (bucket) {
      bucket.events.push(ev);
    } else {
      dayBuckets.set(dayKey, { label, events: [ev] });
    }
  }

  const conflicts: ScheduleConflictWindow[] = [];
  for (const [key, bucket] of dayBuckets.entries()) {
    const distinctOpps = new Set(bucket.events.map((e) => e.opportunityId));
    if (distinctOpps.size >= 2) {
      conflicts.push({
        key,
        dateLabel: bucket.label,
        events: bucket.events,
      });
    }
  }
  return conflicts;
}

/**
 * Return contextual countdown wording matched to the milestone kind ("Closes in", "Starts in", "Due in").
 */
export function getEventContextualUrgency(
  ev: SyncedCalendarEvent,
  nowMs: number
): { label: string; urgency: 'critical' | 'warning' | 'normal' | 'past' } {
  const target = new Date(ev.syncedDateIso).getTime();
  const diffMs = target - nowMs;

  if (diffMs <= 0) {
    const pastLabel =
      ev.kind === 'cutoff'
        ? 'Closed'
        : ev.kind === 'schedule'
          ? 'Passed'
          : ev.kind === 'task'
            ? 'Overdue'
            : 'Announced';
    return { label: pastLabel, urgency: 'past' };
  }

  const hoursRemaining = diffMs / (1000 * 60 * 60);
  const daysRemaining = Math.floor(hoursRemaining / 24);
  const prefix =
    ev.kind === 'cutoff'
      ? 'Closes in'
      : ev.kind === 'schedule'
        ? 'Starts in'
        : ev.kind === 'task'
          ? 'Due in'
          : 'In';

  if (hoursRemaining < 48) {
    return {
      label: `${prefix} ${Math.max(1, Math.floor(hoursRemaining))}h`,
      urgency: 'critical',
    };
  }
  if (daysRemaining <= 7) {
    return {
      label: `${prefix} ${daysRemaining}d`,
      urgency: 'warning',
    };
  }
  return {
    label: `${prefix} ${daysRemaining}d`,
    urgency: 'normal',
  };
}

function formatIcsUtc(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function formatIcsDateOnly(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10).replace(/-/g, '');
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Generate standards-compliant RFC 5545 iCalendar (.ics) content for synced events.
 */
export function generateIcsContent(
  events: SyncedCalendarEvent[],
  prefs: CalendarSyncPreferences
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rallybase//Deadline Sync//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Rallybase Deadlines',
    `X-WR-TIMEZONE:${prefs.timezone}`,
  ];

  const stamp = formatIcsUtc(new Date().toISOString());

  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id.replace(/[^a-zA-Z0-9_-]/g, '-')}@rallybase.app`);
    lines.push(`DTSTAMP:${stamp}`);

    if (ev.isAllDay) {
      const startDay = formatIcsDateOnly(ev.syncedDateIso);
      const nextDayIso = new Date(
        new Date(ev.syncedDateIso).getTime() + 24 * 60 * 60 * 1000
      ).toISOString();
      lines.push(`DTSTART;VALUE=DATE:${startDay}`);
      lines.push(`DTEND;VALUE=DATE:${formatIcsDateOnly(nextDayIso)}`);
    } else {
      const endTs = new Date(ev.syncedDateIso).getTime();
      const startTs = endTs - ev.durationMinutes * 60 * 1000;
      lines.push(`DTSTART:${formatIcsUtc(new Date(startTs).toISOString())}`);
      lines.push(`DTEND:${formatIcsUtc(new Date(endTs).toISOString())}`);
    }

    lines.push(`SUMMARY:${escapeIcsText(ev.displayTitle)}`);
    lines.push(
      `TRANSP:${prefs.availability === 'free' ? 'TRANSPARENT' : 'OPAQUE'}`
    );
    if (ev.location) {
      lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
    }
    lines.push(
      `DESCRIPTION:${escapeIcsText(
        `Stage: ${ev.stage} · Format: ${ev.format}\nOpen workspace in Rallybase`
      )}`
    );

    for (const interval of prefs.reminderIntervals) {
      const mins = INTERVAL_MINUTES_MAP[interval];
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(ev.displayTitle)}`);
      lines.push(`TRIGGER:-PT${mins}M`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Trigger a browser download of the generated .ics calendar file.
 */
export function downloadIcsFile(
  events: SyncedCalendarEvent[],
  prefs: CalendarSyncPreferences
): void {
  const ics = generateIcsContent(events, prefs);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'rallybase-deadlines.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
