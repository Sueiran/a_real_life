import { chooseWW, createInitialWWState, createWWInputs, stepWWYear, wwEventChoices } from '../simulation/wealthWarmthEngine';
import type { WWChoice, WWEvent, WWInputs, WWState } from '../simulation/wealthWarmthTypes';

export type WWChoicePolicy = (state: WWState, event: WWEvent, choices: readonly WWChoice[]) => string;

export const firstWWChoice: WWChoicePolicy = (_state, _event, choices) => choices[0].id;
export const lastWWChoice: WWChoicePolicy = (_state, _event, choices) => choices[choices.length - 1].id;

export function completeWW(seed: string, policy: WWChoicePolicy = firstWWChoice, inputs: WWInputs = createWWInputs()): WWState {
  let state = createInitialWWState(inputs, seed);
  let guard = 0;
  while (state.status === 'running' && guard++ < 1000) {
    if (state.pending) {
      const choices = wwEventChoices(state, state.pending.event);
      if (choices.length === 0) throw new Error(`事件 ${state.pending.event.id} 没有可用选项`);
      state = chooseWW(state, policy(state, state.pending.event, choices));
    } else {
      state = stepWWYear(state);
    }
  }
  if (state.status !== 'ended') throw new Error('人生未在守卫步数内结束');
  return state;
}
