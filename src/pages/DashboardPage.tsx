import React, { useState } from 'react';
import { AppState, PageId } from '../types';
import { EXERCISES } from '../data/exercises';
import { WEEKLY_DIET_PLAN, PlannedMeal } from '../data/weeklyDietPlan';
import {
  calculateNutritionTargets,
  calculateReadiness,
  computeWeightSeries,
  generateDynamicScheduleForWakeTime,
  sumNutritionDay,
  timeToMinutes
} from '../utils/calculations';
import { getTodayISO } from '../data/defaultData';
import { ActivityRings } from '../components/ActivityRings';
import {
  Flame,
  Footprints,
  Moon,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Scale,
  Play,
  SlidersHorizontal,
  Zap,
  Utensils,
  Plus,
  Sunrise
} from 'lucide-react';

interface Props {
  state: AppState;
  onNavigate: (page: PageId) => void;
  onStartWorkout: (dayIndex: number) => void;
  onQuickLogWeight: (weightKg: number) => void;
  onQuickAddSteps: (delta: number) => void;
  onQuickAddWater: (deltaLiters: number) => void;
  onApplyPlannedMeal: (date: string, meal: PlannedMeal) => void;
  onClockInWake: (wakeHHMM: string) => void;
}

export const DashboardPage: React.FC<Props> = ({
  state,
  onNavigate,
  onStartWorkout,
  onQuickLogWeight,
  onQuickAddSteps,
  onQuickAddWater,
  onApplyPlannedMeal,
  onClockInWake
}) => {
  const today = getTodayISO();
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 5 ? 'Early Spiritual Hours' : hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const dayOfWeek = (now.getDay() + 6) % 7;
  const todayPlan = state.workoutPlan[dayOfWeek] ?? state.workoutPlan[0];
  const todayWorkoutDone = state.workoutSessions.some(
    (s) => s.date === today && s.status === 'completed'
  );

  const targets = calculateNutritionTargets(state.profile);
  const todayNutrition = sumNutritionDay(state.nutritionLogs[today]);
  const todayWater = state.nutritionLogs[today]?.waterLiters ?? 0;

  const todayMetric = state.bodyMetrics[today];
  const todaySteps = todayMetric?.steps ?? 0;
  const weightSeries = computeWeightSeries(state.bodyMetrics);
  const latestWeight = weightSeries[weightSeries.length - 1];

  const todaySleep = state.sleepLogs[today];
  const readiness = calculateReadiness(todaySleep);

  const routineBlocks = state.routineBlocksByDate[today] ?? [];
  const currentMin = now.getHours() * 60 + now.getMinutes();
  const nextBlock =
    routineBlocks.find((b) => !b.completed && timeToMinutes(b.endTime) > currentMin) ??
    routineBlocks[0];

  const [weightInput, setWeightInput] = useState<string>(
    String(todayMetric?.weightKg ?? state.profile.weightKg)
  );
  const clockedWake = state.wakeClockInByDate?.[today];
  const [wakeInput, setWakeInput] = useState<string>(
    clockedWake ?? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  );
  const dynSchedule = generateDynamicScheduleForWakeTime(clockedWake ?? state.profile.wakeTime, state.profile);

  const trainingPercent = todayWorkoutDone
    ? 100
    : state.activeSession
      ? 55
      : todayPlan.isRecoveryDay
        ? Math.min(100, Math.round((todaySteps / state.profile.dailyStepTarget) * 100))
        : 0;

  const movementPercent = Math.min(100, Math.round((todaySteps / state.profile.dailyStepTarget) * 100));
  const nutritionPercent =
    todayNutrition.kcal === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            (Math.min(1, todayNutrition.protein / targets.proteinGrams) * 0.6 +
              Math.min(1, todayNutrition.kcal / targets.calorieTarget) * 0.4) *
              100
          )
        );
  const sleepPercent = Math.min(100, Math.round((readiness.totalSleepHours / 7.5) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--border)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
            <span className="text-emerald-400 font-semibold uppercase tracking-wider">
              {now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
            <span>·</span>
            <span>{state.profile.weightKg} kg → {state.profile.targetWeightKg} kg</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight mt-0.5">
            {greeting}, {state.profile.name}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('profile-settings')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Baseline & Joints
          </button>
          {state.activeSession ? (
            <button
              onClick={() => onNavigate('active-workout')}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-4 py-2 text-xs sm:text-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-current" /> Resume Workout
            </button>
          ) : (
            <button
              onClick={() => onStartWorkout(dayOfWeek)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold px-4 py-2 text-xs sm:text-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              {todayPlan.isRecoveryDay ? 'Log Recovery' : `Start ${todayPlan.dayName}`}
            </button>
          )}
        </div>
      </div>

      {/* Daily Wake Clock-In MVP Hub */}
      <div className={`card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${!clockedWake ? 'border-[#C8F135]/50' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C8F135]/15 text-[#C8F135] flex items-center justify-center shrink-0">
            <Sunrise className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold flex flex-wrap items-center gap-2">
              <span>Daily Wake Clock-In</span>
              {clockedWake ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C8F135]/15 text-[#C8F135] font-mono">
                  Synced {clockedWake}
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-semibold">
                  Clock in to sync today
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
              Breakfast {dynSchedule.mealTimes.Breakfast} · Gym {dynSchedule.gymStart} · Dinner {dynSchedule.mealTimes.Dinner} · Bed {dynSchedule.bedtime}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setWakeInput('03:00');
              onClockInWake('03:00');
            }}
            className="rounded-lg bg-[var(--surface-elevated)] hover:bg-[var(--surface-muted)] border border-[var(--border)] px-2.5 py-1.5 text-[11px] font-mono font-semibold"
          >
            03:00
          </button>
          <button
            onClick={() => {
              const nowStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
              setWakeInput(nowStr);
              onClockInWake(nowStr);
            }}
            className="rounded-lg bg-[var(--surface-elevated)] hover:bg-[var(--surface-muted)] border border-[var(--border)] px-2.5 py-1.5 text-[11px] font-semibold"
          >
            Now
          </button>
          <input
            type="time"
            value={wakeInput}
            onChange={(e) => setWakeInput(e.target.value)}
            className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1.5 text-xs font-mono"
            aria-label="Wake up time"
          />
          <button
            onClick={() => onClockInWake(wakeInput)}
            className="rounded-lg bg-[#C8F135] hover:opacity-90 text-black font-bold px-3.5 py-1.5 text-xs"
          >
            {clockedWake ? 'Update' : 'Clock In'}
          </button>
        </div>
      </div>

      {/* Low Recovery Alert */}
      {readiness.label === 'Low Recovery' && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-semibold text-rose-300">Low Recovery ({readiness.score}/100 est.): </span>
            <span className="text-[var(--text-muted)]">{readiness.recommendation}</span>
          </div>
        </div>
      )}

      {/* Rings + Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold tracking-tight">Daily Activity Rings</h2>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">LIVE LOGS</span>
          </div>
          <ActivityRings
            rings={[
              {
                label: 'Training',
                valueText: todayWorkoutDone ? 'Completed' : todayPlan.isRecoveryDay ? 'Recovery' : 'Pending',
                percent: trainingPercent,
                color: '#C8F135'
              },
              {
                label: 'Movement',
                valueText: `${todaySteps.toLocaleString()} / ${state.profile.dailyStepTarget.toLocaleString()}`,
                percent: movementPercent,
                color: '#38BDF8'
              },
              {
                label: 'Nutrition',
                valueText: `${todayNutrition.protein}g P · ${todayNutrition.kcal} kcal`,
                percent: nutritionPercent,
                color: '#FB923C'
              },
              {
                label: 'Sleep & Rec',
                valueText: `${readiness.totalSleepHours}h · ${readiness.score}/100`,
                percent: sleepPercent,
                color: '#A78BFA'
              }
            ]}
          />
        </div>

        <div className="lg:col-span-5 card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Readiness & Joint Guard</h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  readiness.label === 'Optimal'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : readiness.label === 'Moderate'
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {readiness.label} · {readiness.score}/100
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-2.5 leading-relaxed">
              {readiness.recommendation}
            </p>
            <div className="mt-3 flex gap-2 text-[11px]">
              <span className="px-2 py-1 rounded-md bg-[var(--surface-elevated)] border border-[var(--border)]">
                Knee Pain: <strong className="tabular-nums">{state.profile.kneePainLevel}/10</strong>
              </span>
              <span className="px-2 py-1 rounded-md bg-[var(--surface-elevated)] border border-[var(--border)]">
                Elbow Pain: <strong className="tabular-nums">{state.profile.elbowPainLevel}/10</strong>
              </span>
            </div>
          </div>

          {nextBlock && (
            <div className="card-elevated p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-blue-400 font-semibold">
                  <Clock className="w-3.5 h-3.5" /> {nextBlock.startTime}–{nextBlock.endTime}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{nextBlock.title}</div>
              </div>
              <button
                onClick={() => onNavigate('sleep-recovery')}
                className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)]"
                aria-label="Open Sleep & Recovery"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Today's Complete Training Blueprint */}
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Zap className="w-3.5 h-3.5" /> TODAY’S TRAINING BLUEPRINT ({todayPlan.dayName.toUpperCase()})
            </div>
            <h2 className="text-lg font-bold mt-0.5">{todayPlan.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('workout-planner')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] hover:bg-[var(--surface-muted)]"
            >
              Full Week Plan
            </button>
            <button
              onClick={() => onStartWorkout(dayOfWeek)}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950"
            >
              Start Session
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {todayPlan.blocks.map((block) => (
            <div key={block.id} className="card-elevated p-3.5 space-y-2">
              <div className="text-xs font-semibold text-[var(--text)]">{block.title}</div>
              <ul className="space-y-1">
                {block.exercises.map((item) => {
                  const ex = EXERCISES.find((e) => e.id === item.exerciseId);
                  return (
                    <li key={item.exerciseId} className="text-xs text-[var(--text-muted)] flex justify-between gap-2">
                      <span className="truncate">{ex?.name ?? item.exerciseId}</span>
                      <span className="font-mono shrink-0 tabular-nums text-[var(--text)]">
                        {item.sets}×{item.repRange[0] === item.repRange[1] ? `${item.repRange[0]}s` : `${item.repRange[0]}-${item.repRange[1]}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <span><strong className="text-amber-400">HIIT / Cardio:</strong> {todayPlan.cardioPrescription}</span>
          {todayWorkoutDone && (
            <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed Today
            </span>
          )}
        </div>
      </div>

      {/* Today's Indian Vegetarian Meal Plan Preview */}
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Utensils className="w-3.5 h-3.5" /> TODAY’S DIET PLAN ({(WEEKLY_DIET_PLAN[dayOfWeek] ?? WEEKLY_DIET_PLAN[0]).dayName.toUpperCase()})
            </div>
            <h2 className="text-base font-bold mt-0.5">{(WEEKLY_DIET_PLAN[dayOfWeek] ?? WEEKLY_DIET_PLAN[0]).theme}</h2>
          </div>
          <button
            onClick={() => onNavigate('diet-planner')}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] hover:bg-[var(--surface-muted)]"
          >
            Open 7-Day Diet Plan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {(WEEKLY_DIET_PLAN[dayOfWeek] ?? WEEKLY_DIET_PLAN[0]).meals.map((meal) => {
            const slotLogged = (state.nutritionLogs[today]?.meals[meal.slot]?.length ?? 0) > 0;
            return (
              <div key={meal.slot} className="card-elevated p-3 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-blue-400 font-semibold">{dynSchedule.mealTimes[meal.slot] ?? meal.time}</span>
                    <span className="text-[var(--text-muted)] uppercase">{meal.slot}</span>
                  </div>
                  <div className="text-xs font-semibold mt-1 line-clamp-2">{meal.title}</div>
                </div>
                <button
                  onClick={() => onApplyPlannedMeal(today, meal)}
                  className={`w-full rounded-lg py-1.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                    slotLogged
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-[var(--surface)] hover:bg-emerald-500 hover:text-slate-950 border border-[var(--border)]'
                  }`}
                >
                  {slotLogged ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  {slotLogged ? 'Logged' : 'Log Meal'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Compact Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button onClick={() => onNavigate('diet-planner')} className="card p-4 text-left hover:border-amber-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Calories</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums">
            {todayNutrition.kcal} <span className="text-xs font-normal text-[var(--text-muted)]">/ {targets.calorieTarget}</span>
          </div>
          <div className="text-xs text-amber-400 mt-0.5 tabular-nums">{todayNutrition.protein}g / {targets.proteinGrams}g protein</div>
        </button>

        <button onClick={() => onNavigate('analytics')} className="card p-4 text-left hover:border-blue-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Weight (7d Avg)</span>
            <Scale className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums">
            {latestWeight ? `${latestWeight.weightKg} kg` : `${state.profile.weightKg} kg`}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
            7d avg: {latestWeight ? `${latestWeight.avg7} kg` : '—'}
          </div>
        </button>

        <button onClick={() => onNavigate('analytics')} className="card p-4 text-left hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Daily Steps</span>
            <Footprints className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums">
            {todaySteps.toLocaleString()} <span className="text-xs font-normal text-[var(--text-muted)]">/ {state.profile.dailyStepTarget.toLocaleString()}</span>
          </div>
          <div className="text-xs text-emerald-400 mt-0.5">{movementPercent}% of daily goal</div>
        </button>

        <button onClick={() => onNavigate('sleep-recovery')} className="card p-4 text-left hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Split Sleep</span>
            <Moon className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums">{readiness.totalSleepHours}h</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">Est. debt: {readiness.sleepDebtHours}h</div>
        </button>
      </div>

      {/* Quick Daily Check-In */}
      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="card-elevated px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-400" />
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-20 rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 py-1 text-xs font-mono tabular-nums"
              />
              <span className="text-xs text-[var(--text-muted)]">kg</span>
            </div>
            <button
              onClick={() => {
                const v = parseFloat(weightInput);
                if (v > 30 && v < 250) onQuickLogWeight(v);
              }}
              className="rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 text-xs font-semibold px-3 py-1"
            >
              Log Weight
            </button>
          </div>

          <div className="card-elevated px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Footprints className="w-4 h-4 text-emerald-400" />
              <span className="font-mono font-semibold tabular-nums">{todaySteps.toLocaleString()} steps</span>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => onQuickAddSteps(1000)} className="rounded bg-emerald-500/15 text-emerald-400 text-xs font-semibold px-2.5 py-1">+1k</button>
              <button onClick={() => onQuickAddSteps(2500)} className="rounded bg-emerald-500/15 text-emerald-400 text-xs font-semibold px-2.5 py-1">+2.5k</button>
            </div>
          </div>

          <div className="card-elevated px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span className="font-mono font-semibold tabular-nums">{todayWater.toFixed(2)} / {targets.waterLiters} L</span>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => onQuickAddWater(0.25)} className="rounded bg-cyan-500/15 text-cyan-400 text-xs font-semibold px-2.5 py-1">+250ml</button>
              <button onClick={() => onQuickAddWater(0.5)} className="rounded bg-cyan-500/15 text-cyan-400 text-xs font-semibold px-2.5 py-1">+500ml</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
