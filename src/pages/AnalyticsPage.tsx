import React, { useMemo, useState } from 'react';
import { AppState, BodyMetricLog } from '../types';
import {
  calculateNutritionTargets,
  computeWeightSeries,
  generateWeeklyReview
} from '../utils/calculations';
import { getTodayISO } from '../data/defaultData';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Award, TrendingDown, Ruler, CheckCircle2 } from 'lucide-react';

interface Props {
  state: AppState;
  onSaveMetric: (metric: BodyMetricLog) => void;
}

type RangeKey = '7d' | '30d' | '90d' | '6m' | '1y';

export const AnalyticsPage: React.FC<Props> = ({ state, onSaveMetric }) => {
  const today = getTodayISO();
  const [range, setRange] = useState<RangeKey>('30d');
  const existing = state.bodyMetrics[today] ?? {
    date: today,
    weightKg: state.profile.weightKg,
    steps: 0
  };

  const [weight, setWeight] = useState(existing.weightKg);
  const [steps, setSteps] = useState(existing.steps);
  const [waist, setWaist] = useState<string>(existing.waistCm ? String(existing.waistCm) : '');
  const [hip, setHip] = useState<string>(existing.hipCm ? String(existing.hipCm) : '');
  const [chest, setChest] = useState<string>(existing.chestCm ? String(existing.chestCm) : '');
  const [thigh, setThigh] = useState<string>(existing.thighCm ? String(existing.thighCm) : '');
  const [arm, setArm] = useState<string>(existing.armCm ? String(existing.armCm) : '');
  const [saved, setSaved] = useState(false);

  const series = useMemo(() => {
    const full = computeWeightSeries(state.bodyMetrics);
    const daysMap: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90, '6m': 180, '1y': 365 };
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysMap[range]);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return full.filter((d) => d.date >= cutoffIso);
  }, [state.bodyMetrics, range]);

  const targets = calculateNutritionTargets(state.profile);
  const weeklyReview = generateWeeklyReview(
    state.bodyMetrics,
    state.workoutSessions,
    state.nutritionLogs,
    state.sleepLogs,
    targets
  );

  const completedWorkouts = state.workoutSessions.filter((s) => s.status === 'completed').length;
  const nutritionDaysLogged = Object.keys(state.nutritionLogs).length;
  const sleepDaysLogged = Object.keys(state.sleepLogs).length;

  const badges = [
    { name: 'First Session Logged', earned: completedWorkouts >= 1, desc: 'Completed 1 structured workout' },
    { name: 'Consistency Builder', earned: completedWorkouts >= 5, desc: 'Completed 5 workouts without burnout' },
    { name: 'Nutrition Tracker', earned: nutritionDaysLogged >= 3, desc: 'Tracked vegetarian macros for 3+ days' },
    { name: 'Sleep Guardian', earned: sleepDaysLogged >= 3, desc: 'Monitored split sleep & joint readiness' }
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMetric({
      date: today,
      weightKg: weight,
      steps,
      waistCm: waist ? Number(waist) : undefined,
      hipCm: hip ? Number(hip) : undefined,
      chestCm: chest ? Number(chest) : undefined,
      thighCm: thigh ? Number(thigh) : undefined,
      armCm: arm ? Number(arm) : undefined
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Progress Analytics & Body Transformation</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Trend-based 7-day moving average weight, circumferences, and consistency milestones.
        </p>
      </div>

      {/* Intelligent Weekly Review */}
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex items-start gap-3">
        <TrendingDown className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <div className="font-semibold text-emerald-300">Data-Driven Weekly Review</div>
          <p className="text-[var(--text-muted)] mt-0.5">{weeklyReview}</p>
        </div>
      </div>

      {/* Weight & 7d Moving Avg Chart */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-base">Weight & 7-Day Moving Average</h2>
          <div className="flex gap-1.5">
            {(['7d', '30d', '90d', '6m', '1y'] as RangeKey[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  range === r ? 'bg-blue-500 text-white' : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          {series.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#1F2937',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Line type="monotone" dataKey="weightKg" name="Daily Weight (kg)" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="avg7" name="7-Day Avg (kg)" stroke="#10B981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)]">
              Log your weight below to populate your trend chart.
            </div>
          )}
        </div>
      </div>

      {/* Log Weight & Body Measurements */}
      <form onSubmit={handleSave} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Ruler className="w-4 h-4 text-blue-400" /> Log Today’s Weight, Steps & Circumferences
          </h2>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <label className="text-[var(--text-muted)]">
            Weight (kg)
            <input type="number" step="0.1" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Daily Steps
            <input type="number" step="100" value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Waist (cm)
            <input type="number" step="0.1" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Hip (cm)
            <input type="number" step="0.1" value={hip} onChange={(e) => setHip(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Chest (cm)
            <input type="number" step="0.1" value={chest} onChange={(e) => setChest(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Thigh (cm)
            <input type="number" step="0.1" value={thigh} onChange={(e) => setThigh(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Arm (cm)
            <input type="number" step="0.1" value={arm} onChange={(e) => setArm(e.target.value)} placeholder="Optional" className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
        </div>

        <button type="submit" className="rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold px-5 py-2.5 text-sm">
          Save Measurements
        </button>
      </form>

      {/* Consistency Milestones (Never rewards extreme behaviour) */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5">
        <h2 className="font-semibold text-base flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-amber-400" /> Sustainable Consistency Milestones
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`rounded-xl p-3.5 border ${
                b.earned
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-[var(--surface-elevated)] border-[var(--border)] opacity-60'
              }`}
            >
              <div className="text-sm font-semibold">{b.name}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">{b.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
