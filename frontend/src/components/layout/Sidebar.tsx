import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Compass,
  History,
  FolderKanban,
  Bell,
  FolderArchive,
  Calendar,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Clock,
  Sparkles,
  LayoutDashboard,
  CalendarDays,
  Inbox,
  Plus,
  Code2,
  Megaphone,
} from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useShellVisualStore } from '../../store/useShellVisualStore';
import { getUserTimezone, getTimezoneAbbreviation } from '../../utils/dateUtils';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';
import { PlatformRole } from '../../types';
import { BrandBadgeMark } from '../intro/BrandBallLogo';

interface SidebarProps {
  onOpenVault: () => void;
  onOpenCalendar: () => void;
  onOpenCreateEvent: () => void;
}

interface SidebarNavItem {
  label: string;
  path?: string;
  onClick?: () => void;
  icon: typeof Compass;
  exact: boolean;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenVault,
  onOpenCalendar,
  onOpenCreateEvent,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const activeRole = useWorkspaceStore((state) => state.activeRole);
  const setRole = useWorkspaceStore((state) => state.setRole);
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);
  const shellMode = useShellVisualStore((state) => state.mode);
  const isClassic = shellMode === 'classic_grey';
  const shouldReduceMotion = useReducedMotion();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('hackworkspace_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [pinnedExpanded, setPinnedExpanded] = useState<boolean>(true);

  useEffect(() => {
    try {
      localStorage.setItem('hackworkspace_sidebar_collapsed', String(isCollapsed));
    } catch {
      // Ignore storage errors
    }
  }, [isCollapsed]);

  const pendingSubmissionsCount = organizerSubmissions.filter(
    (s) => s.status === 'pending'
  ).length;

  const handleRoleSwitch = (nextRole: PlatformRole) => {
    setRole(nextRole);
    if (nextRole === 'organizer' && !location.pathname.startsWith('/organizer')) {
      navigate('/organizer');
    } else if (nextRole === 'developer' && location.pathname.startsWith('/organizer')) {
      navigate('/discover');
    }
  };

  const primaryNavItems: SidebarNavItem[] =
    activeRole === 'organizer'
      ? [
        {
          label: 'Overview',
          path: '/organizer',
          icon: LayoutDashboard,
          exact: true,
        },
        {
          label: 'Hosted Events',
          path: '/organizer/events',
          icon: CalendarDays,
          badge: allOpportunities.length,
          exact: true,
        },
        {
          label: 'Submissions',
          path: '/organizer/submissions',
          icon: Inbox,
          badge: pendingSubmissionsCount > 0 ? pendingSubmissionsCount : undefined,
          exact: true,
        },
        {
          label: 'Public Feed',
          path: '/discover',
          icon: Compass,
          exact: true,
        },
      ]
      : [
        {
          label: 'Recents',
          path: '/recents',
          icon: History,
          exact: true,
        },
        {
          label: 'Home',
          path: '/discover',
          icon: Compass,
          exact: false,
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
          onClick: onOpenCalendar,
          icon: Calendar,
          exact: true,
        },
      ];

  const toolItems =
    activeRole === 'organizer'
      ? [
        {
          label: 'Publish Event',
          icon: Plus,
          action: onOpenCreateEvent,
        },
        {
          label: 'Calendar Sync',
          icon: Calendar,
          action: onOpenCalendar,
        },
      ]
      : [
        {
          label: 'Reusable Vault',
          icon: FolderArchive,
          action: onOpenVault,
        },
        {
          label: 'Calendar Sync',
          icon: Calendar,
          action: onOpenCalendar,
        },
      ];

  const pinnedList =
    activeRole === 'organizer'
      ? allOpportunities.slice(0, 6).map((opp) => ({
        id: opp.id,
        to: `/opportunities/${opp.slug}`,
        title: opp.title,
        type: opp.type,
        initial: opp.title.charAt(0).toUpperCase(),
      }))
      : Object.values(savedWorkspaces)
        .map((ws) => {
          const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
          return {
            id: ws.opportunityId,
            to: `/workspaces/${ws.opportunityId}`,
            title: opp?.title || ws.opportunityId,
            type: opp?.type || 'hackathon',
            initial: (opp?.title || ws.opportunityId).charAt(0).toUpperCase(),
            savedAt: ws.savedAt,
          };
        })
        .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
        .slice(0, 6);

  const tzAbbr = getTimezoneAbbreviation();
  const tzName = getUserTimezone();

  return (
    <aside
      data-initial-swarm
      aria-label="Primary Sidebar Navigation"
      style={{
        fontFamily:
          'var(--font-app, "Geist"), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className={`hidden md:flex md:flex-col flex-shrink-0 select-none transition-[width,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] z-20 md:overflow-y-auto ${
        isClassic
          ? 'md:sticky md:top-0 md:h-[100dvh] bg-[#EAEAEF]'
          : 'md:h-full bg-white md:rounded-2xl'
      } ${isCollapsed ? 'w-14' : 'w-[228px]'}`}
    >
      {/* 1. Brand Header */}
      <div className="h-14 px-3.5 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center justify-between w-full gap-2">
            <NavLink
              to={activeRole === 'organizer' ? '/organizer' : '/discover'}
              className="flex items-center gap-2.5 rounded-lg py-0.5 group active:scale-[0.96] transition-transform duration-150"
            >
              <span data-swarm-pop data-swarm-beat="0" className="inline-flex">
                <BrandBadgeMark sizeClass="w-5 h-5" roundedClass="rounded-[5px]" ballClass="w-5 h-5" />
              </span>
              <span data-swarm-text data-swarm-beat="0.1" className="text-[13px] font-semibold text-[#18181B] tracking-tight">
                HackWorkspace
              </span>
            </NavLink>

            <button
              type="button"
              data-swarm-quiet
              data-swarm-beat="0.2"
              onClick={() => setIsCollapsed(true)}
              className={`w-7 h-7 rounded-lg ${isClassic ? 'text-[#52525B] hover:bg-[#E7E7EB]' : 'text-[#18181B] hover:bg-[#F4F4F6]'} hover:text-[#18181B] active:scale-[0.96] transition-[transform,background-color,color] duration-150 flex items-center justify-center`}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              aria-expanded={true}
            >
              <PanelLeftClose aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center w-full">
            <button
              type="button"
              data-swarm-pop
              data-swarm-beat="0"
              onClick={() => setIsCollapsed(false)}
              className="rounded-lg hover:opacity-90 flex items-center justify-center active:scale-[0.96] transition-[transform,opacity] duration-150"
              title="Expand sidebar (HackWorkspace)"
              aria-label="Expand sidebar"
              aria-expanded={false}
            >
              <BrandBadgeMark sizeClass="w-7 h-7" roundedClass="rounded-lg" ballClass="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* Role Switcher (Developer <-> Organizer) */}
      <div className="px-3 pb-3">
        {!isCollapsed ? (
          <div
            data-swarm-box="tray"
            data-swarm-beat="0.8"
            role="group"
            aria-label="Platform role workspace switcher"
            className={`${isClassic ? 'bg-[#DFDFE6]' : 'bg-[#F4F4F6]'} p-1 rounded-xl grid grid-cols-2 gap-1`}
          >
            <button
              type="button"
              data-swarm-row
              onClick={() => handleRoleSwitch('developer')}
              aria-pressed={activeRole === 'developer'}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11.5px] leading-4 transition-[background-color,color,transform] duration-150 min-h-[28px] active:scale-[0.96] ${activeRole === 'developer'
                ? `bg-white text-[#18181B] font-semibold ${isClassic ? '' : 'shadow-[0_1px_2px_rgba(0,0,0,0.06)]'}`
                : `${isClassic ? 'text-[#52525B]' : 'text-[#18181B]/80'} font-medium hover:text-[#18181B]`
                }`}
            >
              <Code2 data-swarm-row-icon aria-hidden="true" className="w-3 h-3 stroke-[1.75]" />
              <span data-swarm-text data-swarm-beat="1.0">Developer</span>
            </button>
            <button
              type="button"
              data-swarm-row
              onClick={() => handleRoleSwitch('organizer')}
              aria-pressed={activeRole === 'organizer'}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11.5px] leading-4 transition-[background-color,color,transform] duration-150 min-h-[28px] active:scale-[0.96] ${activeRole === 'organizer'
                ? `bg-white text-[#18181B] font-semibold ${isClassic ? '' : 'shadow-[0_1px_2px_rgba(0,0,0,0.06)]'}`
                : `${isClassic ? 'text-[#52525B]' : 'text-[#18181B]/80'} font-medium hover:text-[#18181B]`
                }`}
            >
              <Megaphone data-swarm-row-icon aria-hidden="true" className="w-3 h-3 stroke-[1.75]" />
              <span data-swarm-text data-swarm-beat="1.1">Organizer</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-swarm-pop
            data-swarm-beat="0.8"
            onClick={() =>
              handleRoleSwitch(activeRole === 'developer' ? 'organizer' : 'developer')
            }
            title={`Role: ${activeRole === 'developer' ? 'Developer (click for Organizer)' : 'Organizer (click for Developer)'}`}
            aria-label={`Switch to ${activeRole === 'developer' ? 'Organizer' : 'Developer'} role`}
            className={`w-9 h-9 mx-auto rounded-lg ${isClassic ? 'bg-white' : 'bg-[#EFEFF1]'} text-[#18181B] flex items-center justify-center active:scale-[0.96] transition-transform`}
          >
            {activeRole === 'developer' ? (
              <Code2 aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.85]" />
            ) : (
              <Megaphone aria-hidden="true" className="w-3.5 h-3.5 stroke-[1.85]" />
            )}
          </button>
        )}
      </div>

      {/* 2. Primary Navigation */}
      <nav aria-label="Primary pages" className="px-3 py-1 flex flex-col gap-1.5">
        {primaryNavItems.map((item, navIdx) => {
          const Icon = item.icon;
          const isActive = item.path
            ? item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path)
            : false;

          if (isCollapsed) {
            const collapsedClasses = `relative flex items-center justify-center w-9 h-9 mx-auto rounded-lg transition-[transform,background-color,color] duration-150 active:scale-[0.96] ${isActive
              ? `${isClassic ? 'bg-white' : 'bg-[#73737326]'} text-[#18181B] font-semibold`
              : `${isClassic ? 'text-[#52525B] hover:bg-white/60' : 'text-[#18181B] hover:bg-[#F5F5F7]'} hover:text-[#18181B]`
              }`;
            const collapsedContent = (
              <>
                <Icon
                  data-swarm-quiet
                  data-swarm-beat={1.8 + navIdx * 0.15}
                  aria-hidden="true"
                  className={`w-[15px] h-[15px] ${isActive ? 'stroke-[2]' : 'stroke-[1.65]'}`}
                />
                {item.badge !== undefined && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 end-1.5 w-1.5 h-1.5 rounded-full bg-[#18181B]"
                  />
                )}
              </>
            );

            return item.path ? (
              <NavLink
                key={item.label}
                to={item.path}
                title={`${item.label}${item.badge ? ` (${item.badge})` : ''}`}
                aria-label={`${item.label}${item.badge ? `, ${item.badge} active` : ''}`}
                aria-current={isActive ? 'page' : undefined}
                className={collapsedClasses}
              >
                {collapsedContent}
              </NavLink>
            ) : (
              <button
                type="button"
                key={item.label}
                onClick={item.onClick}
                title={item.label}
                aria-label={item.label}
                className={collapsedClasses}
              >
                {collapsedContent}
              </button>
            );
          }

          const expandedClasses = `group flex items-center justify-between px-3 py-2 rounded-lg text-[12px] leading-4 transition-[transform,background-color,color] duration-150 active:scale-[0.96] ${isActive
            ? `${isClassic ? 'bg-white' : 'bg-[#73737326]'} text-[#18181B] font-medium`
            : `${isClassic ? 'text-[#52525B] hover:bg-white/60' : 'text-[#18181B] hover:bg-[#F5F5F7]'} font-normal hover:text-[#18181B]`
            }`;
          const expandedContent = (
            <div data-swarm-row className="flex items-center justify-between w-full gap-2 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  data-swarm-row-icon
                  aria-hidden="true"
                  className={`w-[15px] h-[15px] flex-shrink-0 ${isActive
                    ? 'text-[#18181B] stroke-[1.9]'
                    : `${isClassic ? 'text-[#52525B]' : 'text-[#18181B]'} stroke-[1.65] group-hover:text-[#18181B]`
                    }`}
                />
                <span data-swarm-text data-swarm-beat={1.75 + navIdx * 0.18} className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  data-swarm-quiet
                  data-swarm-beat={1.9 + navIdx * 0.18}
                  className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#DECAFF] text-[#18181B] tabular-nums"
                >
                  {item.badge}
                </span>
              )}
            </div>
          );

          return item.path ? (
            <NavLink
              key={item.label}
              to={item.path}
              data-swarm-box={isActive ? 'tray' : undefined}
              data-swarm-beat={isActive ? 1.65 + navIdx * 0.16 : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={expandedClasses}
            >
              {expandedContent}
            </NavLink>
          ) : (
            <button
              type="button"
              key={item.label}
              onClick={item.onClick}
              className={`${expandedClasses} text-start w-full`}
            >
              {expandedContent}
            </button>
          );
        })}
      </nav>

      {/* 3. Action Tools Section — icons drop & labels type synchronously with cursors */}
      <div className="px-3 pt-2.5 pb-1 flex flex-col gap-1.5">
        {!isCollapsed && (
          <div data-swarm-text data-swarm-beat="2.75" className="px-3 pt-3 pb-1 text-[11px] font-medium text-[#71717A] border-t border-black/[0.07]">
            Tools
          </div>
        )}

        {toolItems.map((tool, toolIdx) => {
          const Icon = tool.icon;

          if (isCollapsed) {
            return (
              <button
                type="button"
                key={tool.label}
                onClick={tool.action}
                title={tool.label}
                aria-label={tool.label}
                className={`flex items-center justify-center w-9 h-9 mx-auto rounded-lg ${isClassic ? 'text-[#52525B] hover:bg-white/60' : 'text-[#18181B] hover:bg-[#F5F5F7]'} hover:text-[#18181B] transition-[transform,background-color,color] duration-150 active:scale-[0.96]`}
              >
                <Icon aria-hidden="true" className="w-[15px] h-[15px] stroke-[1.65]" />
              </button>
            );
          }

          return (
            <button
              type="button"
              data-swarm-row
              key={tool.label}
              onClick={tool.action}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[12px] leading-4 font-normal ${isClassic ? 'text-[#52525B] hover:bg-white/60' : 'text-[#18181B] hover:bg-[#F5F5F7]'} hover:text-[#18181B] transition-[transform,background-color,color] duration-150 text-start active:scale-[0.96]`}
            >
              <Icon data-swarm-row-icon aria-hidden="true" className={`w-[15px] h-[15px] stroke-[1.65] ${isClassic ? 'text-[#52525B]' : 'text-[#18181B]'} shrink-0`} />
              <span data-swarm-text data-swarm-beat={2.9 + toolIdx * 0.16} className="truncate">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Collapsible Pinned Workspaces — header + first items cursor-built, remainder synced */}
      <div className="flex-1 px-3 pt-2.5 pb-2 overflow-y-auto no-scrollbar">
        {!isCollapsed ? (
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setPinnedExpanded(!pinnedExpanded)}
              aria-expanded={pinnedExpanded}
              className="flex items-center justify-between w-full px-3 pt-3 pb-1 rounded-lg text-[11px] font-medium text-[#71717A] hover:text-[#18181B] transition-colors border-t border-black/[0.07]"
            >
              <span data-swarm-text data-swarm-beat="3.25">{activeRole === 'organizer' ? 'Live Listings' : 'Pinned'}</span>
              {pinnedExpanded ? (
                <ChevronDown data-swarm-quiet data-swarm-beat="3.3" aria-hidden="true" className="w-3 h-3 stroke-[1.85]" />
              ) : (
                <ChevronRight data-swarm-quiet data-swarm-beat="3.3" aria-hidden="true" className="w-3 h-3 stroke-[1.85]" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {pinnedExpanded && (
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-col gap-1.5 overflow-hidden"
                >
                  {pinnedList.length > 0 ? (
                    pinnedList.map((pin, pinIdx) => {
                      const isPinActive = location.pathname === pin.to;
                      const badgeStyle = CATEGORY_THEMES[pin.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';
                      const useCursorRow = pinIdx < 2;
                      return (
                        <NavLink
                          key={pin.id}
                          data-swarm-row={useCursorRow ? true : undefined}
                          data-swarm-quiet={!useCursorRow ? true : undefined}
                          data-swarm-beat={!useCursorRow ? 3.6 + (pinIdx - 2) * 0.12 : undefined}
                          to={pin.to}
                          title={pin.title}
                          aria-current={isPinActive ? 'page' : undefined}
                          className={`group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] leading-4 transition-[transform,background-color,color] duration-150 active:scale-[0.96] ${isPinActive
                            ? `${isClassic ? 'bg-white' : 'bg-[#73737326]'} text-[#18181B] font-medium`
                            : `${isClassic ? 'text-[#52525B] hover:bg-white/60' : 'text-[#18181B] hover:bg-[#F5F5F7]'} font-normal hover:text-[#18181B]`
                            }`}
                        >
                          <div
                            data-swarm-row-icon={useCursorRow ? true : undefined}
                            aria-hidden="true"
                            className={`w-4 h-4 rounded ${badgeStyle} font-semibold text-[9px] flex items-center justify-center flex-shrink-0`}
                          >
                            {pin.initial}
                          </div>
                          <span
                            data-swarm-text={useCursorRow ? true : undefined}
                            data-swarm-beat={useCursorRow ? 3.35 + pinIdx * 0.18 : undefined}
                            className="truncate"
                          >
                            {pin.title}
                          </span>
                        </NavLink>
                      );
                    })
                  ) : (
                    <NavLink
                      to="/discover"
                      data-swarm-quiet
                      data-swarm-beat="3.4"
                      className="px-3 py-2 text-[12px] leading-4 text-[#52525B] hover:text-[#18181B] transition-colors flex items-center gap-2"
                    >
                      <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Pin a workspace</span>
                    </NavLink>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 pt-2">
            {pinnedList.slice(0, 4).map((pin) => {
              const isPinActive = location.pathname === pin.to;
              const badgeStyle = CATEGORY_THEMES[pin.type]?.badgeClasses || 'bg-[#EFE6FF] text-[#3B0764]';
              return (
                <NavLink
                  key={pin.id}
                  to={pin.to}
                  title={pin.title}
                  aria-label={pin.title}
                  aria-current={isPinActive ? 'page' : undefined}
                  className={`w-7 h-7 rounded-md hover:opacity-90 active:scale-[0.96] font-semibold text-[11px] flex items-center justify-center transition-[transform,opacity,background-color] duration-150 ${isPinActive ? 'bg-[#18181B] text-white' : badgeStyle
                    }`}
                >
                  {pin.initial}
                </NavLink>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Footer Utility — synced behind Pinned */}
      <div data-swarm-quiet data-swarm-beat="3.85" className="p-3 flex flex-col gap-1.5">
        {!isCollapsed ? (
          <div
            title={`Timezone: ${tzName} (${tzAbbr})`}
            className={`px-3 py-2 rounded-lg ${isClassic ? 'bg-white text-[#52525B]' : 'bg-[#F4F4F6] text-[#18181B]'} text-[11px] flex items-center gap-1.5 min-w-0 tabular-nums`}
          >
            <Clock aria-hidden="true" className={`w-3 h-3 ${isClassic ? 'text-[#63636B]' : 'text-[#18181B]'} flex-shrink-0`} />
            <span className="font-semibold text-[#18181B] flex-shrink-0">{tzAbbr}</span>
            <span aria-hidden="true" className="text-[#63636B]">·</span>
            <span className={`truncate ${isClassic ? 'text-[#52525B]' : 'text-[#52525B]'}`}>{tzName}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            className={`flex items-center justify-center w-9 h-9 mx-auto rounded-lg ${isClassic ? 'text-[#52525B] hover:bg-[#EBECEF]' : 'text-[#18181B] hover:bg-[#F5F5F7]'} hover:text-[#18181B] active:scale-[0.96] transition-[transform,background-color,color] duration-150`}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            aria-expanded={false}
          >
            <PanelLeftOpen aria-hidden="true" className="w-[15px] h-[15px] stroke-[1.65]" />
          </button>
        )}
      </div>
    </aside>
  );
};
