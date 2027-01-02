import { create } from 'zustand';
import type { OpportunityFormat } from '../types';
import {
  DEFAULT_CALENDAR_SYNC_PREFS,
  type CalendarSyncPreferences,
} from '../utils/calendarSync';
import type {
  ReadinessFilter,
  RegionPreference,
  RewardMixFilter,
  RolePreference,
  TeamSetupPreference,
} from '../utils/recommendationScoring';

const SIDEBAR_STORAGE_KEY = 'hackworkspace_sidebar_collapsed';
const CALENDAR_PREFS_STORAGE_KEY = 'rallybase_calendar_sync_prefs';

function readInitialCalendarPrefs(): CalendarSyncPreferences {
  try {
    const raw = localStorage.getItem(CALENDAR_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_CALENDAR_SYNC_PREFS;
    return { ...DEFAULT_CALENDAR_SYNC_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CALENDAR_SYNC_PREFS;
  }
}

function writeCalendarPrefs(prefs: CalendarSyncPreferences) {
  try {
    localStorage.setItem(CALENDAR_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function readInitialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  } catch {
    // Ignore storage errors
  }
}

interface LayoutShellStore {
  sidebarCollapsed: boolean;
  recommendationsPanelOpen: boolean;
  calendarPanelOpen: boolean;
  calendarPrefs: CalendarSyncPreferences;
  formatFilters: OpportunityFormat[];
  rewardFilters: RewardMixFilter[];
  readinessFilters: ReadinessFilter[];
  roleFilters: RolePreference[];
  teamSetupFilters: TeamSetupPreference[];
  regionFilters: RegionPreference[];
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  openRecommendationsPanel: () => void;
  toggleRecommendationsPanel: () => void;
  closeRecommendationsPanel: () => void;
  openCalendarPanel: () => void;
  toggleCalendarPanel: () => void;
  closeCalendarPanel: () => void;
  updateCalendarPrefs: (updates: Partial<CalendarSyncPreferences>) => void;
  resetCalendarPrefs: () => void;
  regenerateCalendarFeedToken: () => string;
  toggleFormatFilter: (format: OpportunityFormat) => void;
  toggleRewardFilter: (filter: RewardMixFilter) => void;
  toggleReadinessFilter: (filter: ReadinessFilter) => void;
  setMixPreferences: (prefs: {
    formats: OpportunityFormat[];
    rewards: RewardMixFilter[];
    readiness: ReadinessFilter[];
    roles: RolePreference[];
    teamSetups: TeamSetupPreference[];
    regions: RegionPreference[];
  }) => void;
  clearExplorerMixFilters: () => void;
}

export const useLayoutShellStore = create<LayoutShellStore>((set) => ({
  sidebarCollapsed: readInitialCollapsed(),
  recommendationsPanelOpen: false,
  calendarPanelOpen: false,
  calendarPrefs: readInitialCalendarPrefs(),
  formatFilters: [],
  rewardFilters: [],
  readinessFilters: [],
  roleFilters: [],
  teamSetupFilters: [],
  regionFilters: [],

  setSidebarCollapsed: (collapsed) => {
    writeCollapsed(collapsed);
    set({ sidebarCollapsed: collapsed });
  },

  toggleSidebarCollapsed: () =>
    set((state) => {
      const next = !state.sidebarCollapsed;
      writeCollapsed(next);
      return { sidebarCollapsed: next };
    }),

  openRecommendationsPanel: () =>
    set((state) => {
      // If left sidebar is open, close it; if already closed, maintain its closed state.
      if (!state.sidebarCollapsed) {
        writeCollapsed(true);
      }
      return {
        sidebarCollapsed: true,
        recommendationsPanelOpen: true,
        calendarPanelOpen: false,
      };
    }),

  toggleRecommendationsPanel: () =>
    set((state) => {
      if (state.recommendationsPanelOpen) {
        return { recommendationsPanelOpen: false };
      }
      if (!state.sidebarCollapsed) {
        writeCollapsed(true);
      }
      return {
        sidebarCollapsed: true,
        recommendationsPanelOpen: true,
        calendarPanelOpen: false,
      };
    }),

  closeRecommendationsPanel: () => set({ recommendationsPanelOpen: false }),

  openCalendarPanel: () =>
    set((state) => {
      if (!state.sidebarCollapsed) {
        writeCollapsed(true);
      }
      return {
        sidebarCollapsed: true,
        calendarPanelOpen: true,
        recommendationsPanelOpen: false,
      };
    }),

  toggleCalendarPanel: () =>
    set((state) => {
      if (state.calendarPanelOpen) {
        return { calendarPanelOpen: false };
      }
      if (!state.sidebarCollapsed) {
        writeCollapsed(true);
      }
      return {
        sidebarCollapsed: true,
        calendarPanelOpen: true,
        recommendationsPanelOpen: false,
      };
    }),

  closeCalendarPanel: () => set({ calendarPanelOpen: false }),

  updateCalendarPrefs: (updates) =>
    set((state) => {
      const next = { ...state.calendarPrefs, ...updates };
      writeCalendarPrefs(next);
      return { calendarPrefs: next };
    }),

  resetCalendarPrefs: () =>
    set(() => {
      writeCalendarPrefs(DEFAULT_CALENDAR_SYNC_PREFS);
      return { calendarPrefs: DEFAULT_CALENDAR_SYNC_PREFS };
    }),

  regenerateCalendarFeedToken: () => {
    const token = 'feed-' + Math.random().toString(36).substring(2, 10);
    set((state) => {
      const next = { ...state.calendarPrefs, feedToken: token };
      writeCalendarPrefs(next);
      return { calendarPrefs: next };
    });
    return token;
  },

  toggleFormatFilter: (format) =>
    set((state) => ({
      formatFilters: state.formatFilters.includes(format)
        ? state.formatFilters.filter((f) => f !== format)
        : [...state.formatFilters, format],
    })),

  toggleRewardFilter: (filter) =>
    set((state) => ({
      rewardFilters: state.rewardFilters.includes(filter)
        ? state.rewardFilters.filter((f) => f !== filter)
        : [...state.rewardFilters, filter],
    })),

  toggleReadinessFilter: (filter) =>
    set((state) => ({
      readinessFilters: state.readinessFilters.includes(filter)
        ? state.readinessFilters.filter((f) => f !== filter)
        : [...state.readinessFilters, filter],
    })),

  setMixPreferences: ({ formats, rewards, readiness, roles, teamSetups, regions }) =>
    set({
      formatFilters: [...formats],
      rewardFilters: [...rewards],
      readinessFilters: [...readiness],
      roleFilters: [...roles],
      teamSetupFilters: [...teamSetups],
      regionFilters: [...regions],
    }),

  clearExplorerMixFilters: () =>
    set({
      formatFilters: [],
      rewardFilters: [],
      readinessFilters: [],
      roleFilters: [],
      teamSetupFilters: [],
      regionFilters: [],
    }),
}));
