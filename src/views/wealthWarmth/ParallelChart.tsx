import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LegacyGridContainLabel } from 'echarts/features';
import type { WWParallelResult, WWState } from '../../simulation/wealthWarmthTypes';
import { wwAxisMoney } from './format';

echarts.use([LineChart, GridComponent, CanvasRenderer, LegacyGridContainLabel]);

export function ParallelChart({ data, sim }: { data: WWParallelResult; sim: WWState }) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chart = echarts.init(el);
    const ages = Array.from({ length: sim.inputs.endAge - sim.inputs.startAge + 1 }, (_, index) => `${sim.inputs.startAge + index}岁`);
    const pathSeries = data.paths.map((path) => ({
      type: 'line' as const,
      data: path.history.map((point) => point.wealth),
      symbol: 'none' as const,
      silent: true as const,
      lineStyle: { color: '#a8762a', width: 0.7, opacity: 0.09 },
      animation: false,
      z: 1,
    }));
    chart.setOption({
      backgroundColor: 'transparent',
      animation: false,
      grid: { left: 8, right: 18, top: 16, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ages,
        axisLine: { lineStyle: { color: '#d9cbb5' } },
        axisTick: { show: false },
        axisLabel: { color: '#827565', fontSize: 10, interval: 5 },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#827565', fontSize: 10, formatter: wwAxisMoney },
        splitLine: { lineStyle: { color: 'rgba(217,203,181,.55)' } },
      },
      tooltip: { show: false },
      series: [
        ...pathSeries,
        {
          name: '三百万目标',
          type: 'line',
          data: ages.map(() => sim.inputs.goalAmount),
          symbol: 'none',
          silent: true,
          lineStyle: { color: '#d5a94f', width: 1.2, type: 'dashed' },
          z: 2,
        },
        {
          name: '你的人生',
          type: 'line',
          data: sim.history.map((point) => point.wealth),
          symbol: 'none',
          smooth: 0.18,
          lineStyle: { color: '#c26a3d', width: 2.8 },
          z: 3,
        },
      ],
    });
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      chart.resize({ width: rect.width, height: rect.height });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [data, sim]);

  return <div ref={elRef} role="img" aria-label="三百条同种子平行人生路径与当前人生的财富曲线" className="h-[260px] w-full" />;
}
