import React, { useMemo, useState } from 'react';
import { AppState, PageId } from '../types';
import { PlannedMeal, WEEKLY_DIET_PLAN } from '../data/weeklyDietPlan';
import {
  calculateNutritionTargets,
  getWakeSyncedSchedule,
  sumNutritionDay,
  timeToMinutes,
  WakeSyncedTask
} from '../utils/calculations';
import {
  getLogicalTodayISO,
  getScheduleOffsetForDate,
  setScheduleOffsetForDate
} from '../utils/storage';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { HeroActionCard } from '../components/dashboard/HeroActionCard';
import { MacroGlanceCard } from '../components/dashboard/MacroGlanceCard';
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

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upNextTask =
    tasks.find((t) => !completedIds[t.id] && timeToMinutes(t.time) >= nowMinutes - 45) ??
    tasks.find((t) => !completedIds[t.id]);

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

  const streakDays = Math.max(1, Object.keys(state.wakeClockInByDate ?? {}).length);

  return (
    <div className="space-y-6">
      <DashboardHeader
        name={state.profile.name}
        greeting={greeting}
        dateLabel={now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
        streakDays={streakDays}
        onOpenSleep={() => onNavigate('sleep-recovery')}
        onOpenProfile={() => onNavigate('profile-settings')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-5">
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
        </div>

        <div className="lg:col-span-7">
          <TodayTodoList
            tasks={tasks}
            completedIds={completedIds}
            currentTaskId={upNextTask?.id}
            onToggleTask={handleToggleTask}
            onOpenTask={handleOpenTask}
          />
        </div>
      </div>
    </div>
  );
};
