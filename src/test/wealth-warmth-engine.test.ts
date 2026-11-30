import { describe, expect, it } from 'vitest';
import { WW_DEFAULT_CONFIG } from '../simulation/config';
import { chooseWW, createInitialWWState, createWWInputs, rebuildWWTo, replayWW, stepWWYear, wwAnnualExpenses, wwAnnualIncome, wwChoiceLog, wwEventChoices } from '../simulation/wealthWarmthEngine';
import { resolveWWEnding } from '../simulation/wealthWarmthEndings';
import type { WWEffect, WWState } from '../simulation/wealthWarmthTypes';
import { WW_EVENTS, WW_RANDOM_EVENTS, WW_SCHEDULE_EVENTS } from '../events/wealthWarmth';
import { completeWW, firstWWChoice, lastWWChoice } from './wwFixtures';

function chooseForCollegePath(state: WWState): WWState {
  if (!state.pending) return stepWWYear(state);
  if (state.pending.event.id === 'studentPartTime') return chooseWW(state, 'study');
  if (state.pending.event.id === 'collegeProject') return chooseWW(state, 'community');
  return chooseWW(state, wwEventChoices(state, state.pending.event)[0].id);
}

describe('Wealth × Warmth 引擎', () => {
  it('18 岁开局保留原型的初始参数与第一个抉择', () => {
    const state = createInitialWWState(createWWInputs(2026), 'seed');
    expect(state.age).toBe(18);
    expect(state.wealth).toBe(30000);
    expect(state.warmth).toBe(60);
    expect(state.growth).toBe(30);
    expect(state.pending?.event.id).toBe('path18');
    expect(state.history).toHaveLength(1);
  });

  it('直接就业立即建立长期收支，并在 19 岁进入租房事件', () => {
    const initial = createInitialWWState(createWWInputs(), 'direct');
    const state = chooseWW(initial, 'direct');
    expect(state.income).toBe(45000);
    expect(state.expenses).toBe(18000);
    expect(wwAnnualIncome(state)).toBe(45000);
    expect(wwAnnualExpenses(state)).toBe(18000);
    expect(state.pending).toBeNull();
    const next = stepWWYear(state);
    expect(next.age).toBe(19);
    expect(next.pending?.event.id).toBe('rent');
  });

  it('本科学费只覆盖四个学年，到期自动结束并写入日志', () => {
    let state = chooseWW(createInitialWWState(createWWInputs(), 'tuition'), 'college');
    expect(state.terms.find((term) => term.id === 'tuition')).toMatchObject({ fromAge: 19, untilAge: 22, years: 4 });
    let guard = 0;
    while (state.age < 23 && guard++ < 100) state = chooseForCollegePath(state);
    expect(state.age).toBe(23);
    expect(state.terms.some((term) => term.id === 'tuition')).toBe(false);
    expect(state.log.some((entry) => entry.kind === 'term' && entry.text.includes('本科学费'))).toBe(true);
  });

  it('未来回响按独立种子在到期年结算，不依赖限期收支', () => {
    let state = chooseWW(createInitialWWState(createWWInputs(), 'echo'), 'college');
    let guard = 0;
    while (state.age < 21 && guard++ < 100) state = chooseForCollegePath(state);
    expect(state.age).toBe(21);
    expect(state.resolvedEchoes.some((echo) => echo.title === '专注学习的回音')).toBe(true);
    expect(state.echoes.some((echo) => echo.title === '专注学习的回音')).toBe(false);
  });

  it('相同种子与选择序列逐字段复现，改种子后轨迹不同', () => {
    const first = completeWW('same-seed');
    const second = completeWW('same-seed');
    const other = completeWW('other-seed');
    expect(second).toEqual(first);
    expect(other.history).not.toEqual(first.history);
    expect(replayWW({ inputs: first.inputs, seed: first.seed, choices: wwChoiceLog(first) })).toEqual(first);
  });

  it('多种种子与首/末选项策略都能走到 60 岁且数值有限', () => {
    for (let index = 0; index < 12; index++) {
      for (const policy of [firstWWChoice, lastWWChoice]) {
        const state = completeWW(`audit-${index}`, policy);
        expect(state.age).toBe(60);
        expect(state.status).toBe('ended');
        expect(state.ending).not.toBeNull();
        expect(state.history).toHaveLength(43);
        expect(Number.isFinite(state.wealth)).toBe(true);
        expect(Number.isFinite(state.warmth)).toBe(true);
        expect(Number.isFinite(state.growth)).toBe(true);
      }
    }
  });

  it('存档游标可重建到指定待决事件，并保留完整前缀', () => {
    const full = completeWW('rewind');
    const target = full.choices[2];
    const prefix = full.choices.filter((choice) => choice.eventIndex < target.eventIndex);
    const rebuilt = rebuildWWTo(full.inputs, full.seed, prefix, target.age - full.inputs.startAge, WW_DEFAULT_CONFIG, true);
    expect(rebuilt.pending?.eventIndex).toBe(target.eventIndex);
    expect(rebuilt.pending?.event.id).toBe(target.eventId);
    expect(rebuilt.choices).toEqual(prefix);
  });

  it('错误的选择日志不会套用到其他事件', () => {
    const full = completeWW('bad-log');
    const target = full.choices[0];
    expect(() => chooseWW(createInitialWWState(full.inputs, full.seed), 'bogus')).toThrow();
    expect(() => chooseWW(createInitialWWState(full.inputs, full.seed), target.choiceId, { ...target, eventId: 'wrong' })).toThrow();
  });
});

describe('Wealth × Warmth 结局判定', () => {
  const base = createInitialWWState(createWWInputs(), 'ending');
  const cases: Array<[string, number, number, number]> = [
    ['both', 3_000_000, 60, 55],
    ['freeGrowth', 3_000_000, 30, 65],
    ['free', 3_000_000, 50, 30],
    ['island', 3_000_000, 30, 30],
    ['small', 800_000, 60, 30],
    ['lights', 100_000, 60, 30],
    ['self', 100_000, 30, 65],
    ['cold', 800_000, 30, 30],
    ['together', -1, 60, 30],
    ['debt', -1, 30, 30],
    ['plain', 100_000, 30, 30],
  ];

  it.each(cases)('%s 结局按财富、温度与成长组合判定', (key, wealth, warmth, growth) => {
    expect(resolveWWEnding({ ...base, wealth, warmth, growth }).key).toBe(key);
  });
});

describe('Wealth × Warmth 事件数据红线', () => {
  it('事件 ID 唯一，选项非空，回响概率归一且年限有效', () => {
    const ids = WW_EVENTS.map((event) => event.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known = new Set(ids);
    for (const event of WW_EVENTS) {
      expect(event.choices.length).toBeGreaterThan(0);
      for (const choice of event.choices) {
        for (const effect of choice.effects) checkEffect(effect, known);
      }
      for (const effect of event.effect ?? []) checkEffect(effect, known);
    }
    for (const event of WW_RANDOM_EVENTS) {
      expect(event.minAge).toBeLessThanOrEqual(event.maxAge!);
    }
  });

  it('计划事件都引用已知事件', () => {
    const known = new Set(WW_EVENTS.map((event) => event.id));
    for (const event of WW_SCHEDULE_EVENTS) expect(known.has(event.id)).toBe(true);
  });

  it('模拟与事件层不依赖 UI、时钟或非注入随机源', () => {
    const sources = {
      ...import.meta.glob('../simulation/wealthWarmth*.ts', { query: '?raw', import: 'default', eager: true }),
      ...import.meta.glob('../events/wealthWarmth/*.ts', { query: '?raw', import: 'default', eager: true }),
    } as Record<string, string>;
    for (const [file, source] of Object.entries(sources)) {
      expect(source, file).not.toMatch(/Math\.random|Date\.now|new Date\(/);
      expect(source, file).not.toMatch(/from ['"](react|zustand|echarts|motion)/);
    }
  });
});

function checkEffect(effect: WWEffect, known: Set<string>): void {
  if (effect.type === 'echo') {
    expect(effect.echo.years).toBeGreaterThan(0);
    expect(effect.echo.outcomes.reduce((sum, outcome) => sum + outcome.probability, 0)).toBeCloseTo(1, 10);
    for (const outcome of effect.echo.outcomes) {
      for (const nested of outcome.effects) checkEffect(nested, known);
    }
  }
  if (effect.type === 'schedule') {
    for (const schedule of effect.schedules) {
      expect(known.has(schedule.eventId)).toBe(true);
      expect(schedule.afterYears).toBeGreaterThan(0);
    }
  }
}
