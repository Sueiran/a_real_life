import type { WWSpeed } from '../store/wealthWarmthStore';
import type { WWChoiceLogEntry, WWEndingKey, WWInputs } from '../simulation/wealthWarmthTypes';
import { validateWWInputs, validateWWReplaySource } from './wealthWarmthShare';
import { WW_ENDING_ORDER } from '../simulation/wealthWarmthEndings';

const RUN_KEY = 'wealth-warmth:run';
const INPUTS_KEY = 'wealth-warmth:last-inputs';
const COLLECTION_KEY = 'wealth-warmth-endings-v3';

export interface WWSavedRun {
  v: 1;
  inputs: WWInputs;
  seed: string;
  choices: WWChoiceLogEntry[];
  nextYearIndex: number;
  playback: 'playing' | 'paused' | 'eventPending' | 'finished';
  speed: WWSpeed;
}

export function saveWWRun(run: WWSavedRun): void {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    // 存储不可用时仍可完成当前人生。
  }
}

export function loadWWRun(): WWSavedRun | null {
  let raw: unknown;
  try {
    const text = localStorage.getItem(RUN_KEY);
    if (!text) return null;
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) return null;
  const value = raw as Record<string, unknown>;
  if (value.v !== 1) return null;
  const source = validateWWReplaySource(value);
  if (typeof source === 'string') return null;
  const maxYears = source.inputs.endAge - source.inputs.startAge;
  if (!Number.isInteger(value.nextYearIndex) || (value.nextYearIndex as number) < 0 || (value.nextYearIndex as number) > maxYears)
    return null;
  if (!['playing', 'paused', 'eventPending', 'finished'].includes(value.playback as string)) return null;
  if (![1, 2, 4].includes(value.speed as number)) return null;
  const cursorAge = source.inputs.startAge + (value.nextYearIndex as number);
  if (source.choices.some((choice) => choice.age > cursorAge)) return null;
  return {
    v: 1,
    inputs: source.inputs,
    seed: source.seed,
    choices: source.choices,
    nextYearIndex: value.nextYearIndex as number,
    playback: value.playback as WWSavedRun['playback'],
    speed: value.speed as WWSpeed,
  };
}

export function clearWWRun(): void {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    // ignore
  }
}

export function saveWWInputs(inputs: WWInputs): void {
  try {
    localStorage.setItem(INPUTS_KEY, JSON.stringify(inputs));
  } catch {
    // ignore
  }
}

export function loadWWInputs(): WWInputs | null {
  try {
    const text = localStorage.getItem(INPUTS_KEY);
    if (!text) return null;
    const result = validateWWInputs(JSON.parse(text));
    return typeof result === 'string' ? null : result;
  } catch {
    return null;
  }
}

export function loadWWCollection(): WWEndingKey[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(COLLECTION_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((key): key is WWEndingKey => typeof key === 'string'
      && WW_ENDING_ORDER.includes(key as WWEndingKey));
  } catch {
    return [];
  }
}

export function saveWWCollection(collection: readonly WWEndingKey[]): void {
  try {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify([...new Set(collection)]));
  } catch {
    // ignore
  }
}
