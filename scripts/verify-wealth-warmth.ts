import { chooseWW, createInitialWWState, createWWInputs, replayWW, stepWWYear, wwChoiceLog, wwEventChoices } from '../src/simulation/wealthWarmthEngine';
import { createWWReplayData } from '../src/simulation/wealthWarmthSignature';
import { calculateWWParallel, WW_PARALLEL_PATHS } from '../src/playback/wealthWarmthParallelCalculation';

const inputs = createWWInputs(2026);
const seed = 'ww-demo-2026';
let state = createInitialWWState(inputs, seed);
let guard = 0;
while (state.status === 'running' && guard++ < 1000) {
  state = state.pending
    ? chooseWW(state, wwEventChoices(state, state.pending.event)[0].id)
    : stepWWYear(state);
}
if (state.status !== 'ended' || !state.ending) throw new Error('演示人生未能完成');

const replay = replayWW({ inputs, seed, choices: wwChoiceLog(state) });
if (JSON.stringify(replay) !== JSON.stringify(state)) throw new Error('完整重放不一致');
const replayData = createWWReplayData(state);

const started = performance.now();
const parallel = calculateWWParallel(inputs, seed, WW_PARALLEL_PATHS);
const elapsedMs = performance.now() - started;

console.log(JSON.stringify({
  environment: 'Node.js; browser timings recorded separately',
  rulesVersion: replayData.rulesVersion,
  seed,
  endingAge: state.age,
  endingKey: state.ending.key,
  endingTitle: state.ending.title,
  finalWealth: state.wealth,
  finalWarmth: state.warmth,
  finalGrowth: state.growth,
  freeAt: state.freeAt,
  choices: state.choices.length,
  resolvedEchoes: state.resolvedEchoes.length,
  replayFingerprint: replayData.fingerprint,
  parallel: {
    totalPaths: parallel.totalPaths,
    freeCount: parallel.freeCount,
    medianFreeAge: parallel.medianFreeAge,
    wealthP10: parallel.wealthP10,
    wealthP50: parallel.wealthP50,
    wealthP90: parallel.wealthP90,
    endingCounts: parallel.endingCounts,
    elapsedMs,
  },
}, null, 2));
