import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp } from 'lucide-react';

/**
 * Full-bleed closing band on Discover where a solid black canvas connects
 * seamlessly to the light page canvas above, bridged by an overlapping yellow card.
 */
export const DiscoverClosingSection: React.FC = () => {
  const scrollToTop = () => {
    const mainSurface = document.querySelector('[data-main-surface]');
    if (mainSurface && mainSurface.scrollTop > 0) {
      mainSurface.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Workspace callout and discovery footer"
      className="w-full flex-1 flex flex-col mt-8 sm:mt-12"
    >
      {/* Card bridge: upper half rests over the light page canvas, lower half over solid black */}
      <div className="relative w-full px-4 sm:px-8 lg:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[48%] bg-black"
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="rounded-[24px] bg-[#FFC501] text-[#09090B] px-6 py-10 sm:px-12 sm:py-14 md:py-16 text-center">
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="rally-closing-h2 font-bold tracking-tight text-[#09090B]">
                From discovery to shipped project.
              </h2>
              <p className="rally-sub text-[#18181B]/80 leading-relaxed max-w-[52ch] mx-auto">
                Save deadlines, prep team submissions, and keep hackathons, grants, and accelerator cohorts moving in one place.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/saved"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[#1F1F24] active:scale-[0.98] transition-[background-color,transform] duration-150"
                >
                  <span>Open Workspace</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </Link>
                <Link
                  to="/discover/hackathon"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-black/[0.08] hover:bg-black/[0.14] text-[#09090B] px-5 py-2.5 text-xs sm:text-sm font-semibold active:scale-[0.98] transition-[background-color,transform] duration-150"
                >
                  Browse Hackathons
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Connected solid black footer canvas */}
      <footer className="flex-1 w-full bg-black text-white px-4 sm:px-8 lg:px-12 pt-10 sm:pt-12 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        <div className="max-w-7xl mx-auto flex flex-col justify-between gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-baseline text-lg font-bold tracking-tight text-white">
                <span>Rally</span>
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="w-[8.5px] h-[8.5px] self-start mt-[2px] ms-[2px] flex-shrink-0"
                >
                  <circle cx="50" cy="50" r="12" fill="#FFC501" />
                  <line x1="50" y1="50" x2="92" y2="51.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="64.4" y2="10.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="16.9" y2="24.1" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="15.2" y2="73.5" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                  <line x1="50" y1="50" x2="61.6" y2="90.4" stroke="#FFC501" strokeWidth="20" strokeLinecap="butt" />
                </svg>
              </div>
              <p className="text-xs text-white/60 max-w-sm">
                One workspace for hackathons, grants, summits, and venture cohorts.
              </p>
            </div>

            <nav
              aria-label="Discovery quick links"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/75"
            >
              <Link to="/discover/hackathon" className="hover:text-[#FFC501] transition-colors">
                Hackathons
              </Link>
              <Link to="/discover/event" className="hover:text-[#FFC501] transition-colors">
                Tech Events
              </Link>
              <Link to="/discover/grant" className="hover:text-[#FFC501] transition-colors">
                Funding & Rewards
              </Link>
              <Link to="/discover/venture_hub" className="hover:text-[#FFC501] transition-colors">
                Accelerators
              </Link>
              <Link to="/saved" className="hover:text-[#FFC501] transition-colors">
                Saved Queue
              </Link>
            </nav>
          </div>

          <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] text-white/50">
            <span>HackWorkspace · Built for builders</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-white/70 hover:text-white transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};
