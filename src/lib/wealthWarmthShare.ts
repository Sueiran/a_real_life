import { wwEventById } from '../events/wealthWarmth';
import {
  WW_END_AGE,
  WW_GOAL,
  WW_INITIAL_GROWTH,
  WW_INITIAL_WARMTH,
  WW_INITIAL_WEALTH,
  WW_START_AGE,
} from '../simulation/config';
import { replayWW } from '../simulation/wealthWarmthEngine';
import { WW_ENDING_ORDER } from '../simulation/wealthWarmthEndings';
import { createWWReplayData, WW_RULES_VERSION } from '../simulation/wealthWarmthSignature';
import type { WWChoiceLogEntry, WWEndingKey, WWInputs, WWReplayData, WWReplaySource } from '../simulation/wealthWarmthTypes';

const HASH_PREFIX = '#ww=';
const MAX_HASH_LENGTH = 32768;
const MAX_CHOICES = 200;
const MAX_SEED_LENGTH = 128;

export type WWDecodeResult = { ok: true; data: WWReplayData } | { ok: false; message: string };

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateWWInputs(raw: unknown): WWInputs | string {
  if (typeof raw !== 'object' || raw === null) return '初始信息格式不正确';
  const value = raw as Record<string, unknown>;
  if (value.startAge !== WW_START_AGE || value.endAge !== WW_END_AGE) return '人生年龄范围不兼容';
  if (!isFiniteNumber(value.startYear) || !Number.isInteger(value.startYear) || value.startYear < 1900 || value.startYear > 2200)
    return '起始年份不合法';
  if (value.initialWealth !== WW_INITIAL_WEALTH || value.initialWarmth !== WW_INITIAL_WARMTH
    || value.initialGrowth !== WW_INITIAL_GROWTH || value.goalAmount !== WW_GOAL) return '初始参数与当前规则不兼容';
  return {
    startAge: WW_START_AGE,
    startYear: value.startYear,
    endAge: WW_END_AGE,
    initialWealth: WW_INITIAL_WEALTH,
    initialWarmth: WW_INITIAL_WARMTH,
    initialGrowth: WW_INITIAL_GROWTH,
    goalAmount: WW_GOAL,
  };
}

function validateWWChoices(raw: unknown): WWChoiceLogEntry[] | string {
  if (!Array.isArray(raw)) return '选择日志格式不正确';
  if (raw.length > MAX_CHOICES) return '选择日志过长';
  const choices: WWChoiceLogEntry[] = [];
  for (let index = 0; index < raw.length; index++) {
    const item = raw[index];
    if (typeof item !== 'object' || item === null) return '选择日志条目不合法';
    const { eventIndex, age, eventId, choiceId } = item as Record<string, unknown>;
    if (eventIndex !== index) return '选择日志顺序不合法';
    if (!isFiniteNumber(age) || !Number.isInteger(age) || age < WW_START_AGE || age > WW_END_AGE)
      return '选择年龄超出范围';
    if (typeof eventId !== 'string' || typeof choiceId !== 'string') return '选择日志缺少事件或选项';
    const event = wwEventById(eventId);
    if (!event) return '包含未知事件';
    if (!event.choices.some((choice) => choice.id === choiceId)) return '包含未知选项';
    choices.push({ eventIndex: index, age, eventId, choiceId });
  }
  return choices;
}

export function validateWWReplaySource(raw: unknown): WWReplaySource | string {
  if (typeof raw !== 'object' || raw === null) return '数据格式不正确';
  const value = raw as Record<string, unknown>;
  if (typeof value.seed !== 'string' || value.seed.length === 0 || value.seed.length > MAX_SEED_LENGTH)
    return '种子不合法';
  const inputs = validateWWInputs(value.inputs);
  if (typeof inputs === 'string') return inputs;
  const choices = validateWWChoices(value.choices);
  if (typeof choices === 'string') return choices;
  return { inputs, seed: value.seed, choices };
}

export function validateWWReplayData(raw: unknown): WWReplayData | string {
  if (typeof raw !== 'object' || raw === null) return '数据格式不正确';
  const value = raw as Record<string, unknown>;
  if (value.v !== 1 || value.rulesVersion !== WW_RULES_VERSION) return '分享格式或规则版本不兼容';
  const source = validateWWReplaySource(value);
  if (typeof source === 'string') return source;
  if (typeof value.outcome !== 'object' || value.outcome === null) return '分享缺少完整结局校验';
  const outcome = value.outcome as Record<string, unknown>;
  if (!isFiniteNumber(outcome.wealth)) return '分享结局资产不合法';
  if (!isFiniteNumber(outcome.warmth) || outcome.warmth < 0 || outcome.warmth > 100
    || !isFiniteNumber(outcome.growth) || outcome.growth < 0 || outcome.growth > 100) return '分享结局状态不合法';
  if (typeof outcome.endingKey !== 'string' || !WW_ENDING_ORDER.includes(outcome.endingKey as WWEndingKey))
    return '分享结局类型不合法';
  if (outcome.age !== WW_END_AGE || outcome.calendarYear !== source.inputs.startYear + WW_END_AGE - WW_START_AGE)
    return '分享结局年份或年龄不合法';
  if (typeof value.fingerprint !== 'string' || !/^[0-9a-f]{32}$/.test(value.fingerprint))
    return '分享轨迹校验数据不合法';
  return {
    v: 1,
    rulesVersion: WW_RULES_VERSION,
    ...source,
    outcome: {
      age: WW_END_AGE,
      calendarYear: outcome.calendarYear,
      wealth: outcome.wealth,
      warmth: outcome.warmth,
      growth: outcome.growth,
      endingKey: outcome.endingKey as WWEndingKey,
    },
    fingerprint: value.fingerprint,
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeWWShareHash(data: WWReplayData): string {
  return HASH_PREFIX + toBase64Url(new TextEncoder().encode(JSON.stringify(data)));
}

export function decodeWWShareHash(hash: string): WWDecodeResult {
  if (!hash.startsWith(HASH_PREFIX)) return { ok: false, message: '链接不含 Wealth × Warmth 人生数据' };
  const payload = hash.slice(HASH_PREFIX.length);
  if (!payload || payload.length > MAX_HASH_LENGTH) return { ok: false, message: '链接数据长度不合法' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
  } catch {
    return { ok: false, message: '链接数据已损坏，无法读取' };
  }
  const result = validateWWReplayData(parsed);
  return typeof result === 'string' ? { ok: false, message: result } : { ok: true, data: result };
}

export function validateCompleteWWReplayData(raw: unknown): WWDecodeResult {
  const result = validateWWReplayData(raw);
  if (typeof result === 'string') return { ok: false, message: result };
  try {
    const state = replayWW(result);
    const actual = createWWReplayData(state);
    if (JSON.stringify(actual.outcome) !== JSON.stringify(result.outcome)
      || actual.fingerprint !== result.fingerprint) {
      return { ok: false, message: '当前浏览器无法复现原始人生的结果，请重新获取链接' };
    }
    return { ok: true, data: result };
  } catch {
    return { ok: false, message: '这段人生无法完整复现，请重新获取链接' };
  }
}

export function decodeCompleteWWShareHash(hash: string): WWDecodeResult {
  const result = decodeWWShareHash(hash);
  return result.ok ? validateCompleteWWReplayData(result.data) : result;
}

export function buildWWShareUrl(data: WWReplayData): string {
  return `${location.origin}${location.pathname}${encodeWWShareHash(data)}`;
}
