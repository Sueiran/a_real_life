import { decimalUnits, moneyUnits } from './money';
import { wwChoiceLog } from './wealthWarmthEngine';
import type { WWReplayData, WWState } from './wealthWarmthTypes';

export const WW_RULES_VERSION = 'wealth-warmth-1' as const;

function fingerprint(text: string): string {
  let hash = 144066263297769815596495629667062367629n;
  const prime = 309485009821345068724781371n;
  const mask = (1n << 128n) - 1n;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    hash = ((hash ^ BigInt(code & 255)) * prime) & mask;
    hash = ((hash ^ BigInt(code >>> 8)) * prime) & mask;
  }
  return hash.toString(16).padStart(32, '0');
}

export function createWWReplayData(state: WWState): WWReplayData {
  if (state.status !== 'ended' || !state.ending || state.pending) throw new Error('只能分享完整结局');
  const { inputs: i, config: c } = state;
  const choices = wwChoiceLog(state);
  const outcome = {
    age: state.age,
    calendarYear: inputsCalendarYear(state),
    wealth: state.wealth,
    warmth: state.warmth,
    growth: state.growth,
    endingKey: state.ending.key,
  };
  const canonical = [
    1,
    WW_RULES_VERSION,
    [i.startAge, i.startYear, i.endAge, moneyUnits(i.initialWealth).toString(), i.initialWarmth, i.initialGrowth, moneyUnits(i.goalAmount).toString()],
    [c.baseReturn, c.returnJitter, c.randomEventChance, c.randomEventMinGap, moneyUnits(c.initialExpenses).toString(), moneyUnits(c.smallWealthThreshold).toString()],
    state.seed,
    choices.map((choice) => [choice.eventIndex, choice.age, choice.eventId, choice.choiceId]),
    state.history.map((point) => [
      point.age, point.calendarYear, moneyUnits(point.wealth).toString(), point.warmth, point.growth,
      moneyUnits(point.income).toString(), moneyUnits(point.expenses).toString(),
      decimalUnits(point.returnRate, 12).toString(), moneyUnits(point.delta).toString(), point.eventIds, point.echoTitles,
    ]),
    [outcome.age, outcome.calendarYear, moneyUnits(outcome.wealth).toString(), outcome.warmth, outcome.growth, outcome.endingKey],
  ];
  return {
    v: 1,
    rulesVersion: WW_RULES_VERSION,
    inputs: { ...i },
    seed: state.seed,
    choices,
    outcome,
    fingerprint: fingerprint(JSON.stringify(canonical)),
  };
}

function inputsCalendarYear(state: WWState): number {
  return state.inputs.startYear + state.age - state.inputs.startAge;
}
