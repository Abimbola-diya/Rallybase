import React from 'react';
import { Check, ExternalLink, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import { Opportunity, OpportunityType, ReminderInterval, WorkspaceRecord } from '../../types';
import {
  type CalendarAvailability,
  type CalendarBlockStyle,
  type CalendarSyncPreferences,
  type CalendarSyncScope,
} from '../../utils/calendarSync';

const SCOPE_OPTIONS: ReadonlyArray<{ id: CalendarSyncScope; label: string }> = [
  { id: 'active_only', label: 'Active only' },
  { id: 'all_saved', label: 'All saved' },
  { id: 'selected', label: 'Pick spaces' },
];

const TYPE_OPTIONS: ReadonlyArray<{ id: OpportunityType; label: string }> = [
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'event', label: 'Events' },
  { id: 'grant', label: 'Grants' },
  { id: 'venture_hub', label: 'Venture Hubs' },
];

const REMINDER_OPTIONS: ReadonlyArray<{ id: ReminderInterval; label: string }> = [
  { id: '14d', label: '14d' },
  { id: '7d', label: '7d' },
  { id: '3d', label: '3d' },
  { id: '24h', label: '24h' },
  { id: '3h', label: '3h' },
];

const BUFFER_OPTIONS: ReadonlyArray<{ id: 0 | 2 | 12 | 24; label: string }> = [
  { id: 0, label: 'On cutoff' },
  { id: 2, label: '2h early' },
  { id: 12, label: '12h early' },
  { id: 24, label: '1d early' },
];

const BLOCK_STYLE_OPTIONS: ReadonlyArray<{ id: CalendarBlockStyle; label: string }> = [
  { id: 'cutoff_marker', label: '30m marker' },
  { id: 'prep_sprint', label: '2h sprint' },
  { id: 'all_day', label: 'All-day' },
];

const AVAILABILITY_OPTIONS: ReadonlyArray<{ id: CalendarAvailability; label: string }> = [
  { id: 'free', label: 'Show Free' },
  { id: 'busy', label: 'Mark Busy' },
];

const SyncSwitchRow: React.FC<{
  label: string;
  hint?: string;
  enabled: boolean;
  onToggle: () => void;
}> = ({ label, hint, enabled, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={enabled}
    className="w-full flex items-center justify-between gap-2 py-2 text-left cursor-pointer"
  >
    <span className="min-w-0">
      <span className="text-[12.5px] font-medium text-[#27272A] block truncate">
        {label}
      </span>
      {hint && (
        <span className="text-[10.5px] text-[#71717A] block truncate">{hint}</span>
      )}
    </span>
    <span
      aria-hidden="true"
      className={`w-8 h-4.5 p-0.5 rounded-full transition-colors flex items-center shrink-0 ${
        enabled ? 'bg-[#2563EB] justify-end' : 'bg-[#D4D4D8] justify-start'
      }`}
    >
      <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
    </span>
  </button>
);

interface CalendarSyncControlsProps {
  prefs: CalendarSyncPreferences;
  onChange: (updates: Partial<CalendarSyncPreferences>) => void;
  savedWorkspaces: Record<string, WorkspaceRecord>;
  opportunities: Opportunity[];
}

/**
 * Shared calendar sync configuration sections rendered inside CalendarSyncSidePanel.
 */
export const CalendarSyncControls: React.FC<CalendarSyncControlsProps> = ({
  prefs,
  onChange,
  savedWorkspaces,
  opportunities,
}) => {
  const webcalUrl = `webcal://rallybase.app/api/calendar/subscribe?token=${prefs.feedToken}`;

  const savedEntries = Object.values(savedWorkspaces)
    .map((ws) => {
      const opp = opportunities.find((o) => o.id === ws.opportunityId);
      return opp ? { ws, opp } : null;
    })
    .filter((entry): entry is { ws: WorkspaceRecord; opp: Opportunity } => Boolean(entry));

  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  return (
    <div className="space-y-5">
      {/* Destinations */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Destinations
        </h3>

        <div className="bg-[#F6F6F7] rounded-2xl p-3 space-y-2.5">
          {/* Google Calendar row */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-rose-700 font-bold text-[11px] shrink-0"
              >
                G
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[#18181B] truncate">
                  Google Calendar
                </div>
                <div className="text-[10.5px] text-[#71717A] truncate">
                  {prefs.googleConnected
                    ? 'Sub-calendar: Rallybase Deadlines'
                    : 'Not connected'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !prefs.googleConnected;
                onChange({ googleConnected: next });
                toast.success(
                  next
                    ? 'Syncing to Google sub-calendar'
                    : 'Paused Google Calendar sync'
                );
              }}
              aria-pressed={prefs.googleConnected}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition-colors cursor-pointer ${
                prefs.googleConnected
                  ? 'bg-[#18181B] text-white'
                  : 'bg-white text-[#27272A] hover:bg-[#EAEAEF]'
              }`}
            >
              {prefs.googleConnected ? 'Syncing' : 'Connect'}
            </button>
          </div>

          {/* Apple Calendar row */}
          <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-black/[0.06]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#18181B] shrink-0"
              >
                <Smartphone className="w-3.5 h-3.5 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[#18181B] truncate">
                  Apple Calendar
                </div>
                <div className="text-[10.5px] text-[#71717A] truncate">
                  Auto-updating WebCal feed
                </div>
              </div>
            </div>
            <a
              href={webcalUrl}
              onClick={() => {
                onChange({ appleSubscribed: true });
                toast.success('Opened Apple Calendar subscription link');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EAEAEF] text-[11px] font-semibold text-[#18181B] inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Subscribe</span>
              <ExternalLink className="w-3 h-3 stroke-[2]" />
            </a>
          </div>
        </div>
      </div>

      {/* Which Spaces sync */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Which spaces sync
        </h3>

        <div role="group" aria-label="Space sync scope" className="grid grid-cols-3 gap-1.5">
          {SCOPE_OPTIONS.map((opt) => {
            const active = prefs.scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (
                    opt.id === 'selected' &&
                    prefs.selectedOpportunityIds.length === 0
                  ) {
                    onChange({
                      scope: 'selected',
                      selectedOpportunityIds: savedEntries.map((e) => e.opp.id),
                    });
                  } else {
                    onChange({ scope: opt.id });
                  }
                }}
                aria-pressed={active}
                className={`h-8 px-2 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Individual spaces checklist when scope === 'selected' */}
        {prefs.scope === 'selected' && (
          <div className="bg-[#F6F6F7] rounded-2xl px-3 py-1.5 space-y-0.5 max-h-40 overflow-y-auto">
            {savedEntries.length === 0 ? (
              <p className="py-2 text-[11.5px] text-[#71717A]">
                Save an opportunity to choose individual Spaces.
              </p>
            ) : (
              savedEntries.map(({ opp, ws }) => {
                const selected = prefs.selectedOpportunityIds.includes(opp.id);
                return (
                  <SyncSwitchRow
                    key={opp.id}
                    label={opp.title}
                    hint={`Stage: ${ws.stage}`}
                    enabled={selected}
                    onToggle={() =>
                      onChange({
                        selectedOpportunityIds: toggleItem(
                          prefs.selectedOpportunityIds,
                          opp.id
                        ),
                      })
                    }
                  />
                );
              })
            )}
          </div>
        )}

        {/* Type filter pills */}
        <div
          role="group"
          aria-label="Filter synced space types"
          className="grid grid-cols-2 gap-1.5"
        >
          {TYPE_OPTIONS.map((opt) => {
            const active = prefs.opportunityTypes.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChange({
                    opportunityTypes: toggleItem(prefs.opportunityTypes, opt.id),
                  })
                }
                aria-pressed={active}
                className={`h-8 px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white font-semibold'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {active && <Check className="w-3 h-3 stroke-[2.5] shrink-0" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Milestones included */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Milestones included
        </h3>
        <div className="bg-[#F6F6F7] rounded-2xl px-3.5 py-1.5 space-y-0.5">
          <SyncSwitchRow
            label="Submission & application cutoffs"
            enabled={prefs.includeCutoffs}
            onToggle={() => onChange({ includeCutoffs: !prefs.includeCutoffs })}
          />
          <SyncSwitchRow
            label="Event start & pitch slots"
            enabled={prefs.includeScheduleAndPitch}
            onToggle={() =>
              onChange({ includeScheduleAndPitch: !prefs.includeScheduleAndPitch })
            }
          />
          <SyncSwitchRow
            label="Personal task due dates"
            enabled={prefs.includeWorkspaceTasks}
            onToggle={() =>
              onChange({ includeWorkspaceTasks: !prefs.includeWorkspaceTasks })
            }
          />
          <SyncSwitchRow
            label="Judging & winner announcements"
            enabled={prefs.includeDecisions}
            onToggle={() => onChange({ includeDecisions: !prefs.includeDecisions })}
          />
          <SyncSwitchRow
            label="Auto-clear cutoffs once applied"
            hint="Removes alerts after submission"
            enabled={prefs.autoClearApplied}
            onToggle={() => onChange({ autoClearApplied: !prefs.autoClearApplied })}
          />
        </div>
      </div>

      {/* Reminder Cadence */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Reminder offsets
          <span className="ms-1.5 text-[11px] font-normal text-[#71717A]">
            (multi-select available)
          </span>
        </h3>
        <div role="group" aria-label="Reminder offsets" className="grid grid-cols-5 gap-1.5">
          {REMINDER_OPTIONS.map((opt) => {
            const active = prefs.reminderIntervals.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChange({
                    reminderIntervals: toggleItem(prefs.reminderIntervals, opt.id),
                  })
                }
                aria-pressed={active}
                className={`h-8 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Safety Buffer */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Submit-early buffer
        </h3>
        <div role="group" aria-label="Submit-early safety buffer" className="grid grid-cols-4 gap-1.5">
          {BUFFER_OPTIONS.map((opt) => {
            const active = prefs.safetyBufferHours === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ safetyBufferHours: opt.id })}
                aria-pressed={active}
                className={`h-8 px-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Calendar Behavior & Privacy */}
      <div className="space-y-2.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          Calendar behavior & privacy
        </h3>

        <div role="group" aria-label="Calendar block style" className="grid grid-cols-3 gap-1.5">
          {BLOCK_STYLE_OPTIONS.map((opt) => {
            const active = prefs.blockStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ blockStyle: opt.id })}
                aria-pressed={active}
                className={`h-8 px-2 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Calendar availability" className="grid grid-cols-2 gap-1.5">
          {AVAILABILITY_OPTIONS.map((opt) => {
            const active = prefs.availability === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ availability: opt.id })}
                aria-pressed={active}
                className={`h-8 px-2.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F6] text-[#3F3F46] hover:bg-[#EAEAEF]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="bg-[#F6F6F7] rounded-2xl px-3.5 py-1.5 space-y-0.5">
          <SyncSwitchRow
            label="Private titles on shared calendars"
            hint='Shows "Submission Window" instead of title'
            enabled={prefs.privateTitles}
            onToggle={() => onChange({ privateTitles: !prefs.privateTitles })}
          />
          <div className="flex items-center justify-between gap-2 py-2 border-t border-black/[0.06]">
            <span className="text-[12px] font-medium text-[#52525B]">Timezone</span>
            <span className="text-[11px] font-mono font-semibold text-[#18181B] truncate">
              {prefs.timezone}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
