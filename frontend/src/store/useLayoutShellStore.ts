import { create } from 'zustand';
import type { ReadinessFilter, RewardMixFilter } from '../utils/recommendationScoring';

const SIDEBAR_STORAGE_KEY = 'hackworkspace_sidebar_collapsed';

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
  rewardFilters: RewardMixFilter[];
  readinessFilters: ReadinessFilter[];
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  openRecommendationsPanel: () => void;
  toggleRecommendationsPanel: () => void;
  closeRecommendationsPanel: () => void;
  toggleRewardFilter: (filter: RewardMixFilter) => void;
  toggleReadinessFilter: (filter: ReadinessFilter) => void;
  clearExplorerMixFilters: () => void;
}

export const useLayoutShellStore = create<LayoutShellStore>((set) => ({
  sidebarCollapsed: readInitialCollapsed(),
  recommendationsPanelOpen: false,
  rewardFilters: [],
  readinessFilters: [],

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
      };
    }),

  closeRecommendationsPanel: () => set({ recommendationsPanelOpen: false }),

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

  clearExplorerMixFilters: () => set({ rewardFilters: [], readinessFilters: [] }),
}));
