import { WW_EVENTS, WW_SCHEDULE_EVENTS, WW_RANDOM_EVENTS, wwEventById } from '../events/wealthWarmth';
import {
  WW_DEFAULT_CONFIG,
  WW_END_AGE,
  WW_GOAL,
  WW_INITIAL_GROWTH,
  WW_INITIAL_WARMTH,
  WW_INITIAL_WEALTH,
  WW_START_AGE,
} from './config';
import { resolveWWEnding } from './wealthWarmthEndings';
import { createRng } from './rng';
import type {
  WWChoice,
  WWChoiceLogEntry,
  WWCondition,
  WWConfig,
  WWEffect,
  WWEvent,
  WWHistoryPoint,
  WWInputs,
  WWPendingEcho,
  WWReplaySource,
  WWResolvedEcho,
  WWScheduleSpec,
  WWState,
  WWTerm,
  WWTermSpec,
} from './wealthWarmthTypes';

type Mutable<T> = { -readonly [P in keyof T]: T[P] };

export function createWWInputs(startYear = 2026): WWInputs {
  return {
    startAge: WW_START_AGE,
    startYear,
    endAge: WW_END_AGE,
    initialWealth: WW_INITIAL_WEALTH,
    initialWarmth: WW_INITIAL_WARMTH,
    initialGrowth: WW_INITIAL_GROWTH,
    goalAmount: WW_GOAL,
  };
}

export function wwAnnualIncome(state: WWState): number {
  let multiplier = 1;
  let extra = 0;
  for (const term of state.terms) {
    if (term.incomeMult) multiplier *= term.incomeMult;
    if (term.income) extra += term.income;
  }
  return Math.round(state.income * multiplier + extra);
}

export function wwAnnualExpenses(state: WWState): number {
  return state.expenses + state.terms.reduce((sum, term) => sum + (term.expense ?? 0), 0);
}

export function wwEventChoices(state: WWState, event: WWEvent): WWChoice[] {
  return event.choices.filter((choice) => !choice.when || wwMatchesCondition(state, choice.when));
}

export function wwMatchesCondition(state: WWState, condition: WWCondition): boolean {
  switch (condition.type) {
    case 'all': return condition.conditions.every((item) => wwMatchesCondition(state, item));
    case 'education': return state.education === condition.value;
    case 'studying': return state.studying === condition.value;
    case 'employment': return condition.values.includes(state.employment);
    case 'housing': return state.housing === condition.value;
    case 'city': return state.city === condition.value;
    case 'partner': return state.partner === condition.value;
    case 'children': return state.children >= condition.min;
    case 'relationshipDecided': return state.relationshipDecided === condition.value;
    case 'hasTerm': return state.terms.some((term) => term.id === condition.id);
    case 'noTerm': return !state.terms.some((term) => term.id === condition.id);
    case 'wealthMin': return state.wealth >= condition.amount;
  }
}

function eligibleEvent(state: WWState, event: WWEvent): boolean {
  return !state.done.includes(event.id) && (!event.when || wwMatchesCondition(state, event.when));
}

function appendLog(state: Mutable<WWState>, kind: 'choice' | 'echo' | 'term' | 'system', text: string): void {
  state.log = [...state.log, { age: state.age, kind, text }];
}

function addTerm(state: Mutable<WWState>, spec: WWTermSpec, source: string): void {
  const years = spec.years ?? (spec.untilStudyEnd ? (state.studyUntil ?? state.age) - state.age : 0);
  if (years <= 0) return;
  const term: WWTerm = {
    ...spec,
    years,
    fromAge: state.age + 1,
    untilAge: state.age + years,
    source,
  };
  state.terms = [...state.terms.filter((item) => item.id !== term.id), term];
}

function stopTerm(state: Mutable<WWState>, id: string): void {
  const term = state.terms.find((item) => item.id === id);
  if (!term) return;
  state.terms = state.terms.filter((item) => item.id !== id);
  appendLog(state, 'term', `提前结束 · ${term.label}（原选择：${term.source}）`);
}

function scheduleEvent(state: Mutable<WWState>, spec: WWScheduleSpec, sourceEventId: string): void {
  if (spec.condition && !wwMatchesCondition(state, spec.condition)) return;
  const dueAge = state.age + spec.afterYears;
  if (dueAge > state.inputs.endAge || state.done.includes(spec.eventId) || !wwEventById(spec.eventId)) return;
  if (state.scheduled.some((item) => item.eventId === spec.eventId && item.dueAge === dueAge)) return;
  state.scheduled = [...state.scheduled, { ...spec, dueAge, source: sourceEventId }]
    .sort((a, b) => a.dueAge - b.dueAge);
}

function addEcho(state: Mutable<WWState>, effect: Extract<WWEffect, { type: 'echo' }>, sourceEventId: string, eventIndex: number): void {
  const echo: WWPendingEcho = {
    ...effect.echo,
    id: `${eventIndex}:${sourceEventId}`,
    eventIndex,
    sourceEventId,
    sourceAge: state.age,
    dueAge: state.age + effect.echo.years,
  };
  state.echoes = [...state.echoes, echo].sort((a, b) => a.dueAge - b.dueAge);
}

function applyEffects(
  state: Mutable<WWState>,
  effects: readonly WWEffect[],
  source: string,
  sourceEventId: string,
  eventIndex: number,
): void {
  for (const effect of effects) {
    switch (effect.type) {
      case 'cash':
        state.wealth += effect.amount;
        break;
      case 'wealthMult':
        state.wealth = Math.round(state.wealth * effect.factor);
        break;
      case 'incomeSet':
        state.income = effect.amount;
        break;
      case 'incomeAdd':
        state.income += effect.amount;
        break;
      case 'incomeMult':
        state.income = Math.round(state.income * effect.factor);
        break;
      case 'expenseSet':
        state.expenses = effect.amount;
        break;
      case 'expenseAdd':
        state.expenses += effect.amount;
        break;
      case 'expenseMult':
        state.expenses = Math.round(state.expenses * effect.factor);
        break;
      case 'warmth':
        state.warmth = Math.max(0, Math.min(100, state.warmth + effect.amount));
        break;
      case 'growth':
        state.growth = Math.max(0, Math.min(100, state.growth + effect.amount));
        break;
      case 'flag':
        if (effect.flag === 'career') state.career++;
        else if (effect.flag === 'family') state.family++;
        else state.self++;
        break;
      case 'set':
        Object.assign(state, effect.values);
        break;
      case 'stopTerm':
        stopTerm(state, effect.id);
        break;
      case 'stopTerms':
        for (const id of effect.ids) stopTerm(state, id);
        break;
      case 'term':
        addTerm(state, effect.term, source);
        break;
      case 'schedule':
        for (const spec of effect.schedules) scheduleEvent(state, spec, sourceEventId);
        break;
      case 'echo':
        addEcho(state, effect, sourceEventId, eventIndex);
        break;
    }
  }
}

function updateCurrentHistory(state: Mutable<WWState>, eventId?: string, echoTitles: readonly string[] = []): void {
  const current = state.history[state.history.length - 1];
  if (!current) return;
  const point: WWHistoryPoint = {
    ...current,
    wealth: state.wealth,
    warmth: state.warmth,
    growth: state.growth,
    income: wwAnnualIncome(state),
    expenses: wwAnnualExpenses(state),
    eventIds: eventId && !current.eventIds.includes(eventId) ? [...current.eventIds, eventId] : current.eventIds,
    echoTitles: echoTitles.length ? [...current.echoTitles, ...echoTitles] : current.echoTitles,
  };
  state.history = [...state.history.slice(0, -1), point];
}

function openNextEvent(state: Mutable<WWState>, allowRandom: boolean): boolean {
  let event: WWEvent | undefined;
  state.scheduled = [...state.scheduled].sort((a, b) => a.dueAge - b.dueAge);
  while (state.scheduled.length && state.scheduled[0].dueAge <= state.age && !event) {
    const item = state.scheduled[0];
    state.scheduled = state.scheduled.slice(1);
    const scheduled = wwEventById(item.eventId);
    if (scheduled && eligibleEvent(state, scheduled) && (!item.condition || wwMatchesCondition(state, item.condition))) {
      event = scheduled;
    }
  }
  if (!event) {
    event = WW_SCHEDULE_EVENTS.find((candidate) => candidate.age === state.age && eligibleEvent(state, candidate));
  }
  if (!event && allowRandom) {
    const pool = WW_RANDOM_EVENTS.filter((candidate) =>
      candidate.minAge !== undefined && candidate.minAge <= state.age
      && candidate.maxAge !== undefined && candidate.maxAge >= state.age
      && eligibleEvent(state, candidate));
    const gap = state.age - state.lastEventAge;
    const triggered = gap >= state.config.randomEventMinGap
      || createRng(state.seed, `event:${state.age}:trigger`).next() < state.config.randomEventChance;
    if (pool.length && triggered) {
      const index = Math.floor(createRng(state.seed, `event:${state.age}:pick`).next() * pool.length);
      event = pool[index];
    }
  }
  if (!event) return false;
  state.pending = { event, eventIndex: state.eventIndex };
  state.eventIndex++;
  state.lastEventAge = state.age;
  updateCurrentHistory(state, event.id);
  return true;
}

function finishIfNeeded(state: Mutable<WWState>): void {
  if (state.age < state.inputs.endAge || state.pending || state.status === 'ended') return;
  state.status = 'ended';
  state.ending = resolveWWEnding(state);
}

export function createInitialWWState(
  inputs: WWInputs,
  seed: string,
  config: WWConfig = WW_DEFAULT_CONFIG,
): WWState {
  const initial: WWHistoryPoint = {
    age: inputs.startAge,
    calendarYear: inputs.startYear,
    wealth: inputs.initialWealth,
    warmth: inputs.initialWarmth,
    growth: inputs.initialGrowth,
    income: 0,
    expenses: config.initialExpenses,
    returnRate: 0,
    delta: 0,
    eventIds: [],
    echoTitles: [],
  };
  const state: Mutable<WWState> = {
    inputs,
    config,
    seed,
    age: inputs.startAge,
    wealth: inputs.initialWealth,
    warmth: inputs.initialWarmth,
    growth: inputs.initialGrowth,
    income: 0,
    expenses: config.initialExpenses,
    education: 'undecided',
    studying: false,
    studyUntil: null,
    employment: 'none',
    housing: 'undecided',
    city: 'home',
    partner: false,
    married: false,
    children: 0,
    relationshipDecided: false,
    commitmentDone: false,
    familyPlanDone: false,
    childfree: false,
    career: 0,
    family: 0,
    self: 0,
    done: [],
    terms: [],
    scheduled: [],
    echoes: [],
    resolvedEchoes: [],
    history: [initial],
    log: [],
    choices: [],
    pending: null,
    eventIndex: 0,
    lastEventAge: inputs.startAge,
    freeAt: null,
    lastEcho: null,
    status: 'running',
    ending: null,
  };
  openNextEvent(state, false);
  return state;
}

function resolveEchoes(state: Mutable<WWState>): WWResolvedEcho[] {
  const resolved: WWResolvedEcho[] = [];
  const remaining: WWPendingEcho[] = [];
  for (const echo of state.echoes) {
    if (echo.dueAge > state.age) {
      remaining.push(echo);
      continue;
    }
    const outcome = echo.outcomes.length === 1
      ? echo.outcomes[0]
      : pickOutcome(state.seed, echo, echo.outcomes);
    applyEffects(state, outcome.effects, `${echo.sourceEventId} · 未来回响`, echo.sourceEventId, echo.eventIndex);
    const item: WWResolvedEcho = { id: echo.id, age: state.age, title: echo.title, text: outcome.text, scene: outcome.scene };
    resolved.push(item);
    state.resolvedEchoes = [...state.resolvedEchoes, item];
    appendLog(state, 'echo', `回响 · ${echo.title}：${outcome.text}`);
  }
  state.echoes = remaining;
  if (resolved.length > 1) {
    state.lastEcho = {
      id: resolved.map((item) => item.id).join(','),
      age: state.age,
      title: `${resolved.length} 段未来回响同时抵达`,
      text: resolved.map((item) => `【${item.title}】${item.text}`).join(' '),
    };
  } else if (resolved.length === 1) {
    state.lastEcho = resolved[0];
  }
  return resolved;
}

function pickOutcome(
  seed: string,
  echo: WWPendingEcho,
  outcomes: WWPendingEcho['outcomes'],
): WWPendingEcho['outcomes'][number] {
  const roll = createRng(seed, `echo:${echo.id}`).next();
  let cumulative = 0;
  for (const outcome of outcomes) {
    cumulative += outcome.probability;
    if (roll < cumulative) return outcome;
  }
  return outcomes[outcomes.length - 1];
}

export function stepWWYear(state: WWState): WWState {
  if (state.status !== 'running') throw new Error('这一生已经结束');
  if (state.pending) throw new Error('存在待决策事件，必须先做出选择');
  const next: Mutable<WWState> = {
    ...state,
    age: state.age + 1,
    terms: [...state.terms],
    scheduled: [...state.scheduled],
    echoes: [...state.echoes],
    resolvedEchoes: [...state.resolvedEchoes],
    history: [...state.history],
    log: [...state.log],
    choices: [...state.choices],
    done: [...state.done],
    lastEcho: null,
  };
  const expired = next.terms.filter((term) => term.untilAge < next.age);
  next.terms = next.terms.filter((term) => term.untilAge >= next.age);
  for (const term of expired) {
    appendLog(next, 'term', `限期结束 · ${term.label}（${term.fromAge}—${term.untilAge} 岁，来自「${term.source}」）`);
  }
  const returnRate = next.config.baseReturn + (createRng(next.seed, `market:${next.age}`).next() - 0.5) * next.config.returnJitter;
  const before = next.wealth;
  next.wealth = next.wealth * (1 + returnRate) + wwAnnualIncome(next) - wwAnnualExpenses(next);
  const echoes = resolveEchoes(next);
  if (next.wealth >= next.inputs.goalAmount && next.freeAt === null) {
    next.freeAt = next.age;
    appendLog(next, 'system', '财富自由已达成，继续看看这一生还会走向哪里。');
    if (!echoes.length) {
      next.lastEcho = {
        id: `free:${next.age}`,
        age: next.age,
        title: '财富自由已解锁',
        text: '300 万目标已经达成，但人生不再提前结束。你仍可以做出选择，直到 60 岁。',
      };
    }
  }
  next.history = [...next.history, {
    age: next.age,
    calendarYear: next.inputs.startYear + next.age - next.inputs.startAge,
    wealth: next.wealth,
    warmth: next.warmth,
    growth: next.growth,
    income: wwAnnualIncome(next),
    expenses: wwAnnualExpenses(next),
    returnRate,
    delta: next.wealth - before,
    eventIds: [],
    echoTitles: echoes.map((echo) => echo.title),
  }];
  openNextEvent(next, true);
  finishIfNeeded(next);
  return next;
}

export function chooseWW(state: WWState, choiceId: string, expected?: WWChoiceLogEntry): WWState {
  if (state.status !== 'running' || !state.pending) throw new Error('当前没有待决策事件');
  const pending = state.pending;
  const choice = wwEventChoices(state, pending.event).find((item) => item.id === choiceId);
  if (!choice) throw new Error(`事件 ${pending.event.id} 不存在可用选项 ${choiceId}`);
  const entry: WWChoiceLogEntry = {
    eventIndex: pending.eventIndex,
    age: state.age,
    eventId: pending.event.id,
    choiceId,
  };
  if (expected && (expected.eventIndex !== entry.eventIndex || expected.age !== entry.age
    || expected.eventId !== entry.eventId || expected.choiceId !== entry.choiceId)) {
    throw new Error('选择日志与当前待决策事件不匹配');
  }
  const next: Mutable<WWState> = {
    ...state,
    terms: [...state.terms],
    scheduled: [...state.scheduled],
    echoes: [...state.echoes],
    resolvedEchoes: [...state.resolvedEchoes],
    history: [...state.history],
    log: [...state.log],
    choices: [...state.choices, entry],
    done: [...state.done],
    pending: null,
    lastEcho: null,
  };
  applyEffects(next, choice.effects, pending.event.title, pending.event.id, pending.eventIndex);
  if (pending.event.effect) {
    applyEffects(next, pending.event.effect, pending.event.title, pending.event.id, pending.eventIndex);
  }
  if (!next.done.includes(pending.event.id)) next.done = [...next.done, pending.event.id];
  appendLog(next, 'choice', choice.label);
  updateCurrentHistory(next);
  openNextEvent(next, false);
  finishIfNeeded(next);
  return next;
}

export function wwChoiceLog(state: WWState): WWChoiceLogEntry[] {
  return [...state.choices];
}

export function replayWW(source: WWReplaySource, config: WWConfig = WW_DEFAULT_CONFIG): WWState {
  let state = createInitialWWState(source.inputs, source.seed, config);
  let cursor = 0;
  let guard = 0;
  while (state.status === 'running' && guard++ < 1000) {
    if (state.pending) {
      if (cursor >= source.choices.length) throw new Error('选择日志不足以复现完整人生');
      state = chooseWW(state, source.choices[cursor].choiceId, source.choices[cursor++]);
    } else {
      state = stepWWYear(state);
    }
  }
  if (state.status !== 'ended') throw new Error('选择日志不足以复现完整人生');
  if (cursor !== source.choices.length) throw new Error('选择日志包含人生结束后的额外选择');
  return state;
}

export function rebuildWWTo(
  inputs: WWInputs,
  seed: string,
  choices: readonly WWChoiceLogEntry[],
  nextYearIndex: number,
  config: WWConfig = WW_DEFAULT_CONFIG,
  expectPending = false,
): WWState {
  let state = createInitialWWState(inputs, seed, config);
  let cursor = 0;
  let guard = 0;
  const targetAge = inputs.startAge + nextYearIndex;
  while (state.status === 'running' && state.age <= targetAge && guard++ < 1000) {
    if (state.age === targetAge && !expectPending && !state.pending) break;
    if (state.pending) {
      if (cursor >= choices.length) break;
      const choice = choices[cursor];
      if (choice.age !== state.age) break;
      state = chooseWW(state, choice.choiceId, choice);
      cursor++;
    } else {
      state = stepWWYear(state);
    }
  }
  if (state.age > targetAge) throw new Error('存档游标超出可重建范围');
  return state;
}

export function wwEventCount(state: WWState): number {
  return state.done.length;
}

export function allWWEventIds(): string[] {
  return WW_EVENTS.map((event) => event.id);
}
