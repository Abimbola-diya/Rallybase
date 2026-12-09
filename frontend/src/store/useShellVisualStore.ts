import { create } from 'zustand';

export type ShellVisualMode = 'dual_white' | 'classic_grey';

interface ShellVisualState {
  mode: ShellVisualMode;
  setMode: (mode: ShellVisualMode) => void;
}

export const useShellVisualStore = create<ShellVisualState>((set) => ({
  mode: 'dual_white',
  setMode: (mode) => set({ mode }),
}));
