import React, { useState } from 'react';
import { AppState, PageId } from '../types';
import { PlannedMeal, WEEKLY_DIET_PLAN } from '../data/weeklyDietPlan';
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
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Scale,
  Play,
  Utensils,
  Plus,
  Sunrise,
  Dumbbell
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
    hour < 5 ? 'Early Hours' : hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const dayOfWeek = (now.getDay() + 6) % 7;
  const todayPlan = state.workoutPlan[dayOfWeek] ?? state.workoutPlan[0];
  const todayDiet = WEEKLY_DIET_PLAN[dayOfWeek] ?? WEEKLY_DIET_PLAN[0];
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

  const [weightInput, setWeightInput] = useState<string>(
    String(todayMetric?.weightKg ?? state.profile.weightKg)
  );
  const clockedWake = state.wakeClockInByDate?.[today];
  const [editingWake, setEditingWake] = useState(!clockedWake);
  const [wakeInput, setWakeInput] = useState<string>(
    clockedWake ?? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  );
  const dynSchedule = generateDynamicScheduleForWakeTime(clockedWake ?? state.profile.wakeTime, state.profile);

  const currentMin = now.getHours() * 60 + now.getMinutes();
  const nextMeal =
    todayDiet.meals.find((m) => {
      const logged = (state.nutritionLogs[today]?.meals[m.slot]?.length ?? 0) > 0;
      const mMin = timeToMinutes(dynSchedule.mealTimes[m.slot] ?? m.time);
      return !logged && mMin >= currentMin - 60;
    }) ?? todayDiet.meals[0];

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
    <div className="space-y-5">
      {/* Focused Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C8F135]">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight mt-0.5">
            {greeting}, {state.profile.name}
          </h1>
        </div>

        {/* Compact Clock-In Status / Controls */}
        {clockedWake && !editingWake ? (
          <button
            onClick={() => setEditingWake(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)] border border-[var(--border)] px-3.5 py-2 text-xs self-start sm:self-auto hover:border-[#C8F135]/40"
          >
            <Sunrise className="w-3.5 h-3.5 text-[#C8F135]" />
            <span className="font-mono font-semibold">Woke {clockedWake}</span>
            <span className="text-[var(--text-muted)]">· Gym {dynSchedule.gymStart} · Bed {dynSchedule.bedtime}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[var(--surface)] border border-[#C8F135]/40 p-2 self-start sm:self-auto">
            <Sunrise className="w-4 h-4 text-[#C8F135] ml-1" />
            <button
              onClick={() => {
                setWakeInput('03:00');
                onClockInWake('03:00');
                setEditingWake(false);
              }}
              className="rounded-lg bg-[var(--surface-elevated)] px-2.5 py-1 text-[11px] font-mono font-semibold"
            >
              03:00
            </button>
            <button
              onClick={() => {
                const nowStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                setWakeInput(nowStr);
                onClockInWake(nowStr);
                setEditingWake(false);
              }}
              className="rounded-lg bg-[var(--surface-elevated)] px-2.5 py-1 text-[11px] font-semibold"
            >
              Now
            </button>
            <input
              type="time"
              value={wakeInput}
              onChange={(e) => setWakeInput(e.target.value)}
              className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1 text-xs font-mono"
              aria-label="Wake up time"
            />
            <button
              onClick={() => {
                onClockInWake(wakeInput);
                setEditingWake(false);
              }}
              className="rounded-lg bg-[#C8F135] text-black font-bold px-3 py-1 text-xs"
            >
              Clock In
            </button>
          </div>
        )}
      </div>

      {/* Low Recovery Warning (only when needed) */}
      {readiness.label === 'Low Recovery' && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 flex items-center gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            <strong className="text-rose-300">Low Recovery ({readiness.score}/100): </strong>
            <span className="text-[var(--text-muted)]">{readiness.recommendation}</span>
          </span>
        </div>
      )}

      {/* Hero: 4 Rings + Right-Now Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 card p-5">
          <ActivityRings
            rings={[
              {
                label: 'Training',
                valueText: todayWorkoutDone ? 'Done' : todayPlan.isRecoveryDay ? 'Recovery' : 'Pending',
                percent: trainingPercent,
                color: '#C8F135'
              },
              {
                label: 'Steps',
                valueText: `${todaySteps.toLocaleString()} / ${state.profile.dailyStepTarget.toLocaleString()}`,
                percent: movementPercent,
                color: '#38BDF8'
              },
              {
                label: 'Nutrition',
                valueText: `${todayNutrition.protein}g P · ${todayNutrition.kcal}`,
                percent: nutritionPercent,
                color: '#FB923C'
              },
              {
                label: 'Sleep',
                valueText: `${readiness.totalSleepHours}h · ${readiness.score}/100`,
                percent: sleepPercent,
                color: '#A78BFA'
              }
            ]}
          />
        </div>

        {/* Single Clear Focus Card */}
        <div className="lg:col-span-5 card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                Today’s Insight
              </span>
              <span className="text-xs font-mono font-semibold text-[#C8F135]">
                Readiness {readiness.score}/100
              </span>
            </div>
            <p className="text-sm font-medium leading-relaxed">{readiness.recommendation}</p>
            <div className="text-xs text-[var(--text-muted)] tabular-nums pt-1">
              Weight: <strong className="text-[var(--text)]">{latestWeight?.weightKg ?? state.profile.weightKg} kg</strong>
              {latestWeight ? ` (7d avg ${latestWeight.avg7} kg)` : ''} · Caffeine cutoff <strong className="text-[var(--text)]">{dynSchedule.caffeineCutoff}</strong>
            </div>
          </div>

          <div className="card-elevated p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#C8F135]">
                Next Meal · {dynSchedule.mealTimes[nextMeal.slot] ?? nextMeal.time}
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">{nextMeal.title}</div>
            </div>
            <button
              onClick={() => onApplyPlannedMeal(today, nextMeal)}
              className="rounded-lg bg-[#C8F135] text-black font-bold px-3 py-1.5 text-xs shrink-0"
            >
              + Log
            </button>
          </div>
        </div>
      </div>

      {/* Hands-On Quick Log Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#38BDF8]" />
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-16 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1 text-xs font-mono tabular-nums"
              aria-label="Weight in kg"
            />
            <span className="text-xs text-[var(--text-muted)]">kg</span>
          </div>
          <button
            onClick={() => {
              const v = parseFloat(weightInput);
              if (v > 30 && v < 250) onQuickLogWeight(v);
            }}
            className="rounded-lg bg-[var(--surface-elevated)] hover:bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-bold px-3 py-1.5"
          >
            Log
          </button>
        </div>

        <div className="card px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <Footprints className="w-4 h-4 text-[#C8F135]" />
            <span className="font-mono font-bold tabular-nums">{todaySteps.toLocaleString()}</span>
            <span className="text-[var(--text-muted)]">steps</span>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => onQuickAddSteps(1000)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold px-2.5 py-1">+1k</button>
            <button onClick={() => onQuickAddSteps(2500)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold px-2.5 py-1">+2.5k</button>
          </div>
        </div>

        <div className="card px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <Droplets className="w-4 h-4 text-[#38BDF8]" />
            <span className="font-mono font-bold tabular-nums">{todayWater.toFixed(2)}</span>
            <span className="text-[var(--text-muted)]">/ {targets.waterLiters} L</span>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => onQuickAddWater(0.25)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold px-2.5 py-1">+250</button>
            <button onClick={() => onQuickAddWater(0.5)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold px-2.5 py-1">+500</button>
          </div>
        </div>
      </div>

      {/* Today's 2 Core Action Cards: Workout + Diet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Today's Workout */}
        <div className="card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#C8F135]">
                <Dumbbell className="w-3.5 h-3.5" /> Today’s Workout · {dynSchedule.gymStart}
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">~{todayPlan.estimatedDurationMin} min</span>
            </div>
            <h2 className="text-lg font-bold leading-snug">{todayPlan.title}</h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{todayPlan.cardioPrescription}</p>
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-[var(--border)]">
            {state.activeSession ? (
              <button
                onClick={() => onNavigate('active-workout')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 text-black font-bold py-2.5 text-sm"
              >
                <Play className="w-4 h-4 fill-current" /> Resume Active Session
              </button>
            ) : (
              <button
                onClick={() => onStartWorkout(dayOfWeek)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold py-2.5 text-sm"
              >
                <Play className="w-4 h-4 fill-current" /> {todayWorkoutDone ? 'Train Again' : 'Start Workout'}
              </button>
            )}
            <button
              onClick={() => onNavigate('workout-planner')}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3.5 py-2.5 text-xs font-semibold"
            >
              Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FB923C]">
              <Utensils className="w-3.5 h-3.5" /> Today’s Meals
            </span>
            <button
              onClick={() => onNavigate('diet-planner')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
              <span className="tabular-nums">{todayNutrition.kcal}/{targets.calorieTarget} kcal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            {todayDiet.meals.map((meal) => {
              const slotLogged = (state.nutritionLogs[today]?.meals[meal.slot]?.length ?? 0) > 0;
              return (
                <div
                  key={meal.slot}
                  className="card-elevated px-3 py-2 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[#38BDF8] shrink-0">
                      {dynSchedule.mealTimes[meal.slot] ?? meal.time}
                    </span>
                    <span className="text-xs font-medium truncate">{meal.title}</span>
                  </div>
                  <button
                    onClick={() => onApplyPlannedMeal(today, meal)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold shrink-0 inline-flex items-center gap-1 ${
                      slotLogged
                        ? 'bg-[#C8F135]/15 text-[#C8F135]'
                        : 'bg-[var(--surface)] border border-[var(--border)] hover:border-[#C8F135]/50'
                    }`}
                  >
                    {slotLogged ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {slotLogged ? 'Done' : 'Log'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
