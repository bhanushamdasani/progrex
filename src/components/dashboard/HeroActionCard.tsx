import React from 'react';
import { Check, Clock } from 'lucide-react';
import { WakeSyncedTask } from '../../utils/calculations';
import { haptic } from '../../utils/haptics';

interface Props {
  task: WakeSyncedTask | undefined;
  onQuickLog: (task: WakeSyncedTask) => void;
  onSnooze: () => void;
}

export const HeroActionCard: React.FC<Props> = ({ task, onQuickLog, onSnooze }) => {
  if (!task) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 text-center space-y-1">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
          All Clear
        </div>
        <div className="text-base font-bold">Every scheduled task for today is done.</div>
      </div>
    );
  }

  const actionLabel =
    task.kind === 'meal'
      ? `✓ Quick Log ${task.mealSlot ?? 'Meal'}`
      : task.kind === 'workout'
      ? 'Start Workout'
      : '✓ Complete Now';

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[#C6FF00]/40 p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)] tabular-nums">
            <span>Up Next</span>
            <span>·</span>
            <span className="font-mono">{task.time}</span>
          </div>
          <h2 className="text-lg font-bold mt-1 leading-snug">{task.title}</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{task.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            haptic('success');
            onQuickLog(task);
          }}
          className="min-h-[48px] w-full rounded-xl bg-[#C6FF00] text-black font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <Check className="w-4 h-4" /> {actionLabel}
        </button>

        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onSnooze();
          }}
          className="min-h-[48px] w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all"
        >
          <Clock className="w-4 h-4 text-[#00F0FF]" /> +30m Snooze
        </button>
      </div>
    </div>
  );
};
