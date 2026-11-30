import type { WWEnding, WWEndingKey, WWState } from './wealthWarmthTypes';

export const WW_ENDINGS: Readonly<Record<WWEndingKey, Omit<WWEnding, 'key'>>> = {
  both: {
    title: '两全其美',
    description: '卡里有数字，生活里有牵挂，你也没有弄丢自己。自由、关系与成长，终于不再是单选题。',
    scene: 'endBoth',
  },
  freeGrowth: {
    title: '自由生长',
    badge: '隐藏结局',
    description: '财富给了你拒绝的底气，持续成长给了你出发的方向。你没有停在退休数字上，而是把时间交给了真正想做的事。',
    scene: 'endFire',
  },
  free: {
    title: '黄金自由',
    description: '目标达成。你换来了选择工作与生活的底气，余下的岁月不必再被同一个数字催促。',
    scene: 'endFire',
  },
  island: {
    title: '金色孤岛',
    description: '你拥有了许多选择的自由，却很少向谁分享日常。孤岛不是惩罚，只是提醒你：仍可以为重要的联系留一扇门。',
    scene: 'endFire',
  },
  small: {
    title: '人间小满',
    badge: '隐藏结局',
    description: '没有抵达三百万，但有积蓄，也有可以分享日常的人。无论他们来自家庭、友谊还是社区，日子都已有了自己的分量。',
    scene: 'endWarm',
  },
  lights: {
    title: '灯火可亲',
    description: '账户没有抵达那个宏大的数字，但总有人与你互相惦记。你拥有的幸福，不需要用婚姻、孩子或资产来证明。',
    scene: 'endWarm',
  },
  self: {
    title: '自成山海',
    badge: '隐藏结局',
    description: '你持续学习、创作、远行，也学会了照顾自己。人生的答案不必从伴侣或孩子那里借来，你已经成为自己的支点。',
    scene: 'endPlain',
  },
  cold: {
    title: '高处清寒',
    description: '你积累了一笔可观的资产，却很少为关系留下空档。事业给过答案，接下来仍可以重新学习如何与人靠近。',
    scene: 'endFire',
  },
  together: {
    title: '同舟共济',
    description: '账本仍是赤字，但你并没有独自扛着。重要的人一起把问题逐项写下，也把每一顿热饭认真吃完。',
    scene: 'endWarm',
  },
  debt: {
    title: '风雨账本',
    description: '一些选择在最后变成了沉甸甸的账单。人生没有破产清算，六十岁以后，你仍可以重新安排收支，慢慢把日子修补起来。',
    scene: 'endPlain',
  },
  plain: {
    title: '细水长流',
    description: '没有戏剧性的抵达，也没有标准答案。普通的一生并非失败，那些认真工作、照顾自己和维系联系的日子，本身就有意义。',
    scene: 'endPlain',
  },
};

export const WW_ENDING_ORDER: readonly WWEndingKey[] = [
  'both', 'freeGrowth', 'free', 'island', 'small', 'lights',
  'self', 'cold', 'together', 'debt', 'plain',
];

export function resolveWWEnding(state: Pick<WWState, 'wealth' | 'warmth' | 'growth' | 'inputs' | 'config'>): WWEnding {
  const free = state.wealth >= state.inputs.goalAmount;
  const warm = state.warmth >= 60;
  const growing = state.growth >= 65;
  let key: WWEndingKey;
  if (state.wealth < 0 && warm) key = 'together';
  else if (state.wealth < 0) key = 'debt';
  else if (free && warm && state.growth >= 55) key = 'both';
  else if (free && growing) key = 'freeGrowth';
  else if (free && state.warmth < 40) key = 'island';
  else if (free) key = 'free';
  else if (state.wealth >= state.config.smallWealthThreshold && warm) key = 'small';
  else if (warm) key = 'lights';
  else if (growing) key = 'self';
  else if (state.wealth >= state.config.smallWealthThreshold && state.warmth < 40) key = 'cold';
  else key = 'plain';
  return { key, ...WW_ENDINGS[key] };
}
