import { useEffect } from 'react';
import type { WWState } from '../../simulation/wealthWarmthTypes';
import { wwEventById } from '../../events/wealthWarmth';
import { useWWSimStore } from '../../store/wealthWarmthStore';
import { useWWUiStore } from '../../store/wealthWarmthUiStore';
import { wwMoney } from './format';

export function HistoryDrawer({ sim }: { sim: WWState }) {
  const close = useWWUiStore((state) => state.setHistoryOpen);
  const rewindTo = useWWSimStore((state) => state.rewindTo);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [close]);

  function rewind(eventIndex: number) {
    if (!window.confirm('回到这次抉择之前？当前后续进度会被替换。')) return;
    rewindTo(eventIndex);
    close(false);
  }

  return (
    <div className="ww-drawer-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) close(false);
    }}>
      <aside className="ww-drawer" role="dialog" aria-modal="true" aria-labelledby="ww-history-title">
        <div className="ww-drawer-head">
          <h2 id="ww-history-title">人生记录</h2>
          <button type="button" className="ww-icon-btn" onClick={() => close(false)} aria-label="关闭人生记录">×</button>
        </div>
        <div className="ww-section" style={{ marginTop: 0 }}>
          <h3>人生抉择</h3>
          <div className="ww-list">
            {[...sim.choices].reverse().map((entry) => {
              const event = wwEventById(entry.eventId);
              const choice = event?.choices.find((item) => item.id === entry.choiceId);
              return (
                <div className="ww-list-item" key={`${entry.eventIndex}:${entry.eventId}`}>
                  <b>{entry.age} 岁 · {event?.title ?? entry.eventId}</b>
                  <small>{choice?.label ?? entry.choiceId}</small>
                  <button type="button" className="ww-secondary" style={{ marginTop: 8, minHeight: 36 }} onClick={() => rewind(entry.eventIndex)}>
                    回到这次抉择
                  </button>
                </div>
              );
            })}
            {sim.choices.length === 0 && <p className="ww-hint">还没有做出抉择。</p>}
          </div>
        </div>
        <div className="ww-section">
          <h3>事件与现金流</h3>
          <div className="ww-log">
            {[...sim.log].reverse().map((entry, index) => (
              <div key={`${entry.age}:${entry.kind}:${index}`}><b>{entry.age} 岁</b> · {entry.text}</div>
            ))}
          </div>
        </div>
        <div className="ww-section">
          <h3>当前账面</h3>
          <div className="ww-list-item tnum">
            <b>财富 {wwMoney(sim.wealth)}</b>
            <small>温度 {Math.round(sim.warmth)} · 成长 {Math.round(sim.growth)} · 年收入 {wwMoney(sim.income)} · 年支出 {wwMoney(sim.expenses)}</small>
          </div>
        </div>
      </aside>
    </div>
  );
}
