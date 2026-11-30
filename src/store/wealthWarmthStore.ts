import { create } from 'zustand';
import { WW_DEFAULT_CONFIG } from '../simulation/config';
import { chooseWW, createInitialWWState, createWWInputs, rebuildWWTo, stepWWYear, wwChoiceLog } from '../simulation/wealthWarmthEngine';
import type { WWChoiceLogEntry, WWInputs, WWReplaySource, WWState } from '../simulation/wealthWarmthTypes';
import { clearWWRun, loadWWInputs, loadWWRun, saveWWInputs, saveWWRun } from '../lib/wealthWarmthStorage';
import { decodeCompleteWWShareHash } from '../lib/wealthWarmthShare';
import { syncWWDriver } from '../playback/wealthWarmthDriver';
import { useWWUiStore } from './wealthWarmthUiStore';

export type WWPlayback = 'idle' | 'playing' | 'paused' | 'eventPending' | 'finished';
export type WWSpeed = 1 | 2 | 4;

interface WWSimStore {
  inputs: WWInputs | null;
  sim: WWState | null;
  runId: number;
  playback: WWPlayback;
  speed: WWSpeed;
  replayChoices: WWChoiceLogEntry[] | null;
  start: (inputs?: WWInputs) => void;
  startReplay: (data: WWReplaySource) => void;
  replayCurrent: () => void;
  rewindTo: (eventIndex: number) => void;
  restoreSaved: () => boolean;
  openLocation: () => void;
  tick: () => void;
  choose: (choiceId: string) => void;
  togglePause: () => void;
  suspendPlayback: () => void;
  setSpeed: (speed: WWSpeed) => void;
  restart: () => void;
}

let replayTimer: ReturnType<typeof setTimeout> | null = null;

function clearReplayTimer(): void {
  if (replayTimer !== null) clearTimeout(replayTimer);
  replayTimer = null;
}

function scheduleReplayAdvance(): void {
  clearReplayTimer();
  const { sim, playback, replayChoices, speed, runId } = useWWSimStore.getState();
  if (playback !== 'eventPending' || !sim?.pending || !replayChoices) return;
  const pending = sim.pending;
  const choice = replayChoices.find((item) => item.eventIndex === pending.eventIndex && item.eventId === pending.event.id);
  if (!choice) {
    useWWSimStore.setState({ replayChoices: null });
    return;
  }
  replayTimer = setTimeout(() => {
    replayTimer = null;
    const current = useWWSimStore.getState();
    if (current.runId !== runId || current.playback !== 'eventPending' || current.sim?.pending?.eventIndex !== pending.eventIndex) return;
    current.choose(choice.choiceId);
  }, 1600 / speed);
}

function persist(): void {
  const { sim, playback, speed, replayChoices } = useWWSimStore.getState();
  if (!sim || playback === 'idle' || replayChoices) return;
  saveWWRun({
    v: 1,
    inputs: sim.inputs,
    seed: sim.seed,
    choices: wwChoiceLog(sim),
    nextYearIndex: sim.age - sim.inputs.startAge,
    playback: playback === 'finished' ? 'finished' : playback === 'eventPending' ? 'eventPending' : playback === 'paused' ? 'paused' : 'playing',
    speed,
  });
}

function clearHash(): void {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}

function completeIfNeeded(state: WWState): WWPlayback {
  if (state.status !== 'ended') return state.pending ? 'eventPending' : 'playing';
  if (state.ending) useWWUiStore.getState().unlockEnding(state.ending.key);
  useWWUiStore.getState().setView('ending');
  return 'finished';
}

export const useWWSimStore = create<WWSimStore>((set, get) => ({
  inputs: null,
  sim: null,
  runId: 0,
  playback: 'idle',
  speed: 1,
  replayChoices: null,

  start: (inputs) => {
    clearReplayTimer();
    clearHash();
    const resolvedInputs = inputs ?? loadWWInputs() ?? createWWInputs(new Date().getFullYear());
    const sim = createInitialWWState(resolvedInputs, crypto.randomUUID(), WW_DEFAULT_CONFIG);
    set((state) => ({ inputs: resolvedInputs, sim, runId: state.runId + 1, playback: 'eventPending', speed: 1, replayChoices: null }));
    saveWWInputs(resolvedInputs);
    useWWUiStore.setState({ view: 'simulating', eventMinimized: false, historyOpen: false, sharedData: null, shareError: null });
    persist();
    scheduleReplayAdvance();
    syncWWDriver();
  },

  startReplay: (data) => {
    clearReplayTimer();
    clearHash();
    const sim = createInitialWWState(data.inputs, data.seed, WW_DEFAULT_CONFIG);
    set((state) => ({ inputs: data.inputs, sim, runId: state.runId + 1, playback: sim.pending ? 'eventPending' : 'playing', speed: 1, replayChoices: data.choices }));
    useWWUiStore.setState({ view: 'simulating', eventMinimized: false, historyOpen: false });
    scheduleReplayAdvance();
    syncWWDriver();
  },

  replayCurrent: () => {
    const { sim } = get();
    if (!sim) return;
    get().startReplay({ inputs: sim.inputs, seed: sim.seed, choices: wwChoiceLog(sim) });
  },

  rewindTo: (eventIndex) => {
    const { sim } = get();
    if (!sim) return;
    const log = wwChoiceLog(sim);
    const target = log.find((choice) => choice.eventIndex === eventIndex);
    if (!target) return;
    const prefix = log.filter((choice) => choice.eventIndex < eventIndex);
    const state = rebuildWWTo(sim.inputs, sim.seed, prefix, target.age - sim.inputs.startAge, WW_DEFAULT_CONFIG, true);
    if (!state.pending || state.pending.eventIndex !== eventIndex || state.pending.event.id !== target.eventId) return;
    clearReplayTimer();
    clearHash();
    set((current) => ({ sim: state, runId: current.runId + 1, playback: 'eventPending', replayChoices: null }));
    useWWUiStore.setState({ view: 'simulating', eventMinimized: false });
    persist();
    syncWWDriver();
  },

  restoreSaved: () => {
    const saved = loadWWRun();
    if (!saved) return false;
    const sim = rebuildWWTo(saved.inputs, saved.seed, saved.choices, saved.nextYearIndex, WW_DEFAULT_CONFIG, saved.playback === 'eventPending');
    const finished = sim.status === 'ended';
    if (sim.age - sim.inputs.startAge !== saved.nextYearIndex
      || finished !== (saved.playback === 'finished')
      || Boolean(sim.pending) !== (saved.playback === 'eventPending')
      || JSON.stringify(wwChoiceLog(sim)) !== JSON.stringify(saved.choices)) return false;
    clearReplayTimer();
    set((state) => ({ inputs: saved.inputs, sim, runId: state.runId + 1, playback: saved.playback, speed: saved.speed, replayChoices: null }));
    useWWUiStore.setState({ view: finished ? 'ending' : 'simulating', eventMinimized: false });
    if (finished && sim.ending) useWWUiStore.getState().unlockEnding(sim.ending.key);
    syncWWDriver();
    return true;
  },

  openLocation: () => {
    clearReplayTimer();
    set({ sim: null, playback: 'idle', replayChoices: null, runId: get().runId + 1 });
    syncWWDriver();
    useWWUiStore.setState({ view: 'setup', historyOpen: false, sharedData: null, shareError: null });
    if (!location.hash) {
      get().restoreSaved();
      return;
    }
    const result = decodeCompleteWWShareHash(location.hash);
    if (result.ok) {
      get().startReplay(result.data);
      useWWUiStore.getState().showShared(result.data);
    } else {
      useWWUiStore.getState().setShareError(result.message);
      clearHash();
    }
  },

  tick: () => {
    const { sim, playback } = get();
    if (!sim || playback !== 'playing') return;
    const state = stepWWYear(sim);
    const nextPlayback = completeIfNeeded(state);
    set({ sim: state, playback: nextPlayback });
    persist();
    if (nextPlayback === 'eventPending') scheduleReplayAdvance();
    syncWWDriver();
  },

  choose: (choiceId) => {
    const { sim, playback } = get();
    if (!sim || playback !== 'eventPending' || !sim.pending) return;
    const state = chooseWW(sim, choiceId);
    const nextPlayback = completeIfNeeded(state);
    set({ sim: state, playback: nextPlayback });
    persist();
    if (nextPlayback === 'eventPending') scheduleReplayAdvance();
    syncWWDriver();
  },

  togglePause: () => {
    const { playback } = get();
    if (playback === 'playing') set({ playback: 'paused' });
    else if (playback === 'paused') set({ playback: 'playing' });
    else return;
    persist();
    syncWWDriver();
  },

  suspendPlayback: () => {
    clearReplayTimer();
    if (get().playback === 'playing') set({ playback: 'paused' });
    persist();
    syncWWDriver();
  },

  setSpeed: (speed) => {
    set({ speed });
    persist();
  },

  restart: () => {
    clearReplayTimer();
    if (!get().replayChoices) clearWWRun();
    clearHash();
    set((state) => ({ sim: null, playback: 'idle', replayChoices: null, runId: state.runId + 1 }));
    useWWUiStore.setState({ view: 'setup', eventMinimized: false, historyOpen: false, sharedData: null, shareError: null });
    syncWWDriver();
  },
}));

if (import.meta.env.DEV) {
  (window as unknown as { __wwSim: typeof useWWSimStore }).__wwSim = useWWSimStore;
}
