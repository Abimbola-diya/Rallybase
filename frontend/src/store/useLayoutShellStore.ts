import { create } from 'zustand';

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
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  openRecommendationsPanel: () => void;
  closeRecommendationsPanel: () => void;
}

export const useLayoutShellStore = create<LayoutShellStore>((set) => ({
  sidebarCollapsed: readInitialCollapsed(),
  recommendationsPanelOpen: false,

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

  closeRecommendationsPanel: () => set({ recommendationsPanelOpen: false }),
}));
