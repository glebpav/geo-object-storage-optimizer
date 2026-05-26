import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BaselineComparisonResponse } from '../types/api';

interface BaselineComparisonChartProps {
  baselineComparison: BaselineComparisonResponse[];
}

export function BaselineComparisonChart({ baselineComparison }: BaselineComparisonChartProps) {
  const data = Object.values(
    baselineComparison.reduce<Record<string, { baseline: string; totalCost: number }>>((acc, item) => {
      acc[item.baseline] = acc[item.baseline] ?? { baseline: item.baseline, totalCost: 0 };
      acc[item.baseline].totalCost += item.totalCost;
      return acc;
    }, {}),
  );

  return (
    <section className="result-section chart-section">
      <div className="section-header">
        <h2>Baseline comparison</h2>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 12, right: 16, bottom: 36, left: 12 }}>
          <CartesianGrid stroke="#e4e7df" vertical={false} />
          <XAxis dataKey="baseline" angle={-20} textAnchor="end" interval={0} height={56} tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => formatNumber(Number(value))} />
          <Bar dataKey="totalCost" fill="#2f8f83" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}
