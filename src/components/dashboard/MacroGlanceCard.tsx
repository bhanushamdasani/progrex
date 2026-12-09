import React from 'react';
import { ArrowRight, Droplets } from 'lucide-react';
import { haptic } from '../../utils/haptics';

interface Props {
  proteinLogged: number;
  proteinTarget: number;
  kcalLogged: number;
  kcalTarget: number;
  waterLiters: number;
  waterTarget: number;
  onAddWater: (deltaLiters: number) => void;
  onOpenAnalytics: () => void;
}

export const MacroGlanceCard: React.FC<Props> = ({
  proteinLogged,
  proteinTarget,
  kcalLogged,
  kcalTarget,
  waterLiters,
  waterTarget,
  onAddWater,
  onOpenAnalytics
}) => {
  const proteinPct = Math.min(100, Math.round((proteinLogged / Math.max(1, proteinTarget)) * 100));
  const kcalPct = Math.min(100, Math.round((kcalLogged / Math.max(1, kcalTarget)) * 100));
  const proteinLeft = Math.max(0, Math.round(proteinTarget - proteinLogged));
  const kcalLeft = Math.max(0, Math.round(kcalTarget - kcalLogged));

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Macro &amp; Hydration Glance
        </span>
        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onOpenAnalytics();
          }}
          className="min-h-[48px] px-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] active:scale-95 transition-all"
        >
          → Analytics <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[var(--surface-elevated)] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Protein</span>
            <span className="font-mono font-bold text-[#C6FF00] tabular-nums">{proteinPct}%</span>
          </div>
          <div className="text-base font-mono font-bold tabular-nums">
            {Math.round(proteinLogged)}g <span className="text-xs text-[var(--text-muted)]">/ {proteinTarget}g</span>
          </div>
          <div className="text-xs text-[var(--text-muted)] tabular-nums">{proteinLeft}g left</div>
          <div className="h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
            <div className="h-full bg-[#C6FF00]" style={{ width: `${proteinPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl bg-[var(--surface-elevated)] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Calories</span>
            <span className="font-mono font-bold text-[#00F0FF] tabular-nums">{kcalPct}%</span>
          </div>
          <div className="text-base font-mono font-bold tabular-nums">
            {Math.round(kcalLogged)} <span className="text-xs text-[var(--text-muted)]">/ {kcalTarget}</span>
          </div>
          <div className="text-xs text-[var(--text-muted)] tabular-nums">{kcalLeft} kcal left</div>
          <div className="h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
            <div className="h-full bg-[#00F0FF]" style={{ width: `${kcalPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2 text-xs tabular-nums">
          <Droplets className="w-4 h-4 text-[#00F0FF]" />
          <span className="font-mono font-bold">{waterLiters.toFixed(2)}L</span>
          <span className="text-[var(--text-muted)]">/ {waterTarget}L</span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              haptic('tap');
              onAddWater(0.25);
            }}
            className="min-h-[48px] px-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-bold active:scale-95 transition-all"
          >
            +250ml
          </button>
          <button
            type="button"
            onClick={() => {
              haptic('tap');
              onAddWater(0.5);
            }}
            className="min-h-[48px] px-3.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-bold active:scale-95 transition-all"
          >
            +500ml
          </button>
        </div>
      </div>
    </div>
  );
};
