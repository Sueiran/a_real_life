import type { WWState } from '../../simulation/wealthWarmthTypes';
import { wwEventById } from '../../events/wealthWarmth';
import { wwMoney } from './format';

export function WWDataTable({ sim }: { sim: WWState }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="ww-data-table tnum">
        <caption className="ww-hint" style={{ textAlign: 'left', captionSide: 'bottom' }}>
          金额为名义金额；收益率为当年模拟值。人生抉择可能发生在同一年，因此按顺序全部列出。
        </caption>
        <thead>
          <tr>
            <th scope="col">年份 / 年龄</th>
            <th scope="col">财富</th>
            <th scope="col">收入</th>
            <th scope="col">支出</th>
            <th scope="col">收益率</th>
            <th scope="col">事件</th>
          </tr>
        </thead>
        <tbody>
          {sim.history.map((point) => (
            <tr key={`${point.calendarYear}:${point.age}`}>
              <td>{point.calendarYear} / {point.age} 岁</td>
              <td>{wwMoney(point.wealth)}</td>
              <td>{wwMoney(point.income)}</td>
              <td>{wwMoney(point.expenses)}</td>
              <td>{(point.returnRate * 100).toFixed(1)}%</td>
              <td>
                {point.eventIds.map((id) => wwEventById(id)?.title ?? id).join('；') || '—'}
                {point.echoTitles.length > 0 && <span className="gold"> · 回响：{point.echoTitles.join('；')}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
