import React from 'react';
import { Flame, Bell } from 'lucide-react';
import { haptic } from '../../utils/haptics';

interface Props {
  name: string;
  greeting: string;
  dateLabel: string;
  streakDays: number;
  hasNotification?: boolean;
  onOpenSleep: () => void;
  onOpenProfile: () => void;
}

export const DashboardHeader: React.FC<Props> = ({
  name,
  greeting,
  dateLabel,
  streakDays,
  hasNotification = true,
  onOpenSleep,
  onOpenProfile
}) => {
  const initials = (name || 'P').trim().slice(0, 2).toUpperCase();

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
          {dateLabel}
        </p>
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight truncate mt-0.5">
          {greeting}, {name}
        </h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onOpenSleep();
          }}
          className="min-h-[48px] inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] px-3.5 text-xs font-bold tabular-nums active:scale-95 transition-all"
          aria-label="Open Sleep and Recovery"
        >
          <Flame className="w-4 h-4 text-[#C6FF00]" />
          <span>{streakDays}d</span>
        </button>

        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onOpenProfile();
          }}
          className="relative min-w-[48px] min-h-[48px] rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center font-bold text-xs active:scale-95 transition-all"
          aria-label="Profile and Settings"
        >
          <span>{initials}</span>
          {hasNotification && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#00F0FF]" />
          )}
          <Bell className="sr-only" />
        </button>
      </div>
    </div>
  );
};
