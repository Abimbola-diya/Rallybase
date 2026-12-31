import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Megaphone, Plus } from 'lucide-react';
import organizerMegaphoneSvg from '../../assets/organizer-megaphone.svg';
import { CreateOpportunityModal } from '../organizer/CreateOpportunityModal';
import { BentoCtaGridOverlay } from '../workspace/SpacesFocusCard';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

const HOST_SUNBURST_COBALT = '#1D4ED8';

/**
 * Radiating sunburst mark paired beside the Host section heading.
 */
const HostSunburstMark: React.FC<{ color: string; className?: string }> = ({
  color,
  className = '',
}) => (
  <svg
    width="552"
    height="293"
    viewBox="0 0 552 293"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M358.523 0C378.726 7.63965 399.169 15.8711 419.305 23.7764C406.991 61.583 386.828 110.891 372.531 148.739C381.941 139.175 396.352 127.175 406.775 117.966L469.456 62.6894C482.968 75.751 500.645 93.0723 514.764 105.004C487.348 133.663 452.07 167.292 423.308 195.065C461.184 194.281 509.114 198.308 548.229 198.76C548.955 224.106 549.946 249.445 551.203 274.771C371.267 275.876 191.392 281.756 11.7676 292.402C9.59766 276.892 7.25195 261.405 4.73145 245.947C3.41016 235.946 1.59961 225.583 0 215.589C37.8359 213.721 80.2813 213.43 117.54 210.497C90.6533 182.86 56.1807 151.647 27.9551 124.506C38.0371 112.448 49.0928 99.6758 58.5029 87.2168C91.4512 113.777 124.614 144.982 157.814 170.628C143.498 133.101 124.858 90.7588 109.289 53.2851C129.157 44.7236 151.714 37.2724 172.203 28.7861C191.076 64.0898 211.965 99.8252 231.373 135.07C224.832 96.1465 226.108 45.3389 220.098 6.72264C241.186 4.99803 262.288 3.46386 283.403 2.12011C287.675 42.9873 295.006 89.5215 300.636 130.585C317.628 88.8554 339.998 41.6377 358.523 0Z"
      fill={color}
    />
  </svg>
);

/**
 * Editorial organizer section header + Obsidian Stage split banner with
 * edge-synced square gridlines and engraved megaphone vector.
 */
export const DiscoverOrganizerBanner: React.FC = () => {
  const navigate = useNavigate();
  const setRole = useWorkspaceStore((state) => state.setRole);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const pendingReviewsCount = useMemo(
    () => organizerSubmissions.filter((s) => s.status === 'pending').length,
    [organizerSubmissions]
  );

  const handlePostOpportunity = () => {
    setRole('organizer');
    setIsCreateOpen(true);
  };

  const handleExploreHappening = () => {
    if (window.location.pathname === '/discover') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate('/discover');
  };

  const handleOpenInbox = () => {
    setRole('organizer');
    navigate('/organizer/submissions');
  };

  return (
    <section
      data-discover-organizer-banner
      data-host-design="obsidian-split"
      aria-labelledby="discover-organizer-heading"
      className="space-y-5 sm:space-y-6 min-w-0"
    >
      {/* Unified Section Header matching Spaces, Squads, and Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center gap-x-4 gap-y-3.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <div className="inline-flex items-end gap-3 sm:gap-4">
            <h2
              id="discover-organizer-heading"
              className="text-[40px] sm:text-[60px] lg:text-[62px] xl:text-[80px] font-extrabold tracking-[-0.035em] leading-[0.95] text-[#09090B]"
            >
              <span data-swarm-text data-swarm-beat={0.08} className="block whitespace-nowrap">
                Host
              </span>
            </h2>
            <span
              data-swarm-media
              data-swarm-beat={0.22}
              aria-hidden="true"
              className="inline-flex items-end shrink-0 pb-[2px] sm:pb-[3px] lg:pb-[4px]"
            >
              <HostSunburstMark
                color={HOST_SUNBURST_COBALT}
                className="h-[26px] sm:h-[37px] lg:h-[40px] xl:h-[50px] w-auto"
              />
            </span>
          </div>
        </div>

        <div className="sm:col-start-1 sm:row-start-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePostOpportunity}
            className="group inline-flex items-center gap-1.5 py-0.5 pe-1.5 text-left text-xs sm:text-[13px] font-semibold text-[#09090B] hover:text-[#52525B] focus-visible:text-[#52525B] hover:underline focus-visible:underline underline-offset-4 decoration-2 transition-colors duration-150 focus-visible:outline-none cursor-pointer"
          >
            <span
              data-swarm-pop
              data-swarm-beat={0.25}
              aria-hidden="true"
              className="inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-110"
            >
              <Megaphone className="w-3.5 h-3.5 stroke-[2.15]" />
            </span>
            <span data-swarm-text data-swarm-beat={0.29} className="whitespace-nowrap">
              List an event, grant, or programme
            </span>
            <ArrowRight
              data-swarm-quiet
              data-swarm-beat={0.4}
              aria-hidden="true"
              className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 shrink-0"
            />
          </button>
        </div>

        <div className="sm:col-start-2 sm:row-start-1 sm:self-center shrink-0 grid grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-[304px] sm:max-w-none sm:w-[304px] lg:w-[324px] xl:w-[356px]">
          <button
            type="button"
            data-swarm-box="btn"
            data-swarm-beat={0.16}
            onClick={handleOpenInbox}
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full border-[2px] sm:border-[2.5px] border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5] text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer"
          >
            <span data-swarm-text data-swarm-beat={0.3}>
              Inbox ({pendingReviewsCount})
            </span>
          </button>

          <button
            type="button"
            data-swarm-box="btn"
            data-swarm-shade="#27272A"
            data-swarm-beat={0.24}
            onClick={handlePostOpportunity}
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full border-[2px] sm:border-[2.5px] border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A] text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer"
          >
            <Plus
              data-swarm-quiet
              data-swarm-beat={0.45}
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.5] shrink-0"
              aria-hidden="true"
            />
            <span data-swarm-text data-swarm-beat={0.36}>
              Publish
            </span>
          </button>
        </div>
      </div>

      {/* Obsidian Stage Square Gridline Banner */}
      <div
        data-swarm-box="card"
        data-swarm-beat={0.14}
        className="relative overflow-hidden rounded-none bg-[#09090B] ring-1 ring-white/15 shadow-[0_18px_48px_rgba(9,9,11,0.28)] min-h-[234px] sm:min-h-[274px] flex items-stretch transition-colors duration-200"
      >
        <BentoCtaGridOverlay patternId="fine-grid" tone="black-bg" cellSize={24} />

        <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(240px,36%)] items-stretch">
          <div className="px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10 flex flex-col justify-center min-w-0">
            <div data-swarm-box="chip" data-swarm-beat={0.18} className="inline-flex">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.09em] shadow-2xs bg-white/10 border border-white/20 text-white/90">
                <span data-swarm-text data-swarm-beat={0.22}>
                  For Organisers
                </span>
              </span>
            </div>

            <h3
              data-swarm-text
              data-swarm-beat={0.26}
              className="mt-3.5 text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[24ch] text-white"
            >
              Got something for the tech community?
            </h3>

            <p
              data-swarm-text
              data-swarm-beat={0.36}
              className="mt-2.5 text-[13.5px] sm:text-[15px] max-w-[50ch] leading-relaxed text-white/70"
            >
              List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-swarm-box="btn"
                data-swarm-shade="#27272A"
                data-swarm-beat={0.44}
                onClick={handlePostOpportunity}
                className="px-6 py-3 rounded-full bg-white hover:bg-[#F4F4F5] text-[#09090B] text-[13px] sm:text-[13.5px] font-bold inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer shadow-sm"
              >
                <span data-swarm-text data-swarm-beat={0.5}>
                  Post an opportunity
                </span>
                <ArrowRight
                  data-swarm-quiet
                  data-swarm-beat={0.56}
                  className="w-4 h-4"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                data-swarm-box="btn"
                data-swarm-beat={0.52}
                onClick={handleExploreHappening}
                className="px-5 py-3 rounded-full border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white text-[13px] sm:text-[13.5px] font-bold inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer shadow-2xs"
              >
                <span data-swarm-text data-swarm-beat={0.58}>
                  Explore what&apos;s happening
                </span>
              </button>
            </div>
          </div>

          <div className="relative border-t md:border-t-0 md:border-l px-6 py-6 sm:px-8 flex flex-col items-center justify-center bg-[#FAFAFB] border-white/15">
            <BentoCtaGridOverlay patternId="fine-grid" tone="light-bg" cellSize={24} />
            <div
              data-swarm-pop
              data-swarm-beat={0.28}
              aria-hidden="true"
              className="relative z-10 flex items-center justify-center"
            >
              <img
                src={organizerMegaphoneSvg}
                alt=""
                className="w-[162px] h-[152px] sm:w-[198px] sm:h-[188px] lg:w-[230px] lg:h-[218px] object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]"
              />
            </div>
          </div>
        </div>
      </div>

      <CreateOpportunityModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </section>
  );
};
