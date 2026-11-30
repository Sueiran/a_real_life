import { Component, useEffect, type CSSProperties, type ReactNode } from 'react';
import { useWWSimStore } from './store/wealthWarmthStore';
import { useWWUiStore } from './store/wealthWarmthUiStore';
import { stopWWDriver, syncWWDriver } from './playback/wealthWarmthDriver';
import { WWHeader } from './views/wealthWarmth/WWHeader';
import { SetupView } from './views/wealthWarmth/SetupView';
import { SimulationView } from './views/wealthWarmth/SimulationView';
import { EndingView } from './views/wealthWarmth/EndingView';
import { EventCard } from './views/wealthWarmth/EventCard';
import { HistoryDrawer } from './views/wealthWarmth/HistoryDrawer';

let bootstrapped = false;

class ViewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch() { useWWSimStore.getState().suspendPlayback(); }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
        <div>
          <h1 style={{ fontFamily: 'Georgia, "Songti SC", serif', fontSize: 28 }}>页面暂时无法显示</h1>
          <p className="ww-setup-copy">请重新加载；可用进度会在重新加载后恢复。</p>
          <button type="button" className="ww-primary" style={{ marginTop: 0 }} onClick={() => location.reload()}>重新加载</button>
          <button type="button" className="ww-secondary" style={{ marginLeft: 8 }} onClick={() => {
            useWWSimStore.getState().restart();
            this.setState({ failed: false });
          }}>重新开局</button>
        </div>
      </main>
    );
  }
}

export default function App() {
  const view = useWWUiStore((state) => state.view);
  const sim = useWWSimStore((state) => state.sim);
  const runId = useWWSimStore((state) => state.runId);
  const layout = useWWUiStore((state) => state.layout);
  const eventMinimized = useWWUiStore((state) => state.eventMinimized);
  const historyOpen = useWWUiStore((state) => state.historyOpen);
  const backgroundOpacity = useWWUiStore((state) => state.backgroundOpacity);
  const setEventMinimized = useWWUiStore((state) => state.setEventMinimized);

  useEffect(() => {
    if (!bootstrapped) {
      bootstrapped = true;
      useWWSimStore.getState().openLocation();
    }
    const onHashChange = () => useWWSimStore.getState().openLocation();
    window.addEventListener('hashchange', onHashChange);
    syncWWDriver();
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      stopWWDriver();
    };
  }, []);

  const showModalEvent = view === 'simulating' && sim?.pending && layout === 'modal' && !eventMinimized;
  const showDock = view === 'simulating' && sim?.pending && eventMinimized;

  return (
    <ViewBoundary>
      <div className="ww-shell">
        <div className="ww-background" style={{ '--bg-opacity': backgroundOpacity / 100 } as CSSProperties} aria-hidden="true" />
        <WWHeader />
        <main className="ww-main">
          {view === 'setup' && <SetupView />}
          {view === 'simulating' && sim && <SimulationView sim={sim} />}
          {view === 'ending' && sim && <EndingView sim={sim} runId={runId} />}
        </main>

        {showModalEvent && sim && (
          <div className="ww-overlay">
            <EventCard sim={sim} modal />
          </div>
        )}
        {showDock && sim?.pending && (
          <div className="ww-dock" role="status">
            <div>
              <b>{sim.pending.event.title}</b>
              <small>{sim.age} 岁 · 有一项抉择在等你</small>
            </div>
            <button type="button" className="ww-secondary" onClick={() => setEventMinimized(false)}>展开抉择</button>
          </div>
        )}
        {historyOpen && sim && <HistoryDrawer sim={sim} />}
      </div>
    </ViewBoundary>
  );
}
