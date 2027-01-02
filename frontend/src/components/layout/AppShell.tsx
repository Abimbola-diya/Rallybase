import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  History,
  FolderKanban,
  Bell,
  Calendar,
  LayoutDashboard,
  CalendarDays,
  Inbox,
  Plus,
} from 'lucide-react';
import { TimezoneIndicator } from './TimezoneIndicator';
import { Sidebar } from './Sidebar';
import { CalendarSyncModal } from '../calendar/CalendarSyncModal';
import { CalendarSyncSidePanel } from '../calendar/CalendarSyncSidePanel';
import { ReusableVaultModal } from '../vault/ReusableVaultModal';
import { CreateOpportunityModal } from '../organizer/CreateOpportunityModal';
import { RecommendationsModal } from '../discovery/RecommendationsModal';
import { RecommendationsSidePanel } from '../discovery/RecommendationsSidePanel';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useLayoutShellStore } from '../../store/useLayoutShellStore';
import { PlatformRole } from '../../types';
import { BrandBadgeMark } from '../intro/BrandBallLogo';
import { ChromeSwarmContainer } from '../swarm/SwarmReveal';
import { TopUtilityBar } from './TopUtilityBar';
import { HomeNavIcon } from './HomeNavIcon';

export const AppShell: React.FC = () => {
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [createEventModalOpen, setCreateEventModalOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const location = useLocation();
  const navigate = useNavigate();
  const recommendationsPanelOpen = useLayoutShellStore((s) => s.recommendationsPanelOpen);
  const closeRecommendationsPanel = useLayoutShellStore((s) => s.closeRecommendationsPanel);
  const toggleCalendarPanel = useLayoutShellStore((s) => s.toggleCalendarPanel);

  const handleOpenCalendarSync = () => {
    if (isMobileViewport) {
      setCalendarModalOpen(true);
    } else {
      toggleCalendarPanel();
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const allOpportunities = useAllOpportunities();
  const activeRole = useWorkspaceStore((state) => state.activeRole);
  const setRole = useWorkspaceStore((state) => state.setRole);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);

  const pendingSubmissionsCount = organizerSubmissions.filter(
    (s) => s.status === 'pending'
  ).length;

  const handleMobileRoleSwitch = (nextRole: PlatformRole) => {
    setRole(nextRole);
    if (nextRole === 'organizer' && !location.pathname.startsWith('/organizer')) {
      navigate('/organizer');
    } else if (nextRole === 'developer' && location.pathname.startsWith('/organizer')) {
      navigate('/discover');
    }
  };

  useEffect(() => {
    const path = location.pathname;
    let pageTitle = 'HackWorkspace · Opportunity Discovery & Preparation';
    if (path === '/discover') {
      pageTitle = 'Discover Opportunities · HackWorkspace';
    } else if (path.startsWith('/discover/')) {
      pageTitle = 'Explore Category · HackWorkspace';
    } else if (path.startsWith('/opportunities/')) {
      const slug = path.replace('/opportunities/', '');
      const opp = allOpportunities.find((o) => o.slug === slug);
      pageTitle = opp ? `${opp.title} · HackWorkspace` : 'Opportunity Details · HackWorkspace';
    } else if (path === '/recents') {
      pageTitle = 'Recents · HackWorkspace';
    } else if (path === '/my-work') {
      pageTitle = 'My Work · HackWorkspace';
    } else if (path === '/saved') {
      pageTitle = 'Saved Queue · HackWorkspace';
    } else if (path.startsWith('/workspaces/')) {
      const id = path.replace('/workspaces/', '');
      const opp = allOpportunities.find((o) => o.id === id);
      pageTitle = opp ? `${opp.title} · Workspace · HackWorkspace` : 'Workspace · HackWorkspace';
    } else if (path === '/notifications') {
      pageTitle = 'Reminders · HackWorkspace';
    } else if (path === '/calendar') {
      pageTitle = 'Calendar · HackWorkspace';
    } else if (path === '/winners') {
      pageTitle = 'Winners & Talent · HackWorkspace';
    } else if (path === '/organizer') {
      pageTitle = 'Organizer Studio · HackWorkspace';
    } else if (path === '/organizer/events') {
      pageTitle = 'Hosted Events & Banners · Organizer · HackWorkspace';
    } else if (path === '/organizer/submissions') {
      pageTitle = 'Submissions Inbox · Organizer · HackWorkspace';
    }
    document.title = pageTitle;
  }, [location.pathname, allOpportunities]);

  const mobileNavLinks: Array<{
    label: string;
    path?: string;
    onClick?: () => void;
    icon: React.ComponentType<{ className?: string }>;
    exact: boolean;
    badge?: number;
  }> =
    activeRole === 'organizer'
      ? [
        {
          label: 'Overview',
          path: '/organizer',
          icon: LayoutDashboard,
          exact: true,
        },
        {
          label: 'Events',
          path: '/organizer/events',
          icon: CalendarDays,
          exact: true,
        },
        {
          label: 'Inbox',
          path: '/organizer/submissions',
          icon: Inbox,
          badge: pendingSubmissionsCount > 0 ? pendingSubmissionsCount : undefined,
          exact: true,
        },
        {
          label: 'Feed',
          path: '/discover',
          icon: Compass,
          exact: true,
        },
      ]
      : [
        {
          label: 'Home',
          path: '/discover',
          icon: HomeNavIcon,
          exact: false,
        },
        {
          label: 'Recents',
          path: '/recents',
          icon: History,
          exact: true,
        },
        {
          label: 'Workspace',
          path: '/saved',
          icon: FolderKanban,
          exact: true,
        },
        {
          label: 'Reminders',
          path: '/notifications',
          icon: Bell,
          exact: true,
        },
        {
          label: 'Calendar',
          path: '/calendar',
          icon: Calendar,
          exact: true,
        },
      ];

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <div className="min-h-[100dvh] md:h-[100dvh] md:overflow-hidden bg-white md:bg-[#F5F5F5] text-[#18181B] flex flex-col md:flex-row md:p-2 md:gap-2 antialiased">
        {/* Desktop & Tablet Sidebar (>= 768px) */}
        <Sidebar
          onOpenCalendar={handleOpenCalendarSync}
          onOpenCreateEvent={() => setCreateEventModalOpen(true)}
        />

        {/* Main Content Area */}
        <div
          data-main-surface
          className="cq-main-canvas flex-1 flex flex-col min-w-0 min-h-[100dvh] md:min-h-0 md:h-full bg-white md:rounded-2xl md:overflow-y-auto md:overflow-x-hidden"
        >
          <ChromeSwarmContainer
            scopeSelector="[data-initial-swarm]"
            ready={location.pathname !== '/'}
            className="flex-1 flex flex-col w-full min-w-0"
          >
            {/* Mobile Top Header (< 768px) - Reflows safely down to 320px and clears safe-area notch */}
            <header
              data-initial-swarm
              className="md:hidden flex items-center justify-between gap-1.5 min-h-[calc(3.5rem+env(safe-area-inset-top,0px))] pt-[env(safe-area-inset-top)] ps-[max(0.625rem,env(safe-area-inset-left))] pe-[max(0.625rem,env(safe-area-inset-right))] bg-white/95 backdrop-blur-xl sticky top-0 z-30"
            >
            <NavLink
              to={activeRole === 'organizer' ? '/organizer' : '/discover'}
              className="flex items-center gap-1.5 min-w-0 rounded-lg py-1 active:scale-[0.96] transition-transform duration-150"
            >
              <span data-swarm-pop data-swarm-beat="0" className="inline-flex">
                <BrandBadgeMark sizeClass="w-6 h-6" roundedClass="rounded-[4px]" ballClass="w-6 h-6" />
              </span>
              <span data-swarm-text data-swarm-beat="0.1" className="text-[13px] font-semibold tracking-tight text-[#18181B] truncate">
                HackWorkspace
              </span>
            </NavLink>

            <div className="flex items-center gap-1 flex-shrink-0">
              <div data-swarm-quiet data-swarm-beat="0.8" className="hidden min-[420px]:block">
                <TimezoneIndicator compact />
              </div>

              {/* Dual-role Segmented Pill */}
              <div
                data-swarm-box="purple"
                data-swarm-beat="0.6"
                role="group"
                aria-label="Switch platform role"
                className="flex items-center bg-[#F4F4F6] p-0.5 rounded-xl gap-0.5"
              >
                <button
                  type="button"
                  onClick={() => handleMobileRoleSwitch('developer')}
                  aria-pressed={activeRole === 'developer'}
                  aria-label="Developer role"
                  className={`px-1.5 py-1 rounded-[10px] text-[11px] leading-none min-h-[30px] transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${activeRole === 'developer'
                    ? 'bg-white text-[#18181B] font-semibold'
                    : 'text-[#52525B] font-medium'
                    }`}
                >
                  <span data-swarm-text data-swarm-beat="0.8">Dev</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMobileRoleSwitch('organizer')}
                  aria-pressed={activeRole === 'organizer'}
                  aria-label="Organizer role"
                  className={`px-1.5 py-1 rounded-[10px] text-[11px] leading-none min-h-[30px] transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${activeRole === 'organizer'
                    ? 'bg-[#18181B] text-white font-semibold'
                    : 'text-[#52525B] font-medium'
                    }`}
                >
                  <span data-swarm-text data-swarm-beat="0.9">Org</span>
                </button>
              </div>

              {activeRole === 'organizer' && (
                <button
                  type="button"
                  data-swarm-quiet
                  data-swarm-beat="1.0"
                  onClick={() => setCreateEventModalOpen(true)}
                  aria-label="Publish new event"
                  className="relative w-9 h-9 rounded-xl btn-tactile-primary flex items-center justify-center before:content-[''] before:absolute before:-inset-1"
                >
                  <Plus aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                </button>
              )}

              <button
                type="button"
                data-swarm-quiet
                data-swarm-beat="1.1"
                onClick={() => setCalendarModalOpen(true)}
                aria-label="Open Calendar Sync"
                className="relative w-9 h-9 rounded-xl btn-tactile-secondary text-[#18181B] flex items-center justify-center before:content-[''] before:absolute before:-inset-1"
              >
                <Calendar aria-hidden="true" className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
          </header>

          {/* Top Right Utility Bar (Profile, Invite, Settings, Notifications, Avatar) */}
          <TopUtilityBar
            onOpenVault={() => setVaultModalOpen(true)}
            onOpenCalendar={handleOpenCalendarSync}
          />

            {/* Primary Page Canvas */}
            <main
              id="main"
              tabIndex={-1}
              className={
                location.pathname === '/discover'
                  ? 'flex-1 flex flex-col w-full min-w-0 focus-visible:outline-none'
                  : 'flex-1 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-3 sm:pt-5 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-12 focus-visible:outline-none'
              }
            >
              <Outlet />
            </main>
          </ChromeSwarmContainer>
        </div>

        {/* Desktop & Tablet Right Recommendations & Calendar Sync Sidebars (>= 768px) */}
        <RecommendationsSidePanel />
        <CalendarSyncSidePanel />

        {/* Mobile Fixed Bottom Nav (< 768px) - 4 even flex slots fit cleanly at 320px */}
        <nav
          aria-label="Primary mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl ps-[max(0.375rem,env(safe-area-inset-left))] pe-[max(0.375rem,env(safe-area-inset-right))] pt-1.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-1"
        >
          {mobileNavLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.path
              ? item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path)
              : false;

            const navClasses = `flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-[transform,background-color,color] duration-150 relative active:scale-[0.96] ${isActive
              ? 'text-[#18181B] font-semibold bg-[#F4F4F6]'
              : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F3F3F6]'
              }`;
            const navContent = (
              <>
                <div className="relative">
                  <Icon
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] ${isActive ? 'text-[#18181B] stroke-[2.1]' : 'text-[#52525B] stroke-[1.75]'
                      }`}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -end-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#18181B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-tight tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </>
            );

            return item.path ? (
              <NavLink
                key={item.label}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={navClasses}
              >
                {navContent}
              </NavLink>
            ) : (
              <button
                type="button"
                key={item.label}
                onClick={item.onClick}
                className={navClasses}
              >
                {navContent}
              </button>
            );
          })}
        </nav>
      </div>

      <CalendarSyncModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
      />

      <ReusableVaultModal
        isOpen={vaultModalOpen}
        onClose={() => setVaultModalOpen(false)}
      />

      <CreateOpportunityModal
        isOpen={createEventModalOpen}
        onClose={() => setCreateEventModalOpen(false)}
      />

      <RecommendationsModal
        isOpen={isMobileViewport && recommendationsPanelOpen}
        onClose={closeRecommendationsPanel}
      />
    </>
  );
};
