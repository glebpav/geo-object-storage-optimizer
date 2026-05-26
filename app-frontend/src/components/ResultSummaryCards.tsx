import { Activity, Database, GitCompare, TrendingDown } from 'lucide-react';
import type { CalculationResponse } from '../types/api';

interface ResultSummaryCardsProps {
  result: CalculationResponse;
}

export function ResultSummaryCards({ result }: ResultSummaryCardsProps) {
  const cards = [
    {
      label: 'Objects',
      value: result.summary.objectClassCount.toString(),
      icon: Database,
    },
    {
      label: 'Policy changes',
      value: result.summary.recommendedChangeCount.toString(),
      icon: Activity,
    },
    {
      label: 'Total cost',
      value: formatNumber(result.summary.totalRecommendedCost),
      icon: GitCompare,
    },
    {
      label: 'Best baseline delta',
      value: formatNumber(result.summary.estimatedSavings),
      icon: TrendingDown,
    },
  ];

  return (
    <div className="summary-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article className="summary-card" key={card.label}>
            <Icon size={20} />
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        );
      })}
    </div>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}
