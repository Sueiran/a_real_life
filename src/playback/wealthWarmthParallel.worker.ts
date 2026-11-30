import { calculateWWParallel } from './wealthWarmthParallelCalculation';
import type { WWInputs, WWParallelResult } from '../simulation/wealthWarmthTypes';

export interface WWParallelRequest {
  inputs: WWInputs;
  seed: string;
}

export type WWParallelResponse =
  | { data: WWParallelResult; elapsedMs: number }
  | { error: string };

self.onmessage = (event: MessageEvent<WWParallelRequest>) => {
  const started = performance.now();
  try {
    const data = calculateWWParallel(event.data.inputs, event.data.seed);
    self.postMessage({ data, elapsedMs: performance.now() - started } satisfies WWParallelResponse);
  } catch {
    self.postMessage({ error: '平行宇宙计算失败' } satisfies WWParallelResponse);
  }
};
