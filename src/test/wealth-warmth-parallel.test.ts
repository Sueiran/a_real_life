import { describe, expect, it } from 'vitest';
import { calculateWWParallel, WW_PARALLEL_PATHS } from '../playback/wealthWarmthParallelCalculation';
import { WW_ENDING_ORDER } from '../simulation/wealthWarmthEndings';
import { createWWInputs } from '../simulation/wealthWarmthEngine';

describe('Wealth × Warmth 平行宇宙', () => {
  it('固定首选项策略产生确定性、完整且有限的路径', () => {
    const inputs = createWWInputs();
    const first = calculateWWParallel(inputs, 'parallel-seed', 40);
    const second = calculateWWParallel(inputs, 'parallel-seed', 40);
    expect(second).toEqual(first);
    expect(first.totalPaths).toBe(40);
    expect(first.paths).toHaveLength(40);
    expect(new Set(first.paths.map((path) => path.seed)).size).toBe(40);
    for (const path of first.paths) {
      expect(path.history).toHaveLength(43);
      expect(Number.isFinite(path.wealth)).toBe(true);
      expect(WW_ENDING_ORDER).toContain(path.endingKey);
    }
  });

  it('结局计数、自由人数与分位数互相一致', () => {
    const result = calculateWWParallel(createWWInputs(), 'parallel-stats', 60);
    const endingTotal = Object.values(result.endingCounts).reduce((sum, count) => sum + count, 0);
    expect(endingTotal).toBe(result.totalPaths);
    expect(result.freeCount).toBe(result.paths.filter((path) => path.freeAt !== null).length);
    expect(result.wealthP10).toBeLessThanOrEqual(result.wealthP50);
    expect(result.wealthP50).toBeLessThanOrEqual(result.wealthP90);
    expect(WW_PARALLEL_PATHS).toBe(300);
  });
});
