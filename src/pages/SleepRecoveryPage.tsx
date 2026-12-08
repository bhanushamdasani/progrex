import React, { useEffect, useState } from 'react';
import { AppState, SleepRecoveryLog } from '../types';
import { calculateReadiness, generateDynamicScheduleForWakeTime } from '../utils/calculations';
import { getTodayISO } from '../data/defaultData';
import { Moon, ShieldAlert, CheckCircle2, Coffee } from 'lucide-react';

interface Props {
  state: AppState;
  onSaveSleep: (log: SleepRecoveryLog) => void;
}

export const SleepRecoveryPage: React.FC<Props> = ({ state, onSaveSleep }) => {
  const today = getTodayISO();
  const initial: SleepRecoveryLog = state.sleepLogs[today] ?? {
    date: today,
    bedtime: '22:00',
    wakeTime: '03:00',
    nightSleepHours: 5.0,
    morningSecondSleepHours: 2.0,
    napHours: 0,
    sleepQuality: 4,
    energyOnWaking: 4,
    muscleSoreness: 2,
    kneePain: state.profile.kneePainLevel,
    elbowPain: state.profile.elbowPainLevel,
    caffeineCutoffMet: true,
    notes: ''
  };

  const [form, setForm] = useState<SleepRecoveryLog>(initial);
  const [savedToast, setSavedToast] = useState(false);

  const clockedWake = state.wakeClockInByDate?.[today];
  const dynSchedule = generateDynamicScheduleForWakeTime(clockedWake ?? state.profile.wakeTime, state.profile);

  useEffect(() => {
    if (state.sleepLogs[today]) {
      setForm(state.sleepLogs[today]);
    }
  }, [state.sleepLogs[today]]);

  const readiness = calculateReadiness(form);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSleep(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Sleep & Recovery Engine</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Built for your 3:00 AM biphasic routine. Tracks total 24-hour sleep, estimated sleep debt, caffeine cutoff, and joint readiness.
        </p>
      </div>

      {/* Readiness Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Total 24h Sleep</div>
          <div className="text-3xl font-bold tabular-nums mt-1 text-violet-400">
            {readiness.totalSleepHours}h
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Est. Sleep Debt: <span className="font-semibold">{readiness.sleepDebtHours}h</span> (vs 7.5h target)
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Estimated Readiness</div>
          <div className="text-3xl font-bold tabular-nums mt-1 text-emerald-400">
            {readiness.score}/100
          </div>
          <div className="text-xs font-semibold mt-1">{readiness.label}</div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 flex flex-col justify-between">
          <div className="text-xs text-[var(--text-muted)]">Training Guidance</div>
          <p className="text-xs mt-1 leading-relaxed">{readiness.recommendation}</p>
          <p className="text-[10px] text-[var(--text-muted)] italic mt-2">{readiness.disclaimer}</p>
        </div>
      </div>

      {/* Split Sleep Form */}
      <form onSubmit={handleSave} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Moon className="w-4 h-4 text-violet-400" /> Log Today’s Split Sleep & Joint Check-In
          </h2>
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Nocturnal Sleep (hrs, e.g. 10 PM–3 AM)
            <input
              type="number"
              step="0.25"
              min={0}
              max={12}
              value={form.nightSleepHours}
              onChange={(e) => setForm({ ...form, nightSleepHours: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm tabular-nums text-[var(--text)]"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Morning Second Sleep (hrs, 6:00–7:30 AM)
            <input
              type="number"
              step="0.25"
              min={0}
              max={6}
              value={form.morningSecondSleepHours}
              onChange={(e) => setForm({ ...form, morningSecondSleepHours: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm tabular-nums text-[var(--text)]"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Afternoon Nap (hrs)
            <input
              type="number"
              step="0.25"
              min={0}
              max={4}
              value={form.napHours}
              onChange={(e) => setForm({ ...form, napHours: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm tabular-nums text-[var(--text)]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Sleep Quality (1–5): <strong className="text-[var(--text)]">{form.sleepQuality}</strong>
            <input type="range" min={1} max={5} value={form.sleepQuality} onChange={(e) => setForm({ ...form, sleepQuality: Number(e.target.value) })} className="w-full mt-2 accent-violet-500" />
          </label>
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Energy on Waking (1–5): <strong className="text-[var(--text)]">{form.energyOnWaking}</strong>
            <input type="range" min={1} max={5} value={form.energyOnWaking} onChange={(e) => setForm({ ...form, energyOnWaking: Number(e.target.value) })} className="w-full mt-2 accent-emerald-500" />
          </label>
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Muscle Soreness (1=Fresh, 5=Very Sore): <strong className="text-[var(--text)]">{form.muscleSoreness}</strong>
            <input type="range" min={1} max={5} value={form.muscleSoreness} onChange={(e) => setForm({ ...form, muscleSoreness: Number(e.target.value) })} className="w-full mt-2 accent-amber-500" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="inline-flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Knee Discomfort</span>
              <span className="font-mono font-semibold">{form.kneePain}/10</span>
            </div>
            <input type="range" min={0} max={10} value={form.kneePain} onChange={(e) => setForm({ ...form, kneePain: Number(e.target.value) })} className="w-full accent-amber-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="inline-flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Elbow Discomfort</span>
              <span className="font-mono font-semibold">{form.elbowPain}/10</span>
            </div>
            <input type="range" min={0} max={10} value={form.elbowPain} onChange={(e) => setForm({ ...form, elbowPain: Number(e.target.value) })} className="w-full accent-amber-500" />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.caffeineCutoffMet}
            onChange={(e) => setForm({ ...form, caffeineCutoffMet: e.target.checked })}
            className="accent-emerald-500"
          />
          <Coffee className="w-4 h-4 text-amber-400" />
          Avoided caffeine after {dynSchedule.caffeineCutoff} (Target Bedtime: {dynSchedule.bedtime} · Drake et al., 2013)
        </label>

        <button type="submit" className="rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold px-5 py-2.5 text-sm">
          Save Sleep &amp; Readiness Check-In
        </button>
      </form>
    </div>
  );
};
