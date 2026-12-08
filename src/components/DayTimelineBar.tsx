import React from 'react';
import { DynamicDayPlan, timeToMinutes } from '../utils/calculations';

interface Props {
  schedule: DynamicDayPlan;
  currentMinutes: number;
}

/**
 * Out-of-the-box visual 24h Circadian Day Bar:
 * Maps Wake -> Meals -> Gym -> Caffeine Cutoff -> Bedtime along a single glowing timeline
 * with a live "NOW" cursor so you see your entire day's rhythm at a glance.
 */
export const DayTimelineBar: React.FC<Props> = ({ schedule, currentMinutes }) => {
  const wakeMin = timeToMinutes(schedule.wakeTime);
  let bedMin = timeToMinutes(schedule.bedtime);
  if (bedMin <= wakeMin) bedMin += 1440; // Past midnight bedtime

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

  const nodes = [
    { label: 'Breakfast', time: schedule.mealTimes.Breakfast, color: '#FB923C' },
    { label: 'Lunch', time: schedule.mealTimes.Lunch, color: '#FB923C' },
    { label: 'Caffeine Cutoff', time: schedule.caffeineCutoff, color: '#38BDF8' },
    { label: 'Gym', time: schedule.gymStart, color: '#C8F135' },
    { label: 'Dinner', time: schedule.mealTimes.Dinner, color: '#FB923C' }
  ];

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-wider text-[11px] text-[var(--text-muted)]">
          Live Day Rhythm
        </span>
        <span className="font-mono text-[11px] text-[#C8F135] font-semibold tabular-nums">
          {minsToBed > 0 ? `${hrsLeft}h ${remMinLeft}m to bedtime` : 'Wind-down time'}
        </span>
      </div>

      {/* Visual Timeline Track */}
      <div className="relative h-7 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-[var(--surface-muted)] relative overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#38BDF8] via-[#C8F135] to-[#A78BFA] opacity-75 transition-all duration-500"
            style={{ width: `${nowPct}%` }}
          />
        </div>

        {/* Milestone Dots */}
        {nodes.map((n) => {
          const left = toPct(n.time);
          return (
            <div
              key={n.label}
              title={`${n.label} · ${n.time}`}
              className="absolute -translate-x-1/2 group"
              style={{ left: `${left}%` }}
            >
              <div
                className="w-2.5 h-2.5 rounded-full border-2 border-[var(--surface)] transition-transform group-hover:scale-150"
                style={{ backgroundColor: n.color }}
              />
            </div>
          );
        })}

        {/* Live NOW Cursor */}
        <div
          className="absolute -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${nowPct}%` }}
        >
          <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#050507] shadow-[0_0_10px_#C8F135]" />
        </div>
      </div>

      {/* Minimal Legend */}
      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
        <span>Wake {schedule.wakeTime}</span>
        <span className="text-[#C8F135]">Gym {schedule.gymStart}</span>
        <span className="text-[#A78BFA]">Bed {schedule.bedtime}</span>
      </div>
    </div>
  );
};
