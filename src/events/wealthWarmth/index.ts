import type { WWEvent } from '../../simulation/wealthWarmthTypes';
import { WW_SCHEDULE_CORE_EVENTS } from './scheduleCore';
import { WW_SCHEDULE_LATER_EVENTS } from './scheduleLater';
import { WW_RANDOM_EVENTS } from './random';

export const WW_SCHEDULE_EVENTS: readonly WWEvent[] = [...WW_SCHEDULE_CORE_EVENTS, ...WW_SCHEDULE_LATER_EVENTS];
export { WW_RANDOM_EVENTS };
export const WW_EVENTS: readonly WWEvent[] = [...WW_SCHEDULE_EVENTS, ...WW_RANDOM_EVENTS];

const byId = new Map(WW_EVENTS.map((event) => [event.id, event]));

export function wwEventById(id: string): WWEvent | undefined {
  return byId.get(id);
}
