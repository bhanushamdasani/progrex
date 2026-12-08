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
  Footprints,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Droplets,
  Scale,
  Play,
  Sunrise,
  Dumbbell,
  Utensils,
  Moon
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
  onToggleBlock: (blockId: string) => void;
}

export const DashboardPage: React.FC<Props> = ({
  state,
  onNavigate,
  onStartWorkout,
  onQuickLogWeight,
  onQuickAddSteps,
  onQuickAddWater,
  onApplyPlannedMeal,
  onClockInWake,
  onToggleBlock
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

  // Use today's synced routine blocks sorted chronologically
  const flowBlocks = [...(state.routineBlocksByDate[today] ?? dynSchedule.blocks)].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  const currentMin = now.getHours() * 60 + now.getMinutes();

  // Helper to check if a routine block is automatically completed via actual logs
  const isBlockAutoDone = (title: string, category: string, manualDone: boolean) => {
    if (manualDone) return true;
    if (category === 'gym' && todayWorkoutDone) return true;
    const t = title.toLowerCase();
    if (t.includes('breakfast') && (state.nutritionLogs[today]?.meals.Breakfast?.length ?? 0) > 0) return true;
    if (t.includes('lunch') && (state.nutritionLogs[today]?.meals.Lunch?.length ?? 0) > 0) return true;
    if (t.includes('pre-workout') && (state.nutritionLogs[today]?.meals['Pre-Workout']?.length ?? 0) > 0) return true;
    if (t.includes('post-workout') && (state.nutritionLogs[today]?.meals['Post-Workout']?.length ?? 0) > 0) return true;
    if (t.includes('dinner') && (state.nutritionLogs[today]?.meals.Dinner?.length ?? 0) > 0) return true;
    return false;
  };

  // Find the first uncompleted block that isn't far in the past (or first uncompleted overall)
  const upNextId =
    flowBlocks.find((b) => !isBlockAutoDone(b.title, b.category, b.completed) && timeToMinutes(b.endTime) >= currentMin)?.id ??
    flowBlocks.find((b) => !isBlockAutoDone(b.title, b.category, b.completed))?.id;

  const doneCount = flowBlocks.filter((b) => isBlockAutoDone(b.title, b.category, b.completed)).length;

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

  const getMatchingMealForBlock = (title: string): PlannedMeal | undefined => {
    const t = title.toLowerCase();
    if (t.includes('breakfast')) return todayDiet.meals.find((m) => m.slot === 'Breakfast');
    if (t.includes('lunch')) return todayDiet.meals.find((m) => m.slot === 'Lunch');
    if (t.includes('pre-workout')) return todayDiet.meals.find((m) => m.slot === 'Pre-Workout');
    if (t.includes('post-workout')) return todayDiet.meals.find((m) => m.slot === 'Post-Workout');
    if (t.includes('dinner')) return todayDiet.meals.find((m) => m.slot === 'Dinner');
    return undefined;
  };

  return (
    <div className="space-y-5">
      {/* Header + Wake Clock-In */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C8F135]">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight mt-0.5">
            {greeting}, {state.profile.name}
          </h1>
        </div>

        {clockedWake && !editingWake ? (
          <button
            onClick={() => setEditingWake(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)] border border-[var(--border)] px-3.5 py-2 text-xs self-start sm:self-auto hover:border-[#C8F135]/40"
          >
            <Sunrise className="w-3.5 h-3.5 text-[#C8F135]" />
            <span className="font-mono font-semibold">Woke {clockedWake}</span>
            <span className="text-[var(--text-muted)]">· Tap to adjust</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[var(--surface)] border border-[#C8F135]/50 p-2 self-start sm:self-auto">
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

      {readiness.label === 'Low Recovery' && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 flex items-center gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            <strong className="text-rose-300">Low Recovery ({readiness.score}/100): </strong>
            <span className="text-[var(--text-muted)]">{readiness.recommendation}</span>
          </span>
        </div>
      )}

      {/* Rings + Quick Daily Logs */}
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

        {/* Hands-On Quick Log Stack */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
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
              <span className="text-xs text-[var(--text-muted)]">
                kg {latestWeight ? `(7d: ${latestWeight.avg7})` : ''}
              </span>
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
      </div>

      {/* STRUCTURED / THINGS-INSPIRED TODAY'S FLOW TO-DO TIMELINE */}
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div>
            <h2 className="text-base font-bold">Today’s Flow — What’s Next</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {doneCount} of {flowBlocks.length} completed · Caffeine cutoff {dynSchedule.caffeineCutoff} · Bedtime {dynSchedule.bedtime}
            </p>
          </div>
          <div className="h-2 w-28 rounded-full bg-[var(--surface-muted)] overflow-hidden">
            <div
              className="h-full bg-[#C8F135] transition-all duration-300"
              style={{ width: `${flowBlocks.length ? Math.round((doneCount / flowBlocks.length) * 100) : 0}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {flowBlocks.map((block) => {
            const done = isBlockAutoDone(block.title, block.category, block.completed);
            const isUpNext = block.id === upNextId;
            const mealMatch = getMatchingMealForBlock(block.title);
            const isGym = block.category === 'gym';

            return (
              <div
                key={block.id}
                className={`rounded-xl px-3.5 py-3 border transition-all flex items-center justify-between gap-3 ${
                  isUpNext
                    ? 'bg-[var(--surface-elevated)] border-l-4 border-l-[#C8F135] border-[var(--border)]'
                    : done
                      ? 'bg-[var(--surface-elevated)]/35 border-transparent opacity-55'
                      : 'bg-[var(--surface-elevated)] border-[var(--border)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleBlock(block.id)}
                    className={`shrink-0 ${done ? 'text-[#C8F135]' : 'text-[var(--text-muted)] hover:text-[#C8F135]'}`}
                    aria-label={`Mark ${block.title} done`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#38BDF8] tabular-nums">
                        {block.startTime}
                      </span>
                      {isUpNext && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C8F135] text-black">
                          Up Next
                        </span>
                      )}
                      {isGym && <Dumbbell className="w-3.5 h-3.5 text-[#C8F135]" />}
                      {mealMatch && <Utensils className="w-3.5 h-3.5 text-[#FB923C]" />}
                      {block.category === 'sleep' && <Moon className="w-3.5 h-3.5 text-[#A78BFA]" />}
                    </div>
                    <div className={`text-sm font-semibold truncate mt-0.5 ${done ? 'line-through' : ''}`}>
                      {mealMatch ? `${mealMatch.slot}: ${mealMatch.title}` : isGym ? todayPlan.title : block.title}
                    </div>
                  </div>
                </div>

                {/* Direct 1-Tap Action Button Right on the Row */}
                <div className="shrink-0">
                  {isGym && !done && (
                    <button
                      onClick={() => (state.activeSession ? onNavigate('active-workout') : onStartWorkout(dayOfWeek))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8F135] text-black font-bold px-3 py-1.5 text-xs"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> {state.activeSession ? 'Resume' : 'Start'}
                    </button>
                  )}
                  {mealMatch && !done && (
                    <button
                      onClick={() => onApplyPlannedMeal(today, mealMatch)}
                      className="rounded-lg bg-[#FB923C]/15 hover:bg-[#FB923C]/25 text-[#FB923C] font-bold px-3 py-1.5 text-xs"
                    >
                      + Log Meal
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Final Bedtime Anchor */}
          <div className="rounded-xl px-3.5 py-2.5 bg-[var(--surface-elevated)]/50 border border-[var(--border)] flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <Moon className="w-4 h-4 text-[#A78BFA] shrink-0" />
            <span className="font-mono font-bold text-[var(--text)]">{dynSchedule.bedtime}</span>
            <span>Target Lights Out · Protect 7+ hrs recovery sleep</span>
          </div>
        </div>
      </div>
    </div>
  );
};
