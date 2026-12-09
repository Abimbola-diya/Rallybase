import { create } from 'zustand';

export type ShellVisualMode = 'dual_white' | 'classic_grey';
export type SearchEdgeMode = 'square' | 'rounded' | 'pill';
export type SearchLengthMode = 'compact' | 'full';
export type SearchBorderMode = 'light' | 'medium' | 'black';

interface ShellVisualState {
  mode: ShellVisualMode;
  setMode: (mode: ShellVisualMode) => void;
  searchEdge: SearchEdgeMode;
  setSearchEdge: (searchEdge: SearchEdgeMode) => void;
  searchLength: SearchLengthMode;
  setSearchLength: (searchLength: SearchLengthMode) => void;
  searchBorder: SearchBorderMode;
  setSearchBorder: (searchBorder: SearchBorderMode) => void;
}

export const useShellVisualStore = create<ShellVisualState>((set) => ({
  mode: 'dual_white',
  setMode: (mode) => set({ mode }),
  searchEdge: 'square',
  setSearchEdge: (searchEdge) => set({ searchEdge }),
  searchLength: 'compact',
  setSearchLength: (searchLength) => set({ searchLength }),
  searchBorder: 'black',
  setSearchBorder: (searchBorder) => set({ searchBorder }),
}));
