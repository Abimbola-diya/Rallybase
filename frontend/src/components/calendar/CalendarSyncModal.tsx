import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ExternalLink, Smartphone } from 'lucide-react';
import { AccessibleModal } from '../ui/AccessibleModal';
import { toast } from 'sonner';
import { useLayoutShellStore } from '../../store/useLayoutShellStore';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  opportunityTitle?: string;
  isGoogleSynced?: boolean;
  onToggleGoogleSync?: (synced: boolean) => void;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  opportunityTitle,
  isGoogleSynced = false,
  onToggleGoogleSync,
}) => {
  const calendarPrefs = useLayoutShellStore((s) => s.calendarPrefs);
  const updateCalendarPrefs = useLayoutShellStore((s) => s.updateCalendarPrefs);

  const webcalUrl = `webcal://rallybase.app/api/calendar/subscribe?token=${calendarPrefs.feedToken}`;

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId="calendar-sync-title"
      descriptionId="calendar-sync-desc"
      maxWidthClass="max-w-lg"
      title="Calendar sync"
      description="Keep submission deadlines synced across all of your devices."
      icon={<Calendar className="w-4 h-4 stroke-[1.75]" />}
      closeLabel="Close calendar sync dialog"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full">
          <Link
            to="/calendar"
            onClick={onClose}
            className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-[#DC2626] hover:text-[#991B1B] py-1.5"
          >
            <span>Open full calendar & rules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile-primary px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[40px]"
          >
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {opportunityTitle && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F4F6] text-xs text-[#52525B]">
            <span>Configuring deadlines for</span>{' '}
            <strong className="text-[#18181B] font-semibold">{opportunityTitle}</strong>
          </div>
        )}

        {/* Google Calendar Section */}
        <div className="p-4 rounded-2xl bg-[#F4F4F6] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-rose-700 font-bold text-xs flex-shrink-0"
              >
                G
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#18181B]">Google Calendar</h3>
                <p className="text-xs text-[#52525B] truncate">
                  {calendarPrefs.googleConnected ? 'Syncing to Rallybase Deadlines' : 'Not connected'}
                </p>
              </div>
            </div>

            {calendarPrefs.googleConnected ? (
              <button
                type="button"
                onClick={() => {
                  const next = !isGoogleSynced;
                  onToggleGoogleSync?.(next);
                  toast.success(next ? 'Synced deadline to Google Calendar' : 'Removed from Google Calendar');
                }}
                aria-pressed={isGoogleSynced}
                className={`px-4 py-2 rounded-xl text-xs font-semibold w-full sm:w-auto text-center justify-center transition-[transform,background-color,color] duration-150 active:scale-[0.96] min-h-[38px] flex-shrink-0 ${
                  isGoogleSynced
                    ? 'bg-[#047857] hover:bg-emerald-800 text-white'
                    : 'btn-tactile-secondary bg-white'
                }`}
              >
                {isGoogleSynced ? 'Synced' : 'Sync deadline'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  updateCalendarPrefs({ googleConnected: true });
                  toast.success('Connected Google Calendar');
                }}
                className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold w-full sm:w-auto text-center justify-center min-h-[38px] flex-shrink-0"
              >
                Connect account
              </button>
            )}
          </div>
          <p className="text-xs text-[#52525B] leading-relaxed text-pretty">
            Creates a calendar block ending at submission cutoff with a direct link back to your workspace.
          </p>
        </div>

        {/* Apple Calendar Section */}
        <div className="p-4 rounded-2xl bg-[#F4F4F6] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#18181B] flex-shrink-0"
              >
                <Smartphone className="w-4 h-4 stroke-[1.75]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#18181B]">Apple Calendar (iOS & macOS)</h3>
                <p className="text-xs text-[#52525B]">Subscribed calendar feed</p>
              </div>
            </div>
            <a
              href={webcalUrl}
              className="btn-tactile-secondary bg-white inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium w-full sm:w-auto min-h-[38px] flex-shrink-0"
            >
              <span>Subscribe</span>
              <ExternalLink aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B] stroke-[1.75]" />
            </a>
          </div>
          <p className="text-xs text-[#52525B] leading-relaxed text-pretty">
            Subscribes Apple Calendar via WebCal and updates automatically when dates change.
          </p>
        </div>
      </div>
    </AccessibleModal>
  );
};
