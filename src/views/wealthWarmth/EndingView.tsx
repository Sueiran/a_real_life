import { useMemo, useRef, useState } from 'react';
import type { WWState } from '../../simulation/wealthWarmthTypes';
import { createWWReplayData } from '../../simulation/wealthWarmthSignature';
import { buildWWShareUrl } from '../../lib/wealthWarmthShare';
import { useWWSimStore } from '../../store/wealthWarmthStore';
import { WWSceneArt } from './Scene';
import { WWDataTable } from './DataTable';
import { ParallelUniverses } from './ParallelUniverses';
import { wwMoney } from './format';

export function EndingView({ sim, runId }: { sim: WWState; runId: number }) {
  const replayCurrent = useWWSimStore((state) => state.replayCurrent);
  const restart = useWWSimStore((state) => state.restart);
  const [copyStatus, setCopyStatus] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const shareUrl = useMemo(() => buildWWShareUrl(createWWReplayData(sim)), [sim]);
  const ending = sim.ending;

  if (!ending) return null;

  async function copyShareUrl() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus('链接已复制');
    } catch {
      inputRef.current?.focus();
      inputRef.current?.select();
      setCopyStatus('请复制已选中的链接');
    }
  }

  return (
    <section className="ww-ending">
      <div className="ww-card ww-ending-hero">
        <div className="ww-ending-art">
          <WWSceneArt scene={ending.scene} />
        </div>
        <div>
          <div className="ww-badges">
            <span className="ww-badge">结局 {sim.age} / 60 岁</span>
            {ending.badge && <span className="ww-badge">{ending.badge}</span>}
          </div>
          <h1>{ending.title}</h1>
          <p className="ww-ending-desc">{ending.description}</p>
          <div className="ww-ending-stats tnum">
            <span>最终财富 {wwMoney(sim.wealth)}</span>
            <span>关系温度 {Math.round(sim.warmth)}</span>
            <span>自我成长 {Math.round(sim.growth)}</span>
            <span>{sim.freeAt === null ? '未达成三百万目标' : `${sim.freeAt} 岁达成自由`}</span>
          </div>
          <div className="ww-ending-actions">
            <button type="button" className="ww-primary" style={{ marginTop: 0 }} onClick={replayCurrent}>重播同一种子</button>
            <button type="button" className="ww-secondary" onClick={copyShareUrl}>复制分享链接</button>
            <button type="button" className="ww-secondary" onClick={() => {
              if (window.confirm('回到开局并开启新的一生？')) restart();
            }}>再来一生</button>
          </div>
          <input ref={inputRef} className="ww-share-url" value={shareUrl} readOnly onFocus={(event) => event.target.select()} aria-label="分享链接" />
          {copyStatus && <div className="ww-hint" role="status">{copyStatus}</div>}
        </div>
      </div>

      <div className="ww-ending-grid">
        <ParallelUniverses sim={sim} runId={runId} />
        <div className="ww-card ww-panel">
          <h2 style={{ margin: 0, fontFamily: 'Georgia, "Songti SC", serif', fontSize: 24, fontWeight: 500 }}>这一生的账本</h2>
          <p className="ww-hint">从 18 岁到 60 岁的完整年度记录。</p>
          <WWDataTable sim={sim} />
        </div>
      </div>
    </section>
  );
}
