import React from 'react';
import { DailyInsight } from '../../utils/calculations';

interface Props {
  insight: DailyInsight;
}

export const SmartInsightCard: React.FC<Props> = ({ insight }) => {
  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 sm:p-5 space-y-1.5">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
        {insight.tag}
      </div>
      <div className="text-sm font-bold">{insight.headline}</div>
      <p className="text-xs text-[var(--text-muted)]">{insight.detail}</p>
    </div>
  );
};
