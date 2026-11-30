import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWWReplayData } from '../simulation/wealthWarmthSignature';
import { wwChoiceLog } from '../simulation/wealthWarmthEngine';
import { decodeCompleteWWShareHash, decodeWWShareHash, encodeWWShareHash, validateWWInputs, validateWWReplaySource } from '../lib/wealthWarmthShare';
import { clearWWRun, loadWWCollection, loadWWInputs, loadWWRun, saveWWCollection, saveWWInputs, saveWWRun, type WWSavedRun } from '../lib/wealthWarmthStorage';
import { completeWW } from './wwFixtures';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => mem.get(key) ?? null,
  setItem: (key: string, value: string) => void mem.set(key, String(value)),
  removeItem: (key: string) => void mem.delete(key),
});
afterEach(() => mem.clear());

const full = completeWW('share-seed');
const replayData = createWWReplayData(full);

describe('Wealth × Warmth 分享', () => {
  it('完整人生编码后可解码，并通过实际重放校验', () => {
    const hash = encodeWWShareHash(replayData);
    expect(hash.startsWith('#ww=')).toBe(true);
    expect(decodeWWShareHash(hash)).toEqual({ ok: true, data: replayData });
    expect(decodeCompleteWWShareHash(hash)).toEqual({ ok: true, data: replayData });
  });

  it('伪造结局或指纹无法通过完整重放校验', () => {
    const tamperedWealth = { ...replayData, outcome: { ...replayData.outcome, wealth: replayData.outcome.wealth + 1 } };
    const tamperedFingerprint = { ...replayData, fingerprint: '0'.repeat(32) };
    expect(decodeCompleteWWShareHash(encodeWWShareHash(tamperedWealth)).ok).toBe(false);
    expect(decodeCompleteWWShareHash(encodeWWShareHash(tamperedFingerprint)).ok).toBe(false);
  });

  it('改选后即使保留原指纹也会在重放阶段失败', () => {
    const choices = replayData.choices.map((choice, index) => index === 0 && choice.choiceId === 'college' ? { ...choice, choiceId: 'direct' } : choice);
    const tampered = { ...replayData, choices };
    expect(decodeCompleteWWShareHash(encodeWWShareHash(tampered)).ok).toBe(false);
  });

  it('拒绝错误前缀、非法初始参数与乱序选择日志', () => {
    expect(decodeWWShareHash('#old=value').ok).toBe(false);
    expect(validateWWInputs({ ...full.inputs, initialWealth: 1 })).toBeTypeOf('string');
    const source = { inputs: full.inputs, seed: full.seed, choices: wwChoiceLog(full) };
    const swapped = { ...source, choices: [...source.choices].reverse() };
    expect(validateWWReplaySource(swapped)).toBeTypeOf('string');
  });
});

describe('Wealth × Warmth 本地存档与图鉴', () => {
  it('完整结局存档可以往返读取', () => {
    const saved: WWSavedRun = {
      v: 1,
      inputs: full.inputs,
      seed: full.seed,
      choices: wwChoiceLog(full),
      nextYearIndex: full.inputs.endAge - full.inputs.startAge,
      playback: 'finished',
      speed: 4,
    };
    saveWWRun(saved);
    expect(loadWWRun()).toEqual(saved);
    clearWWRun();
    expect(loadWWRun()).toBeNull();
  });

  it('损坏 JSON、非法速度和越界游标返回 null', () => {
    mem.set('wealth-warmth:run', '{broken');
    expect(loadWWRun()).toBeNull();
    saveWWRun({ v: 1, inputs: full.inputs, seed: full.seed, choices: [], nextYearIndex: 0, playback: 'playing', speed: 3 as WWSavedRun['speed'] });
    expect(loadWWRun()).toBeNull();
    saveWWRun({ v: 1, inputs: full.inputs, seed: full.seed, choices: [], nextYearIndex: 99, playback: 'playing', speed: 1 });
    expect(loadWWRun()).toBeNull();
  });

  it('初始参数与结局图鉴使用原有本地键并去重', () => {
    saveWWInputs(full.inputs);
    expect(loadWWInputs()).toEqual(full.inputs);
    saveWWCollection(['both', 'both', 'plain']);
    expect(loadWWCollection()).toEqual(['both', 'plain']);
    mem.set('wealth-warmth-endings-v3', JSON.stringify(['both', 'unknown']));
    expect(loadWWCollection()).toEqual(['both']);
  });
});
