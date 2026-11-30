export type WWEducation = 'undecided' | 'college' | 'vocational' | 'direct';
export type WWEmployment = 'none' | 'entry' | 'fulltime' | 'flexible' | 'business';
export type WWHousing = 'undecided' | 'solo' | 'shared' | 'family';
export type WWCity = 'home' | 'metro' | 'local' | 'remote';

export interface WWInputs {
  startAge: 18;
  startYear: number;
  endAge: 60;
  initialWealth: number;
  initialWarmth: number;
  initialGrowth: number;
  goalAmount: number;
}

export interface WWConfig {
  baseReturn: number;
  returnJitter: number;
  randomEventChance: number;
  randomEventMinGap: number;
  initialExpenses: number;
  smallWealthThreshold: number;
}

export type WWCondition =
  | { type: 'all'; conditions: WWCondition[] }
  | { type: 'education'; value: WWEducation }
  | { type: 'studying'; value: boolean }
  | { type: 'employment'; values: WWEmployment[] }
  | { type: 'housing'; value: WWHousing }
  | { type: 'city'; value: WWCity }
  | { type: 'partner'; value: boolean }
  | { type: 'children'; min: number }
  | { type: 'relationshipDecided'; value: boolean }
  | { type: 'hasTerm'; id: string }
  | { type: 'noTerm'; id: string }
  | { type: 'wealthMin'; amount: number };

export interface WWTermSpec {
  id: string;
  label: string;
  years?: number;
  untilStudyEnd?: boolean;
  incomeMult?: number;
  income?: number;
  expense?: number;
}

export interface WWTerm extends WWTermSpec {
  years: number;
  fromAge: number;
  untilAge: number;
  source: string;
}

export interface WWScheduleSpec {
  eventId: string;
  afterYears: number;
  condition?: WWCondition;
}

export interface WWScheduledEvent extends WWScheduleSpec {
  dueAge: number;
  source: string;
}

export interface WWEchoOutcome {
  probability: number;
  text: string;
  scene?: string;
  effects: WWEffect[];
}

export interface WWEchoSpec {
  years: number;
  title: string;
  hint: string;
  outcomes: WWEchoOutcome[];
}

export interface WWPendingEcho extends WWEchoSpec {
  id: string;
  eventIndex: number;
  sourceEventId: string;
  sourceAge: number;
  dueAge: number;
}

export interface WWResolvedEcho {
  id: string;
  age: number;
  title: string;
  text: string;
  scene?: string;
}

export type WWEffect =
  | { type: 'cash'; amount: number }
  | { type: 'wealthMult'; factor: number }
  | { type: 'incomeSet'; amount: number }
  | { type: 'incomeAdd'; amount: number }
  | { type: 'incomeMult'; factor: number }
  | { type: 'expenseSet'; amount: number }
  | { type: 'expenseAdd'; amount: number }
  | { type: 'expenseMult'; factor: number }
  | { type: 'warmth'; amount: number }
  | { type: 'growth'; amount: number }
  | { type: 'flag'; flag: 'career' | 'family' | 'self' }
  | { type: 'set'; values: Partial<WWLifeFields> }
  | { type: 'stopTerm'; id: string }
  | { type: 'stopTerms'; ids: string[] }
  | { type: 'term'; term: WWTermSpec }
  | { type: 'schedule'; schedules: WWScheduleSpec[] }
  | { type: 'echo'; echo: WWEchoSpec };

export interface WWChoiceHints {
  money?: string;
  warmth?: string;
  growth?: string;
  future?: string;
}

export interface WWChoice {
  id: string;
  label: string;
  description: string;
  hints: WWChoiceHints;
  negative?: boolean;
  when?: WWCondition;
  effects: WWEffect[];
  scene?: string;
  after?: string;
}

export interface WWEvent {
  id: string;
  tag: string;
  title: string;
  description: string;
  age?: number;
  minAge?: number;
  maxAge?: number;
  when?: WWCondition;
  effect?: WWEffect[];
  choices: WWChoice[];
}

export interface WWLifeFields {
  education: WWEducation;
  studying: boolean;
  studyUntil: number | null;
  employment: WWEmployment;
  housing: WWHousing;
  city: WWCity;
  partner: boolean;
  married: boolean;
  children: number;
  relationshipDecided: boolean;
  commitmentDone: boolean;
  familyPlanDone: boolean;
  childfree: boolean;
}

export interface WWHistoryPoint {
  age: number;
  calendarYear: number;
  wealth: number;
  warmth: number;
  growth: number;
  income: number;
  expenses: number;
  returnRate: number;
  delta: number;
  eventIds: string[];
  echoTitles: string[];
}

export interface WWLogEntry {
  age: number;
  kind: 'choice' | 'echo' | 'term' | 'system';
  text: string;
}

export type WWEndingKey =
  | 'both'
  | 'freeGrowth'
  | 'free'
  | 'island'
  | 'small'
  | 'lights'
  | 'self'
  | 'cold'
  | 'together'
  | 'debt'
  | 'plain';

export interface WWEnding {
  key: WWEndingKey;
  title: string;
  badge?: string;
  description: string;
  scene: string;
}

export interface WWState {
  readonly inputs: WWInputs;
  readonly config: WWConfig;
  readonly seed: string;
  readonly age: number;
  readonly wealth: number;
  readonly warmth: number;
  readonly growth: number;
  readonly income: number;
  readonly expenses: number;
  readonly education: WWEducation;
  readonly studying: boolean;
  readonly studyUntil: number | null;
  readonly employment: WWEmployment;
  readonly housing: WWHousing;
  readonly city: WWCity;
  readonly partner: boolean;
  readonly married: boolean;
  readonly children: number;
  readonly relationshipDecided: boolean;
  readonly commitmentDone: boolean;
  readonly familyPlanDone: boolean;
  readonly childfree: boolean;
  readonly career: number;
  readonly family: number;
  readonly self: number;
  readonly done: readonly string[];
  readonly terms: readonly WWTerm[];
  readonly scheduled: readonly WWScheduledEvent[];
  readonly echoes: readonly WWPendingEcho[];
  readonly resolvedEchoes: readonly WWResolvedEcho[];
  readonly history: readonly WWHistoryPoint[];
  readonly log: readonly WWLogEntry[];
  readonly choices: readonly WWChoiceLogEntry[];
  readonly pending: { readonly event: WWEvent; readonly eventIndex: number } | null;
  readonly eventIndex: number;
  readonly lastEventAge: number;
  readonly freeAt: number | null;
  readonly lastEcho: WWResolvedEcho | null;
  readonly status: 'running' | 'ended';
  readonly ending: WWEnding | null;
}

export interface WWChoiceLogEntry {
  eventIndex: number;
  age: number;
  eventId: string;
  choiceId: string;
}

export interface WWReplaySource {
  inputs: WWInputs;
  seed: string;
  choices: WWChoiceLogEntry[];
}

export interface WWReplayData extends WWReplaySource {
  v: 1;
  rulesVersion: 'wealth-warmth-1';
  outcome: {
    age: number;
    calendarYear: number;
    wealth: number;
    warmth: number;
    growth: number;
    endingKey: WWEndingKey;
  };
  fingerprint: string;
}

export interface WWParallelPath {
  seed: string;
  endingKey: WWEndingKey;
  wealth: number;
  warmth: number;
  growth: number;
  freeAt: number | null;
  history: readonly WWHistoryPoint[];
}

export interface WWParallelResult {
  totalPaths: number;
  paths: readonly WWParallelPath[];
  endingCounts: Readonly<Record<WWEndingKey, number>>;
  wealthP10: number;
  wealthP50: number;
  wealthP90: number;
  freeCount: number;
  medianFreeAge: number | null;
}
