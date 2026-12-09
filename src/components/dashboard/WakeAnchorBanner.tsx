import React, { useState } from 'react';
import { Sunrise, Clock, X } from 'lucide-react';
import { haptic } from '../../utils/haptics';

interface Props {
  clockedWake?: string;
  offsetMinutes: number;
  onClockInWake: (wakeHHMM: string) => void;
}

export const WakeAnchorBanner: React.FC<Props> = ({
  clockedWake,
  offsetMinutes,
  onClockInWake
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [wakeInput, setWakeInput] = useState(clockedWake ?? '07:15');

  const handleWokeNow = () => {
    haptic('success');
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setWakeInput(hhmm);
    onClockInWake(hhmm);
  };

  return (
    <>
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Sunrise className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)] tabular-nums">
              {clockedWake ? `Wake Anchor · ${clockedWake}` : 'Tap to log wake time'}
              {offsetMinutes > 0 && ` (+${offsetMinutes}m snooze)`}
            </div>
            <div className="text-xs text-[var(--text-muted)] truncate">
              {clockedWake
                ? 'Meals, workout & bedtime synced to your wake time.'
                : 'Defaulting to 07:15 — tap Woke Up Now to sync your day.'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!clockedWake && (
            <button
              type="button"
              onClick={handleWokeNow}
              className="min-h-[48px] px-4 rounded-xl bg-[#C6FF00] text-black text-xs font-bold active:scale-95 transition-all"
            >
              Woke Up Now
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              haptic('tap');
              setWakeInput(clockedWake ?? '07:15');
              setModalOpen(true);
            }}
            className="min-h-[48px] px-4 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Clock className="w-3.5 h-3.5" /> Edit
          </button>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Adjust Wake Time</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl text-[var(--text-muted)]"
                aria-label="Close wake time editor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="time"
              value={wakeInput}
              onChange={(e) => setWakeInput(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-4 py-3 text-base font-mono tabular-nums"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  haptic('success');
                  onClockInWake(wakeInput);
                  setModalOpen(false);
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-[#C6FF00] text-black font-bold text-sm active:scale-95 transition-all"
              >
                Sync Day
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
