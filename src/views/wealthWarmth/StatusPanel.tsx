import type { WWState } from '../../simulation/wealthWarmthTypes';
import { wwAnnualExpenses, wwAnnualIncome } from '../../simulation/wealthWarmthEngine';
import { WWChart } from './WWChart';
import { wwMoney, wwPercent, wwSeed } from './format';

function meterWidth(value: number): string {
  return `${Math.max(0, Math.min(100, value))}%`;
}

export function StatusPanel({ sim }: { sim: WWState }) {
  const last = sim.history.at(-1);
  const delta = last?.delta ?? 0;
  const income = wwAnnualIncome(sim);
  const expenses = wwAnnualExpenses(sim);
  const goalProgress = Math.max(0, Math.min(100, sim.wealth / sim.inputs.goalAmount * 100));

  return (
    <aside className="ww-card ww-status" aria-label="人生状态">
      <div>
        <div className="ww-eyebrow tnum">{sim.inputs.startYear + sim.age - sim.inputs.startAge} · {sim.age} 岁</div>
        <div className="ww-runmeta">
          <span title={sim.seed}>人生种子 {wwSeed(sim.seed)}</span>
          <span>{sim.done.length} 次抉择 · {sim.echoes.length} 个待回响</span>
        </div>
        <div className="ww-hero tnum" aria-live="polite">{wwMoney(sim.wealth)}</div>
        <div className={`ww-delta tnum ${delta < 0 ? 'warm-text' : ''}`}>
          本年 {delta >= 0 ? '+' : '−'}{wwMoney(Math.abs(delta))}
          {sim.freeAt !== null && <span className="gold"> · {sim.freeAt} 岁达成自由</span>}
        </div>
      </div>

      <div className="ww-budget tnum">
        <div><span>年收入</span><b>{wwMoney(income)}</b></div>
        <div><span>年支出</span><b>{wwMoney(expenses)}</b></div>
      </div>

      <div className="ww-meters">
        <div className="ww-meter">
          <label><span>财富自由进度</span><b className="tnum">{wwPercent(goalProgress)}</b></label>
          <div className="ww-bar gold"><i style={{ width: meterWidth(goalProgress) }} /></div>
        </div>
        <div className="ww-meter">
          <label><span>关系温度</span><b className="tnum">{Math.round(sim.warmth)}</b></label>
          <div className="ww-bar warm"><i style={{ width: meterWidth(sim.warmth) }} /></div>
        </div>
        <div className="ww-meter">
          <label><span>自我成长</span><b className="tnum">{Math.round(sim.growth)}</b></label>
          <div className="ww-bar growth"><i style={{ width: meterWidth(sim.growth) }} /></div>
        </div>
      </div>

      <WWChart sim={sim} />
    </aside>
  );
}
