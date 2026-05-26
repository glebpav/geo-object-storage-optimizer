import { Check, FileCog, Minus, Plus } from 'lucide-react';
import type { PolicyRuleResponse } from '../types/api';

interface PolicyRuleListProps {
  rules: PolicyRuleResponse[];
}

export function PolicyRuleList({ rules }: PolicyRuleListProps) {
  return (
    <section className="result-section">
      <div className="section-header">
        <h2>Policy rules</h2>
      </div>
      <div className="rule-list">
        {rules.map((rule, index) => {
          const Icon = iconForAction(rule.action);
          return (
            <article className="rule-item" key={`${rule.action}-${rule.targetObjectClass}-${index}`}>
              <div className={`rule-icon action-${rule.action.toLowerCase()}`}>
                <Icon size={16} />
              </div>
              <div>
                <strong>
                  {rule.action} {rule.targetObjectClass}
                </strong>
                <span>
                  {rule.targetRegion ?? rule.targetCompressionProfile ?? 'current'} · gain {formatNumber(rule.expectedGain)}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function iconForAction(action: PolicyRuleResponse['action']) {
  if (action === 'REPLICATE') {
    return Plus;
  }
  if (action === 'DELETE') {
    return Minus;
  }
  if (action === 'COMPRESS') {
    return FileCog;
  }
  return Check;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}
