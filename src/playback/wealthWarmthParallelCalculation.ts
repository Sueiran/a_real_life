import { WW_DEFAULT_CONFIG } from '../simulation/config';
import { chooseWW, createInitialWWState, stepWWYear, wwEventChoices } from '../simulation/wealthWarmthEngine';
import { WW_ENDING_ORDER } from '../simulation/wealthWarmthEndings';
import type { WWEndingKey, WWInputs, WWParallelPath, WWParallelResult } from '../simulation/wealthWarmthTypes';

export const WW_PARALLEL_PATHS = 300;

function percentile(sorted: readonly number[], fraction: number): number {
  if (!sorted.length) return 0;
  const index = (sorted.length - 1) * fraction;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

export function calculateWWParallel(inputs: WWInputs, seed: string, count = WW_PARALLEL_PATHS): WWParallelResult {
  const paths: WWParallelPath[] = [];
  const endingCounts = Object.fromEntries(WW_ENDING_ORDER.map((key) => [key, 0])) as Record<WWEndingKey, number>;
  for (let index = 0; index < count; index++) {
    let state = createInitialWWState(inputs, `${seed}::parallel::${index}`, WW_DEFAULT_CONFIG);
    let guard = 0;
    while (state.status === 'running' && guard++ < 1000) {
      if (state.pending) {
        const choices = wwEventChoices(state, state.pending.event);
        state = chooseWW(state, choices[0].id);
      } else {
        state = stepWWYear(state);
      }
    }
    if (state.status !== 'ended' || !state.ending) throw new Error('平行路径未能完成');
    paths.push({
      seed: state.seed,
      endingKey: state.ending.key,
      wealth: state.wealth,
      warmth: state.warmth,
      growth: state.growth,
      freeAt: state.freeAt,
      history: state.history,
    });
    endingCounts[state.ending.key]++;
  }
  const wealth = paths.map((path) => path.wealth).sort((a, b) => a - b);
  const freeAges = paths.map((path) => path.freeAt).filter((age): age is number => age !== null).sort((a, b) => a - b);
  const middle = Math.floor(freeAges.length / 2);
  const medianFreeAge = freeAges.length === 0 ? null
    : freeAges.length % 2 ? freeAges[middle] : (freeAges[middle - 1] + freeAges[middle]) / 2;
  return {
    totalPaths: count,
    paths,
    endingCounts,
    wealthP10: percentile(wealth, 0.1),
    wealthP50: percentile(wealth, 0.5),
    wealthP90: percentile(wealth, 0.9),
    freeCount: freeAges.length,
    medianFreeAge,
  };
}
