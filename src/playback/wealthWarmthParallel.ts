import type { WWParallelResult, WWState } from '../simulation/wealthWarmthTypes';
import type { WWParallelRequest, WWParallelResponse } from './wealthWarmthParallel.worker';

export interface WWParallelSnapshot {
  data: WWParallelResult | null;
  computing: boolean;
  elapsedMs: number | null;
  error: string | null;
}

type Listener = (snapshot: WWParallelSnapshot) => void;
interface Entry {
  key: string;
  sim: WWState;
  snapshot: WWParallelSnapshot;
  listeners: Set<Listener>;
  worker: Worker | null;
  task: ReturnType<typeof setTimeout> | null;
  cancel: ReturnType<typeof setTimeout> | null;
}

const empty: WWParallelSnapshot = { data: null, computing: false, elapsedMs: null, error: null };
let current: Entry | null = null;

function keyFor(sim: WWState, runId: number): string {
  return JSON.stringify([runId, sim.inputs, sim.seed]);
}

function publish(entry: Entry): void {
  for (const listener of entry.listeners) listener(entry.snapshot);
}

function stop(entry: Entry): void {
  if (entry.task !== null) clearTimeout(entry.task);
  if (entry.cancel !== null) clearTimeout(entry.cancel);
  entry.worker?.terminate();
  entry.worker = null;
  entry.task = null;
  entry.cancel = null;
  entry.snapshot = { ...entry.snapshot, computing: false };
}

function schedule(entry: Entry): void {
  if (entry.task !== null || entry.snapshot.computing || entry.snapshot.data || entry.snapshot.error) return;
  entry.task = setTimeout(() => {
    entry.task = null;
    if (current !== entry || entry.listeners.size === 0) return;
    entry.snapshot = { ...entry.snapshot, computing: true, error: null };
    publish(entry);
    try {
      const worker = new Worker(new URL('./wealthWarmthParallel.worker.ts', import.meta.url), { type: 'module' });
      entry.worker = worker;
      worker.onerror = () => fail(entry, worker, '平行宇宙暂时无法计算');
      worker.onmessageerror = () => fail(entry, worker, '平行宇宙计算结果无法读取');
      worker.onmessage = (event: MessageEvent<WWParallelResponse>) => {
        if (current !== entry || entry.worker !== worker) return;
        const response = event.data;
        if ('error' in response) {
          fail(entry, worker, response.error);
          return;
        }
        entry.snapshot = { data: response.data, computing: false, elapsedMs: response.elapsedMs, error: null };
        entry.worker?.terminate();
        entry.worker = null;
        publish(entry);
      };
      worker.postMessage({ inputs: entry.sim.inputs, seed: entry.sim.seed } satisfies WWParallelRequest);
    } catch {
      fail(entry, null, '平行宇宙暂时无法启动');
    }
  }, 0);
}

function fail(entry: Entry, worker: Worker | null, message: string): void {
  if (current !== entry || (worker && entry.worker !== worker)) return;
  stop(entry);
  entry.snapshot = { ...entry.snapshot, computing: false, error: message };
  publish(entry);
}

export function subscribeWWParallel(sim: WWState, runId: number, listener: Listener): () => void {
  const key = keyFor(sim, runId);
  if (!current || current.key !== key) {
    if (current) stop(current);
    current = { key, sim, listeners: new Set(), worker: null, task: null, cancel: null, snapshot: empty };
  }
  const entry = current;
  if (entry.cancel !== null) clearTimeout(entry.cancel);
  entry.cancel = null;
  entry.listeners.add(listener);
  listener(entry.snapshot);
  schedule(entry);
  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size === 0) entry.cancel = setTimeout(() => stop(entry), 0);
  };
}

export function retryWWParallel(sim: WWState, runId: number): void {
  if (!current || current.key !== keyFor(sim, runId)) return;
  current.snapshot = empty;
  publish(current);
  schedule(current);
}
