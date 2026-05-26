import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CalculationResponse } from '../types/api';

interface CostBreakdownChartProps {
  result: CalculationResponse;
}

export function CostBreakdownChart({ result }: CostBreakdownChartProps) {
  const data = result.recommendedStates.map((state) => ({
    name: state.targetObjectClass,
    storage: state.costBreakdown.storageCost,
    network: state.costBreakdown.networkReadCost,
    sync: state.costBreakdown.syncCost,
    cpu: state.costBreakdown.cpuCost,
    migration: state.costBreakdown.migrationCost,
  }));

  return (
    <section className="result-section chart-section">
      <div className="section-header">
        <h2>Cost breakdown</h2>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 12, right: 16, bottom: 36, left: 12 }}>
          <CartesianGrid stroke="#e4e7df" vertical={false} />
          <XAxis dataKey="name" angle={-20} textAnchor="end" interval={0} height={56} tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => formatNumber(Number(value))} />
          <Bar dataKey="storage" stackId="cost" fill="#2f8f83" />
          <Bar dataKey="network" stackId="cost" fill="#d58936" />
          <Bar dataKey="sync" stackId="cost" fill="#4f6f52" />
          <Bar dataKey="cpu" stackId="cost" fill="#8f5f3d" />
          <Bar dataKey="migration" stackId="cost" fill="#6c7a89" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}
