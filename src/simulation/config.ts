import type { InvestmentStrategy, SimConfig } from './types';
import type { WWConfig } from './wealthWarmthTypes';

export const DEFAULT_CONFIG: SimConfig = {
  inflation: 0.025,
  incomeGrowth: 0.03,
  marketMean: 0.07,
  marketStd: 0.15,
  withdrawalMultiple: 25,
  debtRate: 0.08,
  returnFloor: -0.95,
  bankruptConsecutiveYears: 5,
  bankruptDebtMultiple: 5,
};

export const INVESTMENT_STRATEGIES: readonly InvestmentStrategy[] = [
  { id: 'aggressive', label: '进取', marketMean: 0.09, marketStd: 0.22 },
  { id: 'balanced', label: '平衡', marketMean: DEFAULT_CONFIG.marketMean, marketStd: DEFAULT_CONFIG.marketStd },
  { id: 'conservative', label: '保守', marketMean: 0.045, marketStd: 0.08 },
];

export const MONTE_CARLO_DEFAULT_PATHS = 300;
export const MONTE_CARLO_MAX_PATHS = 10000;

export const WW_START_AGE = 18 as const;
export const WW_END_AGE = 60 as const;
export const WW_GOAL = 3_000_000;
export const WW_INITIAL_WEALTH = 30_000;
export const WW_INITIAL_WARMTH = 60;
export const WW_INITIAL_GROWTH = 30;

export const WW_DEFAULT_CONFIG: WWConfig = {
  baseReturn: 0.04,
  returnJitter: 0.12,
  randomEventChance: 0.2,
  randomEventMinGap: 3,
  initialExpenses: 12_000,
  smallWealthThreshold: 800_000,
};
