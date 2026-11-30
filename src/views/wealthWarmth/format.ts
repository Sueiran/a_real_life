import type { WWCity, WWEducation, WWEmployment, WWHousing } from '../../simulation/wealthWarmthTypes';

const whole = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 });

export function wwMoney(value: number): string {
  const rounded = Math.round(value);
  return `${rounded < 0 ? '−' : ''}¥${whole.format(Math.abs(rounded))}`;
}

export function wwCompactMoney(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1e12) return `${sign}¥${Number((abs / 1e12).toFixed(2))}万亿`;
  if (abs >= 1e8) return `${sign}¥${Number((abs / 1e8).toFixed(2))}亿`;
  if (abs >= 1e4) return `${sign}¥${Number((abs / 1e4).toFixed(2))}万`;
  return wwMoney(value);
}

export function wwAxisMoney(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${Number((value / 1e12).toPrecision(3))}万亿`;
  if (abs >= 1e8) return `${Number((value / 1e8).toPrecision(3))}亿`;
  if (abs >= 1e4) return `${Number((value / 1e4).toPrecision(3))}万`;
  return Number(value.toFixed(1)).toString();
}

export function wwPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function wwSeed(seed: string): string {
  return seed.length > 14 ? `${seed.slice(0, 6)}…${seed.slice(-4)}` : seed;
}

export const WW_EDUCATION_LABELS: Readonly<Record<WWEducation, string>> = {
  undecided: '尚未定向', college: '本科', vocational: '职业技能', direct: '直接就业',
};

export const WW_EMPLOYMENT_LABELS: Readonly<Record<WWEmployment, string>> = {
  none: '暂无固定工作', entry: '初级岗位', fulltime: '全职工作', flexible: '灵活就业', business: '自主经营',
};

export const WW_HOUSING_LABELS: Readonly<Record<WWHousing, string>> = {
  undecided: '居住待定', solo: '独居', shared: '合租', family: '与家人同住',
};

export const WW_CITY_LABELS: Readonly<Record<WWCity, string>> = {
  home: '家乡', metro: '一线城市', local: '周边城市', remote: '远程生活',
};

export function wwLifeStage(state: { studying: boolean; employment: WWEmployment }): string {
  if (state.studying) return '求学阶段';
  if (state.employment === 'none') return '转型阶段';
  if (state.employment === 'business') return '长期经营';
  if (state.employment === 'flexible') return '灵活工作';
  return '职业阶段';
}
