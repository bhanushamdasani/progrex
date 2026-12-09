import React, { useMemo, useState } from 'react';
import { AppState, PageId } from '../types';
import { PlannedMeal, WEEKLY_DIET_PLAN } from '../data/weeklyDietPlan';
import {
  calculateNutritionTargets,
  calculateReadiness,
  computeWeightSeries,
  getDailyInsight,
  getWakeSyncedSchedule,
  sumNutritionDay,
  WakeSyncedTask
} from '../utils/calculations';
import {
  getLogicalTodayISO,
  getScheduleOffsetForDate,
  setScheduleOffsetForDate
} from '../utils/storage';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { WakeAnchorBanner } from '../components/dashboard/WakeAnchorBanner';
import { HeroActionCard } from '../components/dashboard/HeroActionCard';
import { MacroGlanceCard } from '../components/dashboard/MacroGlanceCard';
import { SmartInsightCard } from '../components/dashboard/SmartInsightCard';
import { LifeTrendsStrip } from '../components/dashboard/LifeTrendsStrip';
import { TodayTodoList } from '../components/dashboard/TodayTodoList';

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
  onQuickAddWater,
  onApplyPlannedMeal,
  onClockInWake
}) => {
  const today = getLogicalTodayISO();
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

  const weightSeries = computeWeightSeries(state.bodyMetrics);
  const latestWeight = weightSeries[weightSeries.length - 1];

  const todaySleep = state.sleepLogs[today];
  const readiness = calculateReadiness(todaySleep);

  const clockedWake = state.wakeClockInByDate?.[today];
  const activeWake = clockedWake ?? state.profile.wakeTime ?? '07:15';
  const [offsetMinutes, setOffsetMinutes] = useState<number>(() => getScheduleOffsetForDate(today));
  const [manualDone, setManualDone] = useState<Record<string, boolean>>({});

  const tasks = useMemo(
    () => getWakeSyncedSchedule(activeWake, offsetMinutes, todayPlan.title),
    [activeWake, offsetMinutes, todayPlan.title]
  );

  const completedIds = useMemo(() => {
    const map: Record<string, boolean> = { ...manualDone };
    if (state.bodyMetrics[today]?.weightKg) map['ws-wake'] = true;
    if (todayWater >= 0.5) map['ws-hydration'] = true;
    if ((state.nutritionLogs[today]?.meals.Breakfast?.length ?? 0) > 0) map['ws-breakfast'] = true;
    if ((state.nutritionLogs[today]?.meals.Lunch?.length ?? 0) > 0) map['ws-lunch'] = true;
    if ((state.nutritionLogs[today]?.meals['Pre-Workout']?.length ?? 0) > 0) map['ws-preworkout'] = true;
    if (todayWorkoutDone) map['ws-workout'] = true;
    if ((state.nutritionLogs[today]?.meals.Dinner?.length ?? 0) > 0) map['ws-dinner'] = true;
    return map;
  }, [manualDone, state.bodyMetrics, state.nutritionLogs, today, todayWater, todayWorkoutDone]);

  const upNextTask = tasks.find((t) => !completedIds[t.id]);

  const handleToggleTask = (taskId: string) => {
    setManualDone((prev) => ({ ...prev, [taskId]: !completedIds[taskId] }));
  };

  const handleSnooze = () => {
    const next = offsetMinutes + 30;
    setOffsetMinutes(next);
    setScheduleOffsetForDate(today, next);
  };

  const handleQuickLog = (task: WakeSyncedTask) => {
    if (task.kind === 'meal' && task.mealSlot) {
      const match = todayDiet.meals.find((m) => m.slot === task.mealSlot);
      if (match) {
        onApplyPlannedMeal(today, match);
      }
      setManualDone((prev) => ({ ...prev, [task.id]: true }));
      return;
    }
    if (task.kind === 'workout') {
      if (state.activeSession) {
        onNavigate('active-workout');
      } else {
        onStartWorkout(dayOfWeek);
      }
      return;
    }
    if (task.kind === 'hydration') {
      onQuickAddWater(0.5);
      setManualDone((prev) => ({ ...prev, [task.id]: true }));
      return;
    }
    setManualDone((prev) => ({ ...prev, [task.id]: true }));
  };

  const handleOpenTask = (task: WakeSyncedTask) => {
    if (task.kind === 'meal') {
      onNavigate('diet-planner');
    } else if (task.kind === 'workout') {
      if (state.activeSession) {
        onNavigate('active-workout');
      } else {
        onStartWorkout(dayOfWeek);
      }
    } else if (task.kind === 'hydration') {
      onQuickAddWater(0.5);
    } else if (task.kind === 'bedtime') {
      onNavigate('sleep-recovery');
    } else {
      handleToggleTask(task.id);
    }
  };

  const insight = getDailyInsight({
    proteinLogged: todayNutrition.protein,
    proteinTarget: targets.proteinGrams,
    kcalLogged: todayNutrition.kcal,
    kcalTarget: targets.calorieTarget,
    workoutDone: todayWorkoutDone,
    readinessScore: readiness.score
  });

  const proteinPct = Math.min(100, Math.round((todayNutrition.protein / Math.max(1, targets.proteinGrams)) * 100));
  const streakDays = Math.max(1, Object.keys(state.wakeClockInByDate ?? {}).length);

  return (
    <div className="space-y-4">
      <DashboardHeader
        name={state.profile.name}
        greeting={greeting}
        dateLabel={now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
        streakDays={streakDays}
        onOpenSleep={() => onNavigate('sleep-recovery')}
        onOpenProfile={() => onNavigate('profile-settings')}
      />

      <WakeAnchorBanner
        clockedWake={clockedWake}
        offsetMinutes={offsetMinutes}
        onClockInWake={onClockInWake}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-4">
          <HeroActionCard
            task={upNextTask}
            onQuickLog={handleQuickLog}
            onSnooze={handleSnooze}
          />
          <MacroGlanceCard
            proteinLogged={todayNutrition.protein}
            proteinTarget={targets.proteinGrams}
            kcalLogged={todayNutrition.kcal}
            kcalTarget={targets.calorieTarget}
            waterLiters={todayWater}
            waterTarget={targets.waterLiters}
            onAddWater={onQuickAddWater}
            onOpenAnalytics={() => onNavigate('analytics')}
          />
          <SmartInsightCard insight={insight} />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <LifeTrendsStrip
            wakeTime={activeWake}
            avgWeight7d={latestWeight?.avg7}
            proteinConsistencyPct={proteinPct}
            onOpenAnalytics={() => onNavigate('analytics')}
          />
          <TodayTodoList
            tasks={tasks}
            completedIds={completedIds}
            onToggleTask={handleToggleTask}
            onOpenTask={handleOpenTask}
          />
        </div>
      </div>
    </div>
  );
};
