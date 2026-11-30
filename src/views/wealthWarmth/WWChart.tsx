import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart, ScatterChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, MarkPointComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { LegacyGridContainLabel } from 'echarts/features';
import { useReducedMotion } from 'motion/react';
import { wwEventById } from '../../events/wealthWarmth';
import type { WWState } from '../../simulation/wealthWarmthTypes';
import { wwAxisMoney, wwMoney } from './format';

echarts.use([LineChart, ScatterChart, GridComponent, TooltipComponent, MarkPointComponent, CanvasRenderer, LegacyGridContainLabel]);

export function WWChart({ sim }: { sim: WWState }) {
  const elRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chart = echarts.init(el);
    const points = [
      { age: sim.inputs.startAge, calendarYear: sim.inputs.startYear, wealth: sim.inputs.initialWealth, income: 0, expenses: sim.config.initialExpenses, eventIds: [] as string[] },
      ...sim.history,
    ];
    const lastIndex = points.length - 1;
    const markers = points.flatMap((point, index) => point.eventIds.map((eventId) => ({
      value: [index, point.wealth],
      eventId,
      itemStyle: { color: '#c26a3d' },
    })));

    chart.setOption({
      backgroundColor: 'transparent',
      animation: !reduced,
      animationDuration: 650,
      grid: { left: 8, right: 18, top: 24, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: points.map((point) => `${point.age}岁`),
        axisLine: { lineStyle: { color: '#d9cbb5' } },
        axisTick: { show: false },
        axisLabel: { color: '#827565', fontSize: 10, interval: Math.max(0, Math.floor(points.length / 7)) },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#827565', fontSize: 10, formatter: wwAxisMoney },
        splitLine: { lineStyle: { color: 'rgba(217,203,181,.55)' } },
      },
      tooltip: {
        trigger: 'axis',
        confine: true,
        backgroundColor: 'rgba(251,246,234,.97)',
        borderColor: '#d9cbb5',
        textStyle: { color: '#302a23', fontSize: 11 },
        formatter: (params: unknown) => {
          const list = params as { dataIndex: number }[];
          const index = list[0]?.dataIndex ?? 0;
          const point = points[index];
          if (!point) return '';
          const lines = [
            `${point.calendarYear} · ${point.age} 岁`,
            `财富 ${wwMoney(point.wealth)}`,
            `收入 ${wwMoney(point.income)} / 年`,
            `支出 ${wwMoney(point.expenses)} / 年`,
          ];
          for (const eventId of point.eventIds) {
            const event = wwEventById(eventId);
            if (event) lines.push(event.title);
          }
          return lines.join('<br/>');
        },
      },
      series: [
        {
          name: '三百万目标',
          type: 'line',
          data: points.map(() => sim.inputs.goalAmount),
          symbol: 'none',
          silent: true,
          lineStyle: { color: '#d5a94f', width: 1.5, type: 'dashed' },
          z: 1,
        },
        {
          name: '你的财富',
          type: 'line',
          data: points.map((point) => point.wealth),
          symbol: 'none',
          smooth: 0.18,
          lineStyle: { color: '#a8762a', width: 2.5 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(168,118,42,.22)' },
              { offset: 1, color: 'rgba(168,118,42,0)' },
            ]),
          },
          markPoint: {
            silent: true,
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: { color: '#a8762a', borderColor: '#fbf6ea', borderWidth: 2 },
            label: { show: false },
            data: [{ coord: [lastIndex, points[lastIndex].wealth] }],
          },
          z: 2,
        },
        {
          name: '人生抉择',
          type: 'scatter',
          data: markers,
          symbolSize: 8,
          itemStyle: { borderColor: '#fbf6ea', borderWidth: 1.5 },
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
  }, [sim, reduced]);

  return (
    <div className="ww-chart">
      <div className="ww-chart-legend" aria-hidden="true">
        <span><i />财富</span>
        <span><i className="goal-line" />三百万目标</span>
        <span><i className="warm-line" />人生抉择</span>
      </div>
      <div ref={elRef} role="img" aria-label="你的财富曲线、三百万目标与人生抉择时点；逐年数据见人生记录" className="h-[210px] w-full" />
    </div>
  );
}
