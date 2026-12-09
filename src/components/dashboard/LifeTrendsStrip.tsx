import React from 'react';
import { ArrowRight } from 'lucide-react';
import { haptic } from '../../utils/haptics';

interface Props {
  wakeTime: string;
  avgWeight7d: number | undefined;
  proteinConsistencyPct: number;
  onOpenAnalytics: () => void;
}

export const LifeTrendsStrip: React.FC<Props> = ({
  wakeTime,
  avgWeight7d,
  proteinConsistencyPct,
  onOpenAnalytics
}) => {
  const cards = [
    { label: 'Wake Anchor', value: wakeTime, sub: 'Synced today' },
    { label: '7D Avg Weight', value: avgWeight7d ? `${avgWeight7d} kg` : '—', sub: 'Rolling trend' },
    { label: 'Protein Pace', value: `${proteinConsistencyPct}%`, sub: 'Of daily target' }
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Life Trends
        </span>
        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onOpenAnalytics();
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] active:scale-95 transition-all"
        >
          → Analytics <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1">
        {cards.map((c) => (
          <button
            type="button"
            key={c.label}
            onClick={() => {
              haptic('tap');
              onOpenAnalytics();
            }}
            className="snap-start shrink-0 min-w-[148px] flex-1 text-left rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3.5 active:scale-95 transition-all"
          >
            <div className="text-xs text-[var(--text-muted)]">{c.label}</div>
            <div className="text-base font-mono font-bold mt-1 tabular-nums">{c.value}</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">{c.sub}</div>
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-1.5 pt-0.5" aria-hidden="true">
        <span className="w-4 h-1 rounded-full bg-[#C6FF00]" />
        <span className="w-1.5 h-1 rounded-full bg-[var(--surface-muted)]" />
        <span className="w-1.5 h-1 rounded-full bg-[var(--surface-muted)]" />
      </div>
    </div>
  );
};
