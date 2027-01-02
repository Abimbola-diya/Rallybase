import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, ChevronsRight, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useLayoutShellStore } from '../../store/useLayoutShellStore';
import { buildSyncedCalendarEvents } from '../../utils/calendarSync';
import { CalendarSyncControls } from './CalendarSyncControls';

/**
 * Right-docked desktop Outbound Calendar Sync configurator opened from Spaces ("Sync deadlines to calendar ->").
 * Focused strictly on exporting Rallybase deadlines into external calendars without duplicating the /calendar workbench.
 */
export const CalendarSyncSidePanel: React.FC = () => {
  const isOpen = useLayoutShellStore((s) => s.calendarPanelOpen);
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <CalendarSyncSidePanelInner
          key="calendar-panel"
          shouldReduceMotion={Boolean(shouldReduceMotion)}
        />
      )}
    </AnimatePresence>
  );
};

const CalendarSyncSidePanelInner: React.FC<{ shouldReduceMotion: boolean }> = ({
  shouldReduceMotion,
}) => {
  const closePanel = useLayoutShellStore((s) => s.closeCalendarPanel);
  const calendarPrefs = useLayoutShellStore((s) => s.calendarPrefs);
  const updateCalendarPrefs = useLayoutShellStore((s) => s.updateCalendarPrefs);
  const resetCalendarPrefs = useLayoutShellStore((s) => s.resetCalendarPrefs);

  const savedWorkspaces = useWorkspaceStore((s) => s.savedWorkspaces);
  const allOpportunities = useAllOpportunities();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel]);

  const syncedEvents = useMemo(
    () => buildSyncedCalendarEvents(savedWorkspaces, allOpportunities, calendarPrefs),
    [savedWorkspaces, allOpportunities, calendarPrefs]
  );

  const syncedSpaceCount = useMemo(
    () => new Set(syncedEvents.map((e) => e.opportunityId)).size,
    [syncedEvents]
  );

  const activeDestinations = useMemo(() => {
    const list: string[] = [];
    if (calendarPrefs.googleConnected) list.push('Google');
    if (calendarPrefs.appleSubscribed) list.push('Apple');
    return list.length > 0 ? list.join(' · ') : 'No destination connected';
  }, [calendarPrefs.googleConnected, calendarPrefs.appleSubscribed]);

  const handleSaveDone = () => {
    toast.success(
      `Calendar sync active · ${syncedEvents.length} milestone${
        syncedEvents.length === 1 ? '' : 's'
      } synced`
    );
    closePanel();
  };

  return (
    <motion.aside
      aria-label="Sync deadlines to calendar"
      initial={shouldReduceMotion ? { opacity: 1 } : { width: 0, opacity: 0 }}
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { width: 'var(--rec-panel-w)', opacity: 1 }
      }
      exit={shouldReduceMotion ? { opacity: 0 } : { width: 0, opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="hidden md:flex flex-shrink-0 [--rec-panel-w:332px] lg:[--rec-panel-w:368px] xl:[--rec-panel-w:388px] h-full overflow-hidden bg-white md:rounded-2xl"
    >
      <div className="w-[var(--rec-panel-w)] h-full flex flex-col bg-white text-[#18181B]">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-2.5 shrink-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-[#18181B] truncate">
            Sync deadlines
          </h2>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to="/calendar"
              onClick={closePanel}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:text-[#991B1B] px-1.5 py-1 rounded-md transition-colors"
            >
              <span>Open calendar</span>
              <ArrowRight className="w-3 h-3 stroke-[2.2]" />
            </Link>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close calendar sync sidebar"
              title="Close panel"
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Scrollable Outbound Configuration */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 pb-4 space-y-5"
        >
          {/* Calm Outbound Pipe Summary (no duplicate calendar event list) */}
          <div className="bg-[#F6F6F7] rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5">
            <Calendar className="w-3.5 h-3.5 text-[#52525B] stroke-[2] shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[12px] font-semibold text-[#18181B] leading-snug">
                Exporting {syncedEvents.length} milestone{syncedEvents.length === 1 ? '' : 's'} across{' '}
                {syncedSpaceCount} {syncedSpaceCount === 1 ? 'Space' : 'Spaces'}
              </p>
              <p className="text-[11px] text-[#71717A] leading-snug truncate">
                {activeDestinations} ·{' '}
                {calendarPrefs.safetyBufferHours === 0
                  ? 'Exact cutoff'
                  : `${calendarPrefs.safetyBufferHours}h early`}{' '}
                · {calendarPrefs.availability === 'free' ? 'Free' : 'Busy'}
              </p>
            </div>
          </div>

          <CalendarSyncControls
            prefs={calendarPrefs}
            onChange={updateCalendarPrefs}
            savedWorkspaces={savedWorkspaces}
            opportunities={allOpportunities}
          />
        </div>

        {/* Pinned Footer */}
        <div className="px-4 sm:px-5 pt-2.5 pb-3.5 border-t border-[#F4F4F5] space-y-2 shrink-0 bg-white">
          <button
            type="button"
            onClick={handleSaveDone}
            className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Save & sync deadlines
          </button>
          <button
            type="button"
            onClick={() => {
              resetCalendarPrefs();
              toast.info('Reset calendar sync preferences to defaults');
            }}
            className="w-full py-1 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#71717A] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset defaults</span>
          </button>
        </div>
      </div>
    </motion.aside>
  );
};
