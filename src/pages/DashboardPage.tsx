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
import { DayTimelineBar } from '../components/DayTimelineBar';
import {
  Footprints,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Droplets,
  Scale,
  Play,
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
  const [showCompleted, setShowCompleted] = useState(false);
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
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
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
            <Sunrise className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span className="font-mono font-semibold">Woke {clockedWake}</span>
            <span className="text-[var(--text-muted)]">· Tap to adjust</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[var(--surface)] border border-[#C8F135]/50 p-2 self-start sm:self-auto">
            <Sunrise className="w-4 h-4 text-[var(--accent-text)] ml-1" />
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
        <div className="lg:col-span-5 grid grid-rows-3 gap-3">
          <div className="card px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-20 text-center rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1 text-xs font-mono tabular-nums"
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
              <Footprints className="w-4 h-4 text-[var(--accent-text)]" />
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

      {/* MODERN "UP NEXT" HERO + CLEAN HAIRLINE CHECKLIST */}
      {(() => {
        const upNextBlock = flowBlocks.find((b) => b.id === upNextId);
        const upcomingBlocks = flowBlocks.filter(
          (b) => b.id !== upNextId && !isBlockAutoDone(b.title, b.category, b.completed)
        );
        const completedBlocks = flowBlocks.filter((b) =>
          isBlockAutoDone(b.title, b.category, b.completed)
        );

        const renderActionBtn = (block: typeof flowBlocks[number], primary = false) => {
          const mealMatch = getMatchingMealForBlock(block.title);
          const isGym = block.category === 'gym';
          if (isGym) {
            return (
              <button
                onClick={() => (state.activeSession ? onNavigate('active-workout') : onStartWorkout(dayOfWeek))}
                className={`inline-flex items-center gap-1.5 rounded-xl font-bold px-3.5 py-2 text-xs shrink-0 ${
                  primary ? 'bg-[#C8F135] text-black' : 'bg-[var(--surface-elevated)] text-[var(--accent-text)]'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" /> {state.activeSession ? 'Resume' : 'Start Gym'}
              </button>
            );
          }
          if (mealMatch) {
            return (
              <button
                onClick={() => onApplyPlannedMeal(today, mealMatch)}
                className={`rounded-xl font-bold px-3.5 py-2 text-xs shrink-0 ${
                  primary ? 'bg-[#C8F135] text-black' : 'bg-[var(--surface-elevated)] text-[#FB923C]'
                }`}
              >
                + Log Meal
              </button>
            );
          }
          return (
            <button
              onClick={() => onToggleBlock(block.id)}
              className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] font-semibold px-3 py-1.5 text-xs shrink-0"
            >
              Done
            </button>
          );
        };

        const getCleanTitle = (block: typeof flowBlocks[number]) => {
          const mealMatch = getMatchingMealForBlock(block.title);
          if (mealMatch) return `${mealMatch.slot} — ${mealMatch.title}`;
          if (block.category === 'gym') return todayPlan.title;
          return block.title;
        };

        const progressPct = flowBlocks.length > 0 ? Math.round((doneCount / flowBlocks.length) * 100) : 0;

        return (
          <div className="space-y-4">
            {/* LIVE 24H CIRCADIAN DAY BAR */}
            <DayTimelineBar schedule={dynSchedule} currentMinutes={currentMin} />

            {/* CLEAN, QUICK HANDS-ON TODAY TO-DO LIST */}
            <div className="card overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border)] space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold tracking-tight">Today’s To-Do</h2>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Tap the circle to check off, or use the quick button to log.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-bold text-[var(--accent-text)] tabular-nums">
                      {doneCount}/{flowBlocks.length}
                    </span>
                    {completedBlocks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowCompleted(!showCompleted)}
                        className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
                      >
                        {showCompleted ? 'Hide Done' : `Show Done (${completedBlocks.length})`}
                      </button>
                    )}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C8F135] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {[...(upNextBlock ? [upNextBlock] : []), ...upcomingBlocks].map((block, idx) => {
                  const isNext = idx === 0 && upNextBlock?.id === block.id;
                  const handleRowTap = () => {
                    if (block.category === 'gym') {
                      onNavigate(state.activeSession ? 'active-workout' : 'workout-planner');
                    } else if (block.category === 'meal') {
                      onNavigate('diet-planner');
                    } else if (block.category === 'sleep') {
                      onNavigate('sleep-recovery');
                    } else {
                      onToggleBlock(block.id);
                    }
                  };
                  return (
                    <div
                      key={block.id}
                      onClick={handleRowTap}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleRowTap();
                        }
                      }}
                      className={`px-4 sm:px-5 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isNext ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-elevated)]/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBlock(block.id);
                          }}
                          className={`shrink-0 ${
                            isNext
                              ? 'text-[var(--accent-text)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--accent-text)]'
                          }`}
                          aria-label={`Mark ${block.title} done`}
                        >
                          <Circle className="w-5 h-5" />
                        </button>
                        <span className="font-mono text-xs font-semibold text-[#38BDF8] w-11 shrink-0 tabular-nums">
                          {block.startTime}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {isNext && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#C8F135] text-black shrink-0">
                                Next
                              </span>
                            )}
                            <span className="text-sm font-medium truncate">{getCleanTitle(block)}</span>
                          </div>
                        </div>
                      </div>
                      <div onClick={(e) => e.stopPropagation()}>
                        {renderActionBtn(block, isNext)}
                      </div>
                    </div>
                  );
                })}

                {upcomingBlocks.length === 0 && !upNextBlock && (
                  <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    All tasks completed for today. Great work!
                  </div>
                )}

                {showCompleted &&
                  completedBlocks.map((block) => (
                    <div key={block.id} className="px-4 sm:px-5 py-2.5 flex items-center gap-3 opacity-55">
                      <button
                        type="button"
                        onClick={() => onToggleBlock(block.id)}
                        className="text-[var(--accent-text)] shrink-0"
                        aria-label={`Unmark ${block.title}`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <span className="font-mono text-xs w-11 shrink-0 tabular-nums">{block.startTime}</span>
                      <span className="text-xs line-through truncate">{getCleanTitle(block)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
