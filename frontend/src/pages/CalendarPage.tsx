import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarDays,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutList,
  MapPin,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { OpportunityType, WorkspaceRecord } from '../types';
import { useAllOpportunities, useWorkspaceStore } from '../store/useWorkspaceStore';
import { useLayoutShellStore } from '../store/useLayoutShellStore';
import {
  type CalendarMilestoneKind,
  type SyncedCalendarEvent,
  buildSyncedCalendarEvents,
  detectScheduleConflicts,
  getEventContextualUrgency,
} from '../utils/calendarSync';
import { formatEventDate } from '../utils/dateUtils';
import { CalendarSyncModal } from '../components/calendar/CalendarSyncModal';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const KIND_STYLES: Record<
  CalendarMilestoneKind,
  { label: string; pill: string; dot: string }
> = {
  cutoff: {
    label: 'Cutoff',
    pill: 'bg-red-50 text-[#DC2626] border border-red-200/80',
    dot: 'bg-[#DC2626]',
  },
  schedule: {
    label: 'Event / Pitch',
    pill: 'bg-blue-50 text-[#2563EB] border border-blue-200/80',
    dot: 'bg-[#2563EB]',
  },
  task: {
    label: 'Prep Task',
    pill: 'bg-[#F4F4F6] text-[#18181B] border border-[#E4E4E7]',
    dot: 'bg-[#18181B]',
  },
  decision: {
    label: 'Decision',
    pill: 'bg-purple-50 text-[#7C3AED] border border-purple-200/80',
    dot: 'bg-[#7C3AED]',
  },
};

type ViewMode = 'month' | 'sprint' | 'agenda';
type CategoryFilter = 'all' | 'hackathon' | 'event' | 'funding';

function matchesCategoryFilter(type: OpportunityType, cat: CategoryFilter): boolean {
  if (cat === 'all') return true;
  if (cat === 'funding') return type === 'grant' || type === 'venture_hub';
  return type === cat;
}

function toDayKey(date: Date, timezone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function formatDayHeading(dayKey: string): string {
  const parts = dayKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dayKey;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function buildMonthCells(year: number, monthIndex: number): Array<{ date: Date; inMonth: boolean }> {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, monthIndex, 1 - startOffset);

  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      date: cellDate,
      inMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export const CalendarPage: React.FC = () => {
  const savedWorkspaces = useWorkspaceStore((s) => s.savedWorkspaces);
  const toggleWorkspaceTask = useWorkspaceStore((s) => s.toggleWorkspaceTask);
  const addWorkspaceTask = useWorkspaceStore((s) => s.addWorkspaceTask);
  const setWorkspaceStage = useWorkspaceStore((s) => s.setWorkspaceStage);
  const allOpportunities = useAllOpportunities();

  const calendarPrefs = useLayoutShellStore((s) => s.calendarPrefs);
  const toggleCalendarPanel = useLayoutShellStore((s) => s.toggleCalendarPanel);

  const [mountNow] = useState<number>(() => Date.now());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [kindFilter, setKindFilter] = useState<'all' | CalendarMilestoneKind>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [mobileSyncOpen, setMobileSyncOpen] = useState(false);

  // Inside Rallybase itself, always display clear project titles rather than outbound privacy placeholders.
  const workbenchPrefs = useMemo(
    () => ({ ...calendarPrefs, privateTitles: false }),
    [calendarPrefs]
  );

  const syncedEvents = useMemo(
    () => buildSyncedCalendarEvents(savedWorkspaces, allOpportunities, workbenchPrefs),
    [savedWorkspaces, allOpportunities, workbenchPrefs]
  );

  const initialAnchorDate = useMemo(() => {
    const nextUpcoming = syncedEvents.find(
      (ev) => new Date(ev.syncedDateIso).getTime() >= mountNow - 24 * 60 * 60 * 1000
    );
    return nextUpcoming ? new Date(nextUpcoming.syncedDateIso) : new Date(mountNow);
  }, [syncedEvents, mountNow]);

  const [cursorMonth, setCursorMonth] = useState<{ year: number; month: number }>(() => ({
    year: initialAnchorDate.getFullYear(),
    month: initialAnchorDate.getMonth(),
  }));
  const [selectedDayKey, setSelectedDayKey] = useState<string>(() =>
    toDayKey(initialAnchorDate, calendarPrefs.timezone)
  );

  const savedSpaceChoices = useMemo(() => {
    return Object.values(savedWorkspaces)
      .map((ws: WorkspaceRecord) => {
        const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
        return opp ? { ws, opp } : null;
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  }, [savedWorkspaces, allOpportunities]);

  const [newTaskSpaceId, setNewTaskSpaceId] = useState<string>(() => {
    const firstActive = savedSpaceChoices.find(
      (e) => e.ws.stage !== 'applied' && e.ws.stage !== 'results'
    );
    return firstActive?.opp.id ?? savedSpaceChoices[0]?.opp.id ?? '';
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const filteredEvents = useMemo(() => {
    return syncedEvents.filter((ev) => {
      if (kindFilter !== 'all' && ev.kind !== kindFilter) return false;
      if (!matchesCategoryFilter(ev.opportunityType, categoryFilter)) return false;
      return true;
    });
  }, [syncedEvents, kindFilter, categoryFilter]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, SyncedCalendarEvent[]>();
    for (const ev of filteredEvents) {
      const key = toDayKey(new Date(ev.syncedDateIso), calendarPrefs.timezone);
      const list = map.get(key);
      if (list) list.push(ev);
      else map.set(key, [ev]);
    }
    return map;
  }, [filteredEvents, calendarPrefs.timezone]);

  const conflicts = useMemo(
    () => detectScheduleConflicts(filteredEvents, calendarPrefs.timezone),
    [filteredEvents, calendarPrefs.timezone]
  );
  const conflictKeySet = useMemo(() => new Set(conflicts.map((c) => c.key)), [conflicts]);

  const todayKey = useMemo(
    () => toDayKey(new Date(mountNow), calendarPrefs.timezone),
    [mountNow, calendarPrefs.timezone]
  );
  const monthCells = useMemo(
    () => buildMonthCells(cursorMonth.year, cursorMonth.month),
    [cursorMonth.year, cursorMonth.month]
  );
  const monthTitle = new Date(cursorMonth.year, cursorMonth.month, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  // Build next 14 days for the Sprint view
  const sprintDays = useMemo(() => {
    const base = new Date(mountNow);
    return Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + idx);
      const key = toDayKey(d, calendarPrefs.timezone);
      return {
        key,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        events: eventsByDay.get(key) ?? [],
      };
    });
  }, [mountNow, calendarPrefs.timezone, eventsByDay]);

  // Group events into temporal buckets for Agenda view
  const agendaGroups = useMemo(() => {
    const urgent: SyncedCalendarEvent[] = [];
    const thisWeek: SyncedCalendarEvent[] = [];
    const later: SyncedCalendarEvent[] = [];
    const past: SyncedCalendarEvent[] = [];

    for (const ev of filteredEvents) {
      const diffHours = (new Date(ev.syncedDateIso).getTime() - mountNow) / (1000 * 60 * 60);
      if (diffHours < 0) past.push(ev);
      else if (diffHours <= 48) urgent.push(ev);
      else if (diffHours <= 24 * 7) thisWeek.push(ev);
      else later.push(ev);
    }

    return [
      { id: 'urgent', title: 'Next 48 hours', events: urgent },
      { id: 'week', title: 'This week', events: thisWeek },
      { id: 'later', title: 'Later ahead', events: later },
      { id: 'past', title: 'Earlier / passed', events: past },
    ].filter((g) => g.events.length > 0);
  }, [filteredEvents, mountNow]);

  const selectedDayEvents = eventsByDay.get(selectedDayKey) ?? [];

  const handleShiftMonth = (delta: number) => {
    const next = new Date(cursorMonth.year, cursorMonth.month + delta, 1);
    setCursorMonth({ year: next.getFullYear(), month: next.getMonth() });
  };

  const handleJumpToday = () => {
    const now = new Date(mountNow);
    setCursorMonth({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDayKey(toDayKey(now, calendarPrefs.timezone));
  };

  const handleOpenSyncSettings = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      toggleCalendarPanel();
    } else {
      setMobileSyncOpen(true);
    }
  };

  const handleAddPrepMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = newTaskSpaceId || savedSpaceChoices[0]?.opp.id;
    const trimmed = newTaskTitle.trim();
    if (!targetId || !trimmed) return;

    const parts = selectedDayKey.split('-').map(Number);
    const targetDate =
      parts.length === 3
        ? new Date(parts[0], parts[1] - 1, parts[2], 18, 0, 0)
        : new Date(mountNow + 24 * 60 * 60 * 1000);

    addWorkspaceTask(targetId, {
      title: trimmed,
      dueDate: targetDate.toISOString(),
      priority: 'high',
      completed: false,
      category: 'milestone',
    });
    setNewTaskTitle('');
    toast.success(`Added prep milestone for ${formatDayHeading(selectedDayKey)}`);
  };

  const handleToggleTaskDone = (ev: SyncedCalendarEvent) => {
    if (!ev.taskId) return;
    toggleWorkspaceTask(ev.opportunityId, ev.taskId);
    toast.success('Prep task completed', {
      action: {
        label: 'Undo',
        onClick: () => toggleWorkspaceTask(ev.opportunityId, ev.taskId!),
      },
    });
  };

  const handleMarkSpaceApplied = (ev: SyncedCalendarEvent) => {
    const prevStage = ev.stage;
    setWorkspaceStage(ev.opportunityId, 'applied');
    toast.success(`Marked "${ev.opportunityTitle}" as Applied`, {
      description: calendarPrefs.autoClearApplied
        ? 'Cutoff automatically cleared from your active calendar.'
        : undefined,
      action: {
        label: 'Undo',
        onClick: () => setWorkspaceStage(ev.opportunityId, prevStage),
      },
    });
  };

  return (
    <div className="space-y-6 sm:space-y-7 pb-16 min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight flex items-center gap-2.5 flex-wrap">
            <span>Calendar</span>
            <span className="text-sm font-medium text-[#63636B] font-mono tabular-nums">
              ({filteredEvents.length} milestones)
            </span>
          </h1>
          <p className="text-sm text-[#52525B] leading-relaxed max-w-[65ch]">
            Plan your build runway, spot overlapping cutoffs, and check deliverable readiness across saved Spaces.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* View Mode Switcher */}
          <div className="bg-[#F4F4F6] p-1 rounded-xl inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              aria-pressed={viewMode === 'month'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Month</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('sprint')}
              aria-pressed={viewMode === 'sprint'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'sprint'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>14d Sprint</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              aria-pressed={viewMode === 'agenda'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'agenda'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Agenda</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenSyncSettings}
            className="btn-tactile-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 min-h-[38px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 stroke-[2]" />
            <span>Sync settings</span>
          </button>
        </div>
      </div>

      {/* True Cutoff / Schedule Collision Banner */}
      {conflicts.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs text-amber-950 font-medium">
              <strong>
                {conflicts.length} schedule collision{conflicts.length > 1 ? 's' : ''}:
              </strong>{' '}
              Multiple Spaces overlap on {conflicts.map((c) => c.dateLabel).join(', ')}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const first = conflicts[0];
              const [y, m] = first.key.split('-').map(Number);
              if (y && m) {
                setCursorMonth({ year: y, month: m - 1 });
                setSelectedDayKey(first.key);
                setViewMode('month');
              }
            }}
            className="text-xs font-semibold text-amber-900 hover:underline self-start sm:self-auto shrink-0 cursor-pointer"
          >
            Inspect collision →
          </button>
        </div>
      )}

      {/* Filter Bar (Milestone Kind + Space Category) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="group" aria-label="Filter by milestone type" className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'All milestones' },
              { id: 'cutoff', label: 'Cutoffs' },
              { id: 'schedule', label: 'Events & pitches' },
              { id: 'task', label: 'Prep tasks' },
              { id: 'decision', label: 'Decisions' },
            ] as const
          ).map((tab) => {
            const active = kindFilter === tab.id;
            const dotClass = tab.id === 'all' ? 'bg-[#18181B]' : KIND_STYLES[tab.id].dot;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {tab.id !== 'all' && (
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : dotClass}`}
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Filter by space category" className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'All categories' },
              { id: 'hackathon', label: 'Hackathons' },
              { id: 'event', label: 'Events' },
              { id: 'funding', label: 'Funding' },
            ] as const
          ).map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-white border border-[#E4E4E7] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid: Temporal Canvas Left + Day & Readiness Execution Inspector Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 min-w-0">
          {filteredEvents.length === 0 ? (
            <div className="surface-card p-10 sm:p-14 rounded-2xl text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#F4F4F6] flex items-center justify-center text-[#52525B] mx-auto">
                <CalendarIcon className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#18181B]">
                  No milestones match these filters
                </h2>
                <p className="text-sm text-[#52525B] max-w-md mx-auto">
                  Reset your category or milestone filters above, or open Sync settings to adjust which Spaces are active.
                </p>
              </div>
              <Link
                to="/discover"
                className="btn-tactile-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[40px]"
              >
                <Compass className="w-4 h-4 stroke-[2]" />
                <span>Explore Discover</span>
              </Link>
            </div>
          ) : viewMode === 'month' ? (
            <div className="bg-white rounded-2xl border border-[#E4E4E7] overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-[#F4F4F5] flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#18181B] tracking-tight">
                  {monthTitle}
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleShiftMonth(-1)}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-lg bg-[#F4F4F6] hover:bg-[#EAEAEF] flex items-center justify-center text-[#18181B] cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleJumpToday}
                    className="px-3 h-8 rounded-lg bg-[#F4F4F6] hover:bg-[#EAEAEF] text-xs font-semibold text-[#18181B] cursor-pointer transition-colors"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShiftMonth(1)}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-lg bg-[#F4F4F6] hover:bg-[#EAEAEF] flex items-center justify-center text-[#18181B] cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 border-b border-[#F4F4F5] bg-[#FAFAFB]">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2 px-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#71717A]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {monthCells.map(({ date, inMonth }, idx) => {
                  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
                    2,
                    '0'
                  )}-${String(date.getDate()).padStart(2, '0')}`;
                  const dayEvents = eventsByDay.get(key) ?? [];
                  const isToday = key === todayKey;
                  const isSelected = key === selectedDayKey;
                  const hasConflict = conflictKeySet.has(key);

                  return (
                    <button
                      key={key + idx}
                      type="button"
                      onClick={() => setSelectedDayKey(key)}
                      className={`min-h-[88px] sm:min-h-[104px] p-1.5 sm:p-2 border-b border-r border-[#F4F4F5] text-left flex flex-col gap-1 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#F4F4F6] ring-1 ring-inset ring-[#18181B]/20'
                          : inMonth
                            ? 'bg-white hover:bg-[#FAFAFB]'
                            : 'bg-[#FAFAFB]/60 text-[#A1A1AA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span
                          className={`w-6 h-6 rounded-full text-[11.5px] font-semibold inline-flex items-center justify-center tabular-nums ${
                            isToday
                              ? 'bg-[#18181B] text-white'
                              : inMonth
                                ? 'text-[#18181B]'
                                : 'text-[#A1A1AA]'
                          }`}
                        >
                          {date.getDate()}
                        </span>
                        {hasConflict && (
                          <span
                            title="Multiple opportunities overlap on this day"
                            className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                          />
                        )}
                      </div>

                      <div className="space-y-1 w-full min-w-0">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${
                              KIND_STYLES[ev.kind].pill
                            }`}
                          >
                            {ev.displayTitle}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px] font-semibold text-[#71717A] px-1">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : viewMode === 'sprint' ? (
            /* 14-Day Sprint Runway View */
            <div className="space-y-2.5">
              {sprintDays.map((day) => {
                const isSelected = day.key === selectedDayKey;
                const isToday = day.key === todayKey;
                return (
                  <div
                    key={day.key}
                    onClick={() => setSelectedDayKey(day.key)}
                    className={`rounded-2xl border p-3.5 sm:p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F8F8FA] border-[#18181B]/30'
                        : 'bg-white border-[#E4E4E7] hover:bg-[#FAFAFB]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isToday
                              ? 'bg-[#18181B] text-white'
                              : 'bg-[#F4F4F6] text-[#18181B]'
                          }`}
                        >
                          {isToday ? 'Today' : day.dayName}
                        </span>
                        <span className="text-xs font-semibold text-[#52525B]">
                          {day.dateLabel}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
                        {day.events.length === 0
                          ? 'Open day'
                          : `${day.events.length} item${day.events.length > 1 ? 's' : ''}`}
                      </span>
                    </div>

                    {day.events.length > 0 && (
                      <div className="space-y-1.5">
                        {day.events.map((ev) => (
                          <div
                            key={ev.id}
                            className="flex items-center justify-between gap-2 bg-[#F6F6F7] rounded-xl px-3 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                                  KIND_STYLES[ev.kind].pill
                                }`}
                              >
                                {KIND_STYLES[ev.kind].label}
                              </span>
                              <Link
                                to={`/workspaces/${ev.opportunityId}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs font-semibold text-[#18181B] hover:underline truncate"
                              >
                                {ev.displayTitle}
                              </Link>
                            </div>
                            <span className="text-[11px] text-[#52525B] font-mono shrink-0">
                              {ev.mandatoryTotal > 0
                                ? `${ev.mandatoryDone}/${ev.mandatoryTotal} ready`
                                : ev.stage}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* Chronological Runway Agenda View */
            <div className="space-y-5">
              {agendaGroups.map((group) => (
                <div key={group.id} className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#71717A] px-1">
                    {group.title} ({group.events.length})
                  </h2>
                  <div className="bg-white rounded-2xl border border-[#E4E4E7] divide-y divide-[#F4F4F5]">
                    {group.events.map((ev) => {
                      const rel = getEventContextualUrgency(ev, mountNow);
                      const readyPct =
                        ev.mandatoryTotal > 0
                          ? Math.round((ev.mandatoryDone / ev.mandatoryTotal) * 100)
                          : 100;

                      return (
                        <div
                          key={ev.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFB] transition-colors"
                        >
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                                  KIND_STYLES[ev.kind].pill
                                }`}
                              >
                                {KIND_STYLES[ev.kind].label}
                              </span>
                              <Link
                                to={`/workspaces/${ev.opportunityId}`}
                                className="text-sm font-semibold text-[#18181B] hover:underline truncate"
                              >
                                {ev.displayTitle}
                              </Link>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap text-xs text-[#52525B]">
                              <span>{formatEventDate(ev.syncedDateIso)}</span>
                              {ev.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {ev.location}
                                </span>
                              )}
                              {ev.mandatoryTotal > 0 && (
                                <span className="font-mono text-[11px] font-semibold text-[#18181B]">
                                  Readiness: {ev.mandatoryDone}/{ev.mandatoryTotal} ({readyPct}%)
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span
                              className={`text-xs font-mono font-semibold tabular-nums ${
                                rel.urgency === 'critical'
                                  ? 'text-[#DC2626]'
                                  : rel.urgency === 'warning'
                                    ? 'text-amber-700'
                                    : 'text-[#52525B]'
                              }`}
                            >
                              {rel.label}
                            </span>

                            {ev.kind === 'task' && ev.taskId && (
                              <button
                                type="button"
                                onClick={() => handleToggleTaskDone(ev)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#F4F4F6] hover:bg-[#18181B] hover:text-white text-[11px] font-semibold text-[#18181B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Check className="w-3 h-3 stroke-[2.4]" />
                                <span>Done</span>
                              </button>
                            )}

                            <Link
                              to={`/workspaces/${ev.opportunityId}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:text-[#991B1B]"
                            >
                              <span>Open</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Day & Execution Inspector (Zero Sync Settings Duplication) */}
        <aside
          aria-label="Selected day details and prep planner"
          className="xl:col-span-4 bg-white rounded-2xl border border-[#E4E4E7] p-4 sm:p-5 space-y-5 xl:sticky xl:top-5"
        >
          <div className="space-y-1 pb-3 border-b border-[#F4F4F5]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                Day Inspector
              </span>
              <span className="text-xs font-mono font-semibold text-[#18181B] tabular-nums">
                {selectedDayEvents.length} item{selectedDayEvents.length === 1 ? '' : 's'}
              </span>
            </div>
            <h2 className="text-base font-bold text-[#18181B] tracking-tight">
              {formatDayHeading(selectedDayKey)}
            </h2>
          </div>

          {selectedDayEvents.length === 0 ? (
            <div className="rounded-xl bg-[#F6F6F7] p-4 text-xs text-[#52525B] leading-relaxed">
              No deadlines or tasks on this date yet. Select a highlighted day or schedule a prep milestone below.
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDayEvents.map((ev) => {
                const rel = getEventContextualUrgency(ev, mountNow);
                const isApplied = ev.stage === 'applied' || ev.stage === 'results';

                return (
                  <div
                    key={ev.id}
                    className="rounded-2xl bg-[#F6F6F7] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                          KIND_STYLES[ev.kind].pill
                        }`}
                      >
                        {KIND_STYLES[ev.kind].label}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-semibold tabular-nums ${
                          rel.urgency === 'critical'
                            ? 'text-[#DC2626]'
                            : rel.urgency === 'warning'
                              ? 'text-amber-700'
                              : 'text-[#52525B]'
                        }`}
                      >
                        {rel.label}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-[13px] font-semibold text-[#18181B] leading-snug">
                        {ev.displayTitle}
                      </h3>
                      <p className="text-[11.5px] text-[#52525B]">
                        {formatEventDate(ev.syncedDateIso)}
                        {ev.location ? ` · ${ev.location}` : ` · ${ev.format}`}
                      </p>
                    </div>

                    {/* Readiness Progress Meter */}
                    {ev.mandatoryTotal > 0 && (
                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#52525B] font-medium">
                            Deliverables ready
                          </span>
                          <span className="font-mono font-semibold text-[#18181B]">
                            {ev.mandatoryDone}/{ev.mandatoryTotal}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#18181B] transition-all"
                            style={{
                              width: `${Math.round(
                                (ev.mandatoryDone / ev.mandatoryTotal) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Execution Actions */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ev.kind === 'task' && ev.taskId && (
                          <button
                            type="button"
                            onClick={() => handleToggleTaskDone(ev)}
                            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#18181B] hover:text-white text-[11px] font-semibold text-[#18181B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Check className="w-3 h-3 stroke-[2.4]" />
                            <span>Complete</span>
                          </button>
                        )}
                        {ev.kind === 'cutoff' && !isApplied && (
                          <button
                            type="button"
                            onClick={() => handleMarkSpaceApplied(ev)}
                            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-700 hover:text-white text-[11px] font-semibold text-[#18181B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3 stroke-[2.2]" />
                            <span>Mark applied</span>
                          </button>
                        )}
                      </div>

                      <Link
                        to={`/workspaces/${ev.opportunityId}`}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#DC2626] hover:text-[#991B1B]"
                      >
                        <span>Open space</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Direct Execution Planner: Schedule a Prep Task right onto Selected Day */}
          {savedSpaceChoices.length > 0 && (
            <form
              onSubmit={handleAddPrepMilestone}
              className="pt-3 border-t border-[#F4F4F5] space-y-2.5"
            >
              <label
                htmlFor="calendar-add-task-title"
                className="text-xs font-semibold text-[#18181B] block"
              >
                Schedule prep task for this day
              </label>
              <select
                aria-label="Target workspace for prep task"
                value={newTaskSpaceId}
                onChange={(e) => setNewTaskSpaceId(e.target.value)}
                className="w-full h-9 rounded-xl bg-[#F4F4F6] px-3 text-xs font-medium text-[#18181B] focus:outline-none"
              >
                {savedSpaceChoices.map(({ opp }) => (
                  <option key={opp.id} value={opp.id}>
                    {opp.title}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <input
                  id="calendar-add-task-title"
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Record 2-min demo walkthrough"
                  className="flex-1 min-w-0 h-9 rounded-xl bg-[#F4F4F6] px-3 text-xs text-[#18181B] placeholder:text-[#71717A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="h-9 px-3 rounded-xl bg-[#18181B] hover:bg-[#27272A] disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>

      {/* Mobile sync fallback modal */}
      <CalendarSyncModal
        isOpen={mobileSyncOpen}
        onClose={() => setMobileSyncOpen(false)}
      />
    </div>
  );
};
