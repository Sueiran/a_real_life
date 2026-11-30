import type { WWEvent, WWState } from '../../simulation/wealthWarmthTypes';
import { wwMatchesCondition, wwAnnualIncome, wwAnnualExpenses } from '../../simulation/wealthWarmthEngine';
import { WW_SCHEDULE_EVENTS, wwEventById } from '../../events/wealthWarmth';
import { useWWUiStore } from '../../store/wealthWarmthUiStore';
import { StatusPanel } from './StatusPanel';
import { EventCard } from './EventCard';
import { WWSceneArt, WWSceneCaption } from './Scene';
import { wwMoney, wwLifeStage } from './format';

function nextKnownEvent(sim: WWState): { age: number; event: WWEvent } | null {
  const candidates: { age: number; event: WWEvent }[] = [];
  for (const item of sim.scheduled) {
    if (item.dueAge <= sim.age) continue;
    const event = wwEventById(item.eventId);
    if (!event || sim.done.includes(event.id)) continue;
    if (event.when && !wwMatchesCondition(sim, event.when)) continue;
    if (item.condition && !wwMatchesCondition(sim, item.condition)) continue;
    candidates.push({ age: item.dueAge, event });
  }
  for (const event of WW_SCHEDULE_EVENTS) {
    if (!event.age || event.age <= sim.age || sim.done.includes(event.id)) continue;
    if (event.when && !wwMatchesCondition(sim, event.when)) continue;
    candidates.push({ age: event.age, event });
  }
  candidates.sort((a, b) => a.age - b.age);
  return candidates[0] ?? null;
}

function headline(sim: WWState): string {
  if (sim.freeAt !== null) return '自由已达成，人生还在继续。';
  if (sim.growth >= 80) return '你越来越接近想成为的人。';
  if (sim.warmth >= 70) return '重要的人彼此照亮。';
  if (sim.warmth < 40) return '生活需要一些新的连接。';
  return '日子平稳向前。';
}

function currentScene(sim: WWState): { scene?: string; text?: string } {
  if (sim.lastEcho) return { scene: sim.lastEcho.scene, text: sim.lastEcho.text };
  const last = sim.choices.at(-1);
  const event = last ? wwEventById(last.eventId) : undefined;
  const choice = event?.choices.find((item) => item.id === last?.choiceId);
  if (choice?.scene) return { scene: choice.scene, text: choice.after };
  if (sim.employment === 'business') return { scene: 'promoYes' };
  if (sim.partner || sim.children > 0) return { scene: 'promoNo' };
  return { scene: 'single' };
}

function IdleDetails({ sim }: { sim: WWState }) {
  const next = nextKnownEvent(sim);
  const terms = [...sim.terms].sort((a, b) => a.untilAge - b.untilAge);
  return (
    <div className="ww-idle">
      <span className="ww-tag">人生进行中</span>
      <h2>{headline(sim)}</h2>
      <p className="ww-event-desc">
        {next ? `${next.age} 岁 · ${next.event.title} 在等你。` : '后续际遇将由你的人生状态与随机种子共同决定。'}
      </p>
      <div className="ww-flags">
        <span>{wwLifeStage(sim)}</span>
        <span>事业 {sim.career}</span>
        <span>关系投入 {sim.family}</span>
        <span>自我探索 {sim.self}</span>
      </div>
      <div className="ww-budget tnum">
        <div><span>基础工资</span><b>{wwMoney(sim.income)} / 年</b></div>
        <div><span>基础支出</span><b>{wwMoney(sim.expenses)} / 年</b></div>
      </div>
      {sim.lastEcho && (
        <div className="ww-echo" aria-live="polite">
          <span>未来回响 · {sim.lastEcho.age} 岁</span>
          <b>{sim.lastEcho.title}</b>
          <p>{sim.lastEcho.text}</p>
        </div>
      )}
      {terms.length > 0 && (
        <div className="ww-section">
          <h3>限期收支 · 到期自动结束</h3>
          <div className="ww-list">
            {terms.map((term) => (
              <div className="ww-list-item" key={`${term.source}:${term.id}`}>
                <b>
                  {term.label} · {term.incomeMult ? `基础收入 ×${term.incomeMult}` : term.income ? `收入 +${wwMoney(term.income)}/年` : `支出 +${wwMoney(term.expense ?? 0)}/年`}
                </b>
                <small>{term.fromAge}—{term.untilAge} 岁 · 来自「{term.source}」</small>
              </div>
            ))}
          </div>
        </div>
      )}
      {sim.echoes.length > 0 && (
        <div className="ww-section">
          <h3>未来回响 · 与限期收支分开计算</h3>
          <div className="ww-list">
            {[...sim.echoes].sort((a, b) => a.dueAge - b.dueAge).map((echo) => (
              <div className="ww-list-item" key={echo.id}>
                <b>{echo.dueAge} 岁 · {echo.title}</b>
                <small>来自 {echo.sourceAge} 岁的「{echo.sourceEventId}」</small>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="ww-section">
        <h3>年度现金流</h3>
        <div className="ww-budget tnum" style={{ marginTop: 0 }}>
          <div><span>当前年收入</span><b>{wwMoney(wwAnnualIncome(sim))}</b></div>
          <div><span>当前年支出</span><b>{wwMoney(wwAnnualExpenses(sim))}</b></div>
        </div>
      </div>
      {sim.log.length > 0 && (
        <div className="ww-section">
          <h3>最近发生</h3>
          <div className="ww-log">
            {sim.log.slice(-7).reverse().map((entry, index) => (
              <div key={`${entry.age}:${entry.kind}:${index}`}><b>{entry.age} 岁</b> · {entry.text}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SimulationView({ sim }: { sim: WWState }) {
  const layout = useWWUiStore((state) => state.layout);
  const sharedData = useWWUiStore((state) => state.sharedData);
  const scene = currentScene(sim);
  return (
    <section>
      {sharedData && (
        <div className="ww-echo ww-share-banner" role="status">
          <span>分享人生</span>
          <b>正在按原种子与原选择重播</b>
          <p>这一生会从 18 岁重新开始，并自动复现每一次抉择。</p>
        </div>
      )}
      <div className="ww-grid">
        <StatusPanel sim={sim} />
        <div className="ww-card ww-panel">
          <div className="ww-stage">
            <WWSceneArt scene={scene.scene} />
            <WWSceneCaption scene={scene.scene} text={scene.text} />
          </div>
          {sim.pending && layout === 'side' ? <EventCard sim={sim} /> : <IdleDetails sim={sim} />}
        </div>
      </div>
    </section>
  );
}
