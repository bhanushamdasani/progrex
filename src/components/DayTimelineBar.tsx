import React, { useEffect, useState } from 'react';
import { DynamicDayPlan, timeToMinutes } from '../utils/calculations';
import { haptic } from '../utils/haptics';
import { playTimerChime } from '../utils/audioCue';
import { Brain, Pause, Play, RotateCcw } from 'lucide-react';

interface Props {
  schedule: DynamicDayPlan;
  currentMinutes: number;
}

/**
 * Live 24h Circadian Day Bar + Kleitman 90-Minute Ultradian Focus Sprint.
 * Maps Wake -> Meals -> Gym -> Caffeine Cutoff -> Bedtime with a live NOW cursor
 * and a 1-tap timestamp-accurate 90m / 25m focus sprint timer.
 */
export const DayTimelineBar: React.FC<Props> = ({ schedule, currentMinutes }) => {
  const wakeMin = timeToMinutes(schedule.wakeTime);
  let bedMin = timeToMinutes(schedule.bedtime);
  if (bedMin <= wakeMin) bedMin += 1440;

  const span = Math.max(360, bedMin - wakeMin);

  const toPct = (hhmm: string) => {
    let m = timeToMinutes(hhmm);
    if (m < wakeMin) m += 1440;
    return Math.max(0, Math.min(100, ((m - wakeMin) / span) * 100));
  };

  let normNow = currentMinutes;
  if (normNow < wakeMin && normNow + 1440 <= bedMin + 120) normNow += 1440;
  const nowPct = Math.max(0, Math.min(100, ((normNow - wakeMin) / span) * 100));
  const minsToBed = Math.max(0, bedMin - normNow);
  const hrsLeft = Math.floor(minsToBed / 60);
  const remMinLeft = minsToBed % 60;

  // Kleitman 90-min Ultradian Cycle calculation since wake
  const awakeMins = Math.max(0, normNow - wakeMin);
  const cyclePos = awakeMins % 110; // 90m peak + 20m recovery trough
  const isPeakFocus = cyclePos < 90;

  // Timestamp-accurate 1-tap Ultradian Focus Sprint (90m or 25m)
  const [sprintMode, setSprintMode] = useState<90 | 25>(90);
  const [sprintEndAt, setSprintEndAt] = useState<number | null>(null);
  const [sprintLeftSec, setSprintLeftSec] = useState<number>(0);

  useEffect(() => {
    if (!sprintEndAt) {
      setSprintLeftSec(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((sprintEndAt - Date.now()) / 1000));
      setSprintLeftSec(left);
      if (left <= 0) {
        setSprintEndAt(null);
        haptic('success');
        playTimerChime('rest_done');
      }
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [sprintEndAt]);

  const toggleSprint = () => {
    haptic('tap');
    if (sprintEndAt) {
      setSprintEndAt(null);
    } else {
      setSprintEndAt(Date.now() + sprintMode * 60 * 1000);
    }
  };

  const nodes = [
    { label: 'Breakfast', time: schedule.mealTimes.Breakfast, color: '#FB923C' },
    { label: 'Lunch', time: schedule.mealTimes.Lunch, color: '#FB923C' },
    { label: 'Caffeine Cutoff', time: schedule.caffeineCutoff, color: '#38BDF8' },
    { label: 'Gym', time: schedule.gymStart, color: '#C8F135' },
    { label: 'Dinner', time: schedule.mealTimes.Dinner, color: '#FB923C' }
  ];

  const spMin = Math.floor(sprintLeftSec / 60);
  const spSec = sprintLeftSec % 60;

  return (
    <div className="card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold uppercase tracking-wider text-[11px] text-[var(--text-muted)]">
            Live Day Rhythm
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isPeakFocus ? 'bg-[#C8F135]/15 text-[var(--accent-text)]' : 'bg-[#38BDF8]/15 text-[#38BDF8]'
            }`}
            title="Kleitman 90-min Ultradian Basic Rest-Activity Cycle"
          >
            {isPeakFocus ? 'Peak Focus Window' : '20m Recovery Dip'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--accent-text)] font-semibold tabular-nums">
          {minsToBed > 0 ? `${hrsLeft}h ${remMinLeft}m to bedtime` : 'Wind-down time'}
        </span>
      </div>

      {/* Visual Timeline Track */}
      <div className="relative h-6 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-[var(--surface-muted)] relative overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#38BDF8] via-[#C8F135] to-[#A78BFA] opacity-75 transition-all duration-500"
            style={{ width: `${nowPct}%` }}
          />
        </div>

        {nodes.map((n) => (
          <div
            key={n.label}
            title={`${n.label} · ${n.time}`}
            className="absolute -translate-x-1/2 group"
            style={{ left: `${toPct(n.time)}%` }}
          >
            <div
              className="w-2.5 h-2.5 rounded-full border-2 border-[var(--surface)] transition-transform group-hover:scale-150"
              style={{ backgroundColor: n.color }}
            />
          </div>
        ))}

        <div
          className="absolute -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${nowPct}%` }}
        >
          <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#050507] shadow-[0_0_10px_#C8F135]" />
        </div>
      </div>

      {/* Bottom Row: Anchors + 1-Tap Ultradian Focus Sprint */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border)]">
        <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
          <span>Wake {schedule.wakeTime}</span>
          <span className="text-[var(--accent-text)]">Gym {schedule.gymStart}</span>
          <span className="text-[#A78BFA]">Bed {schedule.bedtime}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Brain className="w-3.5 h-3.5 text-[#38BDF8]" />
          <button
            onClick={() => {
              setSprintEndAt(null);
              setSprintMode(sprintMode === 90 ? 25 : 90);
            }}
            className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--surface-elevated)] border border-[var(--border)]"
            title="Switch between 90m Ultradian Deep Work and 25m Sprint"
          >
            {sprintMode}m
          </button>
          <button
            onClick={toggleSprint}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
              sprintEndAt ? 'bg-amber-500 text-black' : 'bg-[#38BDF8]/15 text-[#38BDF8]'
            }`}
          >
            {sprintEndAt ? (
              <>
                <Pause className="w-3 h-3" /> {String(spMin).padStart(2, '0')}:{String(spSec).padStart(2, '0')}
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" /> Focus Sprint
              </>
            )}
          </button>
          {sprintEndAt && (
            <button
              onClick={() => setSprintEndAt(null)}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label="Reset sprint"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
