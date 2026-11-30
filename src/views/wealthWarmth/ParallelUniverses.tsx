import { useEffect, useState } from 'react';
import type { WWState } from '../../simulation/wealthWarmthTypes';
import { WW_ENDINGS, WW_ENDING_ORDER } from '../../simulation/wealthWarmthEndings';
import { subscribeWWParallel, retryWWParallel } from '../../playback/wealthWarmthParallel';
import type { WWParallelSnapshot } from '../../playback/wealthWarmthParallel';
import { ParallelChart } from './ParallelChart';
import { wwCompactMoney } from './format';

const empty: WWParallelSnapshot = { data: null, computing: false, elapsedMs: null, error: null };

function pathRate(count: number, total: number): string {
  if (total === 0 || count === 0) return '0%';
  if (count === total) return '100%';
  const percentage = count / total * 100;
  if (percentage < 0.1) return '<0.1%';
  if (percentage > 99.9) return '>99.9%';
  return `${Number(percentage.toFixed(1))}%`;
}

export function ParallelUniverses({ sim, runId }: { sim: WWState; runId: number }) {
  const [snapshot, setSnapshot] = useState<WWParallelSnapshot>(empty);

  useEffect(() => subscribeWWParallel(sim, runId, setSnapshot), [sim, runId]);
  const { data, computing, elapsedMs, error } = snapshot;

  return (
    <section className="ww-card ww-parallel" id="ww-parallel" aria-labelledby="ww-parallel-title">
      <h2 id="ww-parallel-title">平行宇宙</h2>
      <p>
        用同一个开局种子跑 300 条确定性路径。每条路径总是在当时可用选项中选择第一项，只改变随机种子；
        这是可解释的策略基线，不是投资建议，也不是对你人生的预测。
      </p>
      {computing && <div className="ww-hint" role="status">正在计算 300 种可能…</div>}
      {error && (
        <div className="ww-error" role="alert">
          {error} <button type="button" className="ww-secondary" onClick={() => retryWWParallel(sim, runId)}>重试</button>
        </div>
      )}
      {data && (
        <>
          <div className="ww-parallel-stats">
            <div className="ww-stat"><span>路径数量</span><b>{data.totalPaths}</b></div>
            <div className="ww-stat"><span>财富自由达成</span><b>{pathRate(data.freeCount, data.totalPaths)}</b></div>
            <div className="ww-stat"><span>自由年龄中位数</span><b>{data.medianFreeAge === null ? '未达成' : `${data.medianFreeAge} 岁`}</b></div>
          </div>
          <div className="ww-chart-legend" aria-hidden="true">
            <span><i className="warm-line" />你的人生</span>
            <span><i />平行路径</span>
            <span><i className="goal-line" />三百万目标</span>
          </div>
          <ParallelChart data={data} sim={sim} />
          <div className="ww-section">
            <h3>60 岁财富分位</h3>
            <div className="ww-budget tnum" style={{ marginTop: 0 }}>
              <div><span>P10</span><b>{wwCompactMoney(data.wealthP10)}</b></div>
              <div><span>P50</span><b>{wwCompactMoney(data.wealthP50)}</b></div>
              <div><span>P90</span><b>{wwCompactMoney(data.wealthP90)}</b></div>
            </div>
          </div>
          <div className="ww-ending-counts" aria-label="平行宇宙结局分布">
            {WW_ENDING_ORDER.filter((key) => data.endingCounts[key] > 0).map((key) => (
              <span key={key}>{WW_ENDINGS[key].title} {pathRate(data.endingCounts[key], data.totalPaths)}</span>
            ))}
          </div>
          {elapsedMs !== null && <div className="ww-hint">本机计算耗时 {elapsedMs.toFixed(0)} ms</div>}
        </>
      )}
    </section>
  );
}
