import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { WakeSyncedTask } from '../../utils/calculations';
import { haptic } from '../../utils/haptics';

interface Props {
  tasks: WakeSyncedTask[];
  completedIds: Record<string, boolean>;
  currentTaskId?: string;
  onToggleTask: (taskId: string) => void;
  onOpenTask: (task: WakeSyncedTask) => void;
}

export const TodayTodoList: React.FC<Props> = ({
  tasks,
  completedIds,
  currentTaskId,
  onToggleTask,
  onOpenTask
}) => {
  const [showCompleted, setShowCompleted] = useState(false);

  const pending = tasks.filter((t) => !completedIds[t.id]);
  const completed = tasks.filter((t) => completedIds[t.id]);
  const progressPct = tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;

  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border)] space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Today’s To-Do</h2>
          <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
            {completed.length}/{tasks.length}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#C6FF00] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="divide-y divide-[var(--border)]">
        {pending.map((task, idx) => {
          const isNext = currentTaskId ? task.id === currentTaskId : idx === 0;
          const actionText =
            task.kind === 'workout'
              ? 'Train'
              : task.kind === 'meal'
              ? 'Fuel'
              : task.kind === 'hydration'
              ? '+500ml'
              : task.kind === 'bedtime'
              ? 'Sleep'
              : 'Log';

          return (
            <div
              key={task.id}
              className={`min-h-[52px] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 ${
                isNext ? 'bg-[var(--accent-soft)] border-l-2 border-[#C6FF00]' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  haptic('tap');
                  onToggleTask(task.id);
                }}
                className="min-w-[48px] min-h-[48px] flex items-center justify-center shrink-0 text-[var(--text-muted)] hover:text-[var(--accent-text)] active:scale-95 transition-all"
                aria-label={`Mark ${task.title} complete`}
              >
                <Circle className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic('tap');
                  onOpenTask(task);
                }}
                className="flex-1 min-w-0 text-left py-1 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#00F0FF] tabular-nums shrink-0">
                    {task.time}
                  </span>
                  <span className="text-sm font-medium truncate">{task.title}</span>
                  {isNext && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#C6FF00] text-black shrink-0">
                      Now
                    </span>
                  )}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">{task.subtitle}</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic('tap');
                  onOpenTask(task);
                }}
                className={`min-h-[48px] px-3.5 rounded-xl text-xs font-bold shrink-0 active:scale-95 transition-all ${
                  isNext
                    ? 'bg-[#C6FF00] text-black'
                    : 'bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text)]'
                }`}
              >
                {actionText}
              </button>
            </div>
          );
        })}

        {pending.length === 0 && (
          <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
            All tasks completed for today.
          </div>
        )}
      </div>

      {completed.length > 0 && (
        <div className="border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => {
              haptic('tap');
              setShowCompleted(!showCompleted);
            }}
            className="w-full min-h-[48px] px-4 sm:px-5 flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <span>Completed ({completed.length})</span>
            {showCompleted ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {showCompleted && (
            <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {completed.map((task) => (
                <button
                  type="button"
                  key={task.id}
                  onClick={() => {
                    haptic('tap');
                    onToggleTask(task.id);
                  }}
                  className="w-full min-h-[48px] px-4 sm:px-5 py-2 flex items-center gap-3 opacity-60 text-left"
                >
                  <CheckCircle2 className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
                  <span className="font-mono text-xs tabular-nums shrink-0">{task.time}</span>
                  <span className="text-xs line-through truncate">{task.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
