import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Megaphone } from 'lucide-react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export const DiscoverOrganizerBanner: React.FC = () => {
  const navigate = useNavigate();
  const setRole = useWorkspaceStore((state) => state.setRole);
  const activeRole = useWorkspaceStore((state) => state.activeRole);

  const handleEnterOrganizer = (targetPath: '/organizer' | '/organizer/events') => {
    setRole('organizer');
    navigate(targetPath);
  };

  return (
    <section
      data-discover-organizer-banner
      aria-label="Host an opportunity on Rally"
      className="rounded-2xl border border-[#18181B]/45 bg-[#FAFAFB] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-xl bg-[#09090B] text-white flex items-center justify-center shrink-0 mt-0.5"
        >
          <Megaphone className="w-4 h-4 stroke-[2]" />
        </div>
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[15px] sm:text-base font-bold text-[#18181B] tracking-tight">
              Running a hackathon, grant, or cohort?
            </h2>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-[#E4E4E7] text-[#52525B]">
              Organizer Mode
            </span>
          </div>
          <p className="text-[12.5px] sm:text-[13px] text-[#52525B] max-w-[62ch] leading-relaxed">
            Publish tracks, give builders pre-configured Spaces, and review project submissions in one place.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => handleEnterOrganizer('/organizer/events')}
          className="btn-tactile-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CalendarPlus className="w-3.5 h-3.5 text-[#52525B]" aria-hidden="true" />
          <span>Hosted events</span>
        </button>

        <button
          type="button"
          onClick={() => handleEnterOrganizer('/organizer')}
          className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>
            {activeRole === 'organizer' ? 'Open Organizer Studio' : 'Switch to Organizer'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
