import { useWWSimStore } from '../store/wealthWarmthStore';

const YEAR_MS = 1100;
let rafId: number | null = null;
let lastTs: number | null = null;
let accumulated = 0;

function frame(ts: number): void {
  const store = useWWSimStore.getState();
  if (store.playback !== 'playing') {
    stopWWDriver();
    return;
  }
  if (lastTs === null) lastTs = ts;
  const interval = YEAR_MS / store.speed;
  accumulated += Math.min(ts - lastTs, interval);
  lastTs = ts;
  while (accumulated >= interval) {
    accumulated -= interval;
    useWWSimStore.getState().tick();
    if (useWWSimStore.getState().playback !== 'playing') {
      stopWWDriver();
      return;
    }
  }
  rafId = requestAnimationFrame(frame);
}

export function syncWWDriver(): void {
  const playing = useWWSimStore.getState().playback === 'playing';
  if (playing && rafId === null) {
    lastTs = null;
    accumulated = 0;
    rafId = requestAnimationFrame(frame);
  } else if (!playing) {
    stopWWDriver();
  }
}

export function stopWWDriver(): void {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
  lastTs = null;
  accumulated = 0;
}
