import { create } from 'zustand';
import type { WWEndingKey, WWReplayData } from '../simulation/wealthWarmthTypes';
import { loadWWCollection, saveWWCollection } from '../lib/wealthWarmthStorage';

export type WWView = 'setup' | 'simulating' | 'ending';
export type WWLayout = 'modal' | 'side';

interface WWUiStore {
  view: WWView;
  historyOpen: boolean;
  shareError: string | null;
  sharedData: WWReplayData | null;
  layout: WWLayout;
  backgroundOpacity: number;
  eventMinimized: boolean;
  collection: WWEndingKey[];
  setView: (view: WWView) => void;
  showShared: (data: WWReplayData) => void;
  setShareError: (message: string | null) => void;
  setHistoryOpen: (open: boolean) => void;
  toggleLayout: () => void;
  setBackgroundOpacity: (opacity: number) => void;
  setEventMinimized: (minimized: boolean) => void;
  unlockEnding: (key: WWEndingKey) => void;
  clearShared: () => void;
}

function loadLayout(): WWLayout {
  try {
    return localStorage.getItem('wealth-warmth:layout') === 'side' ? 'side' : 'modal';
  } catch {
    return 'modal';
  }
}

function loadOpacity(): number {
  try {
    const raw = localStorage.getItem('wealth-warmth:background');
    if (raw === null) return 60;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= 100 ? value : 60;
  } catch {
    return 60;
  }
}

export const useWWUiStore = create<WWUiStore>((set) => ({
  view: 'setup',
  historyOpen: false,
  shareError: null,
  sharedData: null,
  layout: loadLayout(),
  backgroundOpacity: loadOpacity(),
  eventMinimized: false,
  collection: loadWWCollection(),
  setView: (view) => set({ view }),
  showShared: (data) => set({ sharedData: data, shareError: null, view: 'simulating' }),
  setShareError: (message) => set({ shareError: message }),
  setHistoryOpen: (open) => set({ historyOpen: open }),
  toggleLayout: () => set((state) => {
    const layout = state.layout === 'modal' ? 'side' : 'modal';
    try { localStorage.setItem('wealth-warmth:layout', layout); } catch { /* ignore */ }
    return { layout };
  }),
  setBackgroundOpacity: (opacity) => set(() => {
    const backgroundOpacity = Math.max(0, Math.min(100, opacity));
    try { localStorage.setItem('wealth-warmth:background', String(backgroundOpacity)); } catch { /* ignore */ }
    return { backgroundOpacity };
  }),
  setEventMinimized: (eventMinimized) => set({ eventMinimized }),
  unlockEnding: (key) => set((state) => {
    if (state.collection.includes(key)) return state;
    const collection = [...state.collection, key];
    saveWWCollection(collection);
    return { collection };
  }),
  clearShared: () => set({ sharedData: null, shareError: null }),
}));
