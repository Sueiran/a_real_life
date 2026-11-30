import { useEffect, useRef } from 'react';
import type { WWState } from '../../simulation/wealthWarmthTypes';
import { wwEventChoices } from '../../simulation/wealthWarmthEngine';
import { useWWSimStore } from '../../store/wealthWarmthStore';
import { useWWUiStore } from '../../store/wealthWarmthUiStore';
import { wwMoney } from './format';

export function EventCard({ sim, modal = false }: { sim: WWState; modal?: boolean }) {
  const choose = useWWSimStore((state) => state.choose);
  const replaying = useWWSimStore((state) => state.replayChoices !== null);
  const setEventMinimized = useWWUiStore((state) => state.setEventMinimized);
  const cardRef = useRef<HTMLDivElement>(null);
  const pending = sim.pending;

  useEffect(() => {
    if (!modal) return;
    const first = cardRef.current?.querySelector<HTMLButtonElement>('.ww-choice:not(:disabled)');
    first?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setEventMinimized(true);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, pending?.eventIndex, setEventMinimized]);

  if (!pending) return null;
  const choices = wwEventChoices(sim, pending.event);
  const currentEcho = sim.lastEcho?.age === sim.age ? sim.lastEcho : null;

  return (
    <div
      ref={cardRef}
      className="ww-card ww-event"
      role={modal ? 'dialog' : 'region'}
      aria-modal={modal || undefined}
      aria-labelledby={`ww-event-${pending.eventIndex}`}
    >
      <div className="ww-event-head">
        <span className="ww-tag">{pending.event.tag} · {sim.age} 岁</span>
        {modal && (
          <button type="button" className="ww-tool" onClick={() => setEventMinimized(true)}>
            — 最小化
          </button>
        )}
      </div>
      <div className="ww-wealthstrip tnum">
        <span>当前财富 <b>{wwMoney(sim.wealth)}</b></span>
        <span>温度 {Math.round(sim.warmth)} · 成长 {Math.round(sim.growth)}</span>
      </div>
      {currentEcho && (
        <div className="ww-echo" aria-live="polite">
          <span>未来回响 · {currentEcho.age} 岁</span>
          <b>{currentEcho.title}</b>
          <p>{currentEcho.text}</p>
        </div>
      )}
      <h2 id={`ww-event-${pending.eventIndex}`}>{pending.event.title}</h2>
      <p className="ww-event-desc">{pending.event.description}</p>
      <div className="ww-choices">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className="ww-choice"
            disabled={replaying}
            onClick={() => choose(choice.id)}
          >
            <b>{choice.label}</b>
            <small>{choice.description}</small>
            <span className="ww-choice-preview">
              {choice.hints.money && <span className={choice.negative ? 'neg' : ''}>{choice.hints.money}</span>}
              {choice.hints.warmth && <span className={choice.hints.warmth.includes('−') ? 'neg' : ''}>{choice.hints.warmth}</span>}
              {choice.hints.growth && <span>{choice.hints.growth}</span>}
              {choice.hints.future && <span className="future">{choice.hints.future}</span>}
            </span>
          </button>
        ))}
      </div>
      <p className="ww-event-hint">
        {replaying
          ? '同种子重播中，将按原选择自动推进。'
          : modal
            ? '可最小化查看财富曲线。一次性、长期与限期影响均已分别标出。'
            : '选择会改变后续分支；限期收支到期自动结束。'}
      </p>
    </div>
  );
}
