import type { CSSProperties } from 'react';
import { useWWSimStore } from '../../store/wealthWarmthStore';
import type { WWSpeed } from '../../store/wealthWarmthStore';
import { useWWUiStore } from '../../store/wealthWarmthUiStore';

export function WWHeader() {
  const sim = useWWSimStore((state) => state.sim);
  const playback = useWWSimStore((state) => state.playback);
  const speed = useWWSimStore((state) => state.speed);
  const setSpeed = useWWSimStore((state) => state.setSpeed);
  const togglePause = useWWSimStore((state) => state.togglePause);
  const suspendPlayback = useWWSimStore((state) => state.suspendPlayback);
  const restart = useWWSimStore((state) => state.restart);
  const layout = useWWUiStore((state) => state.layout);
  const toggleLayout = useWWUiStore((state) => state.toggleLayout);
  const backgroundOpacity = useWWUiStore((state) => state.backgroundOpacity);
  const setBackgroundOpacity = useWWUiStore((state) => state.setBackgroundOpacity);
  const setHistoryOpen = useWWUiStore((state) => state.setHistoryOpen);

  const activeRun = Boolean(sim) && playback !== 'idle';
  const canPause = playback === 'playing' || playback === 'paused';

  function openHistory() {
    suspendPlayback();
    setHistoryOpen(true);
  }

  function requestRestart() {
    if (activeRun && !window.confirm('重新开始会清除当前这一生，确定吗？')) return;
    restart();
  }

  return (
    <header className="ww-header">
      <div className="ww-brand" aria-label="Wealth × Warmth">
        Wealth <em>×</em> Warmth <span>钱与家的复利实验</span>
      </div>
      <div className="ww-tools">
        {activeRun && (
          <button type="button" className="ww-tool" onClick={openHistory}>人生记录</button>
        )}
        <button
          type="button"
          className="ww-tool"
          onClick={toggleLayout}
          aria-pressed={layout === 'side'}
          title="切换事件弹窗或侧栏"
        >
          {layout === 'modal' ? '弹窗布局' : '侧栏布局'}
        </button>
        {activeRun && (
          <div className="ww-tool" role="group" aria-label="播放速度">
            {([1, 2, 4] as WWSpeed[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSpeed(value)}
                className={speed === value ? 'active' : ''}
                aria-pressed={speed === value}
                style={{ padding: '0 7px' }}
              >
                {value}×
              </button>
            ))}
          </div>
        )}
        {canPause && (
          <button type="button" className="ww-tool" onClick={togglePause}>
            {playback === 'playing' ? '暂停' : '继续'}
          </button>
        )}
        {activeRun && <button type="button" className="ww-tool" onClick={requestRestart}>重开</button>}
        <label className="ww-bgctl">
          <span>背景浓度</span>
          <input
            type="range"
            min="0"
            max="100"
            value={backgroundOpacity}
            onChange={(event) => setBackgroundOpacity(Number(event.target.value))}
            style={{ '--fill': `${backgroundOpacity}%` } as CSSProperties}
            aria-label="背景浓度"
          />
        </label>
      </div>
    </header>
  );
}
