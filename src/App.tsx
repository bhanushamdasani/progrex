import React, { useEffect, useState } from 'react';
import {
  AppState,
  BodyMetricLog,
  FoodItem,
  LoggedFoodEntry,
  MealSlot,
  PageId,
  RoutineBlock,
  SleepRecoveryLog,
  StudySessionLog,
  UserProfile,
  WorkoutSession
} from './types';
import { loadAppState, saveAppState } from './utils/storage';
import { haptic } from './utils/haptics';
import { EXERCISES } from './data/exercises';
import { INDIAN_VEG_FOODS } from './data/foods';
import { PlannedMeal } from './data/weeklyDietPlan';
import { calculateReadiness } from './utils/calculations';
import { DEFAULT_WORKOUT_PLAN, getTodayISO } from './data/defaultData';

import { DashboardPage } from './pages/DashboardPage';
import { WorkoutPlannerPage } from './pages/WorkoutPlannerPage';
import { ActiveWorkoutPage } from './pages/ActiveWorkoutPage';
import { ExerciseLibraryPage } from './pages/ExerciseLibraryPage';
import { DietPlannerPage } from './pages/DietPlannerPage';
import { FoodDatabasePage } from './pages/FoodDatabasePage';
import { RoutineStudyPage } from './pages/RoutineStudyPage';
import { SleepRecoveryPage } from './pages/SleepRecoveryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ResearchLibraryPage } from './pages/ResearchLibraryPage';
import { AICoachPage } from './pages/AICoachPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';

import {
  Home,
  Dumbbell,
  Utensils,
  CalendarClock,
  Sparkles,
  DownloadCloud,
  WifiOff,
  Settings,
  Sun,
  Moon
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Pillar = 'today' | 'train' | 'fuel' | 'life' | 'insights';

const PILLARS: { id: Pillar; label: string; icon: React.ComponentType<{ className?: string }>; defaultPage: PageId }[] = [
  { id: 'today', label: 'Today', icon: Home, defaultPage: 'dashboard' },
  { id: 'train', label: 'Train', icon: Dumbbell, defaultPage: 'workout-planner' },
  { id: 'fuel', label: 'Fuel', icon: Utensils, defaultPage: 'diet-planner' },
  { id: 'life', label: 'Life', icon: CalendarClock, defaultPage: 'routine-study' },
  { id: 'insights', label: 'Insights', icon: Sparkles, defaultPage: 'analytics' }
];

function getPillarForPage(page: PageId): Pillar {
  if (page === 'dashboard') return 'today';
  if (page === 'workout-planner' || page === 'active-workout' || page === 'exercise-library') return 'train';
  if (page === 'diet-planner' || page === 'food-database') return 'fuel';
  if (page === 'routine-study' || page === 'sleep-recovery') return 'life';
  return 'insights';
}

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [page, setPage] = useState<PageId>('dashboard');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    loadAppState().then((loaded) => setState(loaded));

    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (!state) return;
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    saveAppState(state);
  }, [state]);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--text-muted)] text-sm">
        Loading AetherFit OS...
      </div>
    );
  }

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => (prev ? updater(prev) : prev));
  };

  const navigate = (nextPage: PageId) => {
    haptic('tap');
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartWorkout = (dayIndex: number) => {
    haptic('success');
    const plan = state.workoutPlan[dayIndex] ?? state.workoutPlan[0];
    const today = getTodayISO();
    const readiness = calculateReadiness(state.sleepLogs[today]);

    const exercises = plan.blocks.flatMap((b) =>
      b.exercises.map((item) => {
        const def = EXERCISES.find((e) => e.id === item.exerciseId);
        const prevSession = [...state.workoutSessions]
          .reverse()
          .find((s) => s.status === 'completed' && s.exercises.some((e) => e.exerciseId === item.exerciseId));
        const prevEx = prevSession?.exercises.find((e) => e.exerciseId === item.exerciseId);
        const defaultWeight = prevEx?.sets[0]?.weightKg ?? (def?.equipment === 'Leg Press' ? 60 : 20);

        return {
          exerciseId: item.exerciseId,
          exerciseName: def?.name ?? item.exerciseId,
          primaryMuscle: def?.primaryMuscle ?? 'Chest',
          notes: '',
          jointPainReported: 0,
          sets: Array.from({ length: item.sets }, (_, idx) => ({
            id: `s-${Date.now()}-${item.exerciseId}-${idx}`,
            type: 'working' as const,
            weightKg: defaultWeight,
            reps: item.repRange[0],
            rir: item.targetRIR,
            completed: false
          }))
        };
      })
    );

    const newSession: WorkoutSession = {
      id: `ws-${Date.now()}`,
      date: today,
      dayName: plan.dayName,
      title: plan.title,
      startedAt: new Date().toISOString(),
      completedAt: null,
      status: 'active',
      durationSeconds: 0,
      totalVolumeKg: 0,
      exercises,
      prsAchieved: [],
      readinessAtStart: readiness.score
    };

    updateState((prev) => ({ ...prev, activeSession: newSession }));
    navigate('active-workout');
  };

  const handleCompleteWorkout = (finished: WorkoutSession) => {
    updateState((prev) => ({
      ...prev,
      activeSession: null,
      workoutSessions: [...prev.workoutSessions, finished]
    }));
  };

  const handleSwapExercise = (dayIndex: number, blockId: string, oldId: string, newId: string) => {
    haptic('tap');
    updateState((prev) => ({
      ...prev,
      workoutPlan: prev.workoutPlan.map((d) =>
        d.dayIndex !== dayIndex
          ? d
          : {
              ...d,
              blocks: d.blocks.map((b) =>
                b.id !== blockId
                  ? b
                  : {
                      ...b,
                      exercises: b.exercises.map((ex) =>
                        ex.exerciseId === oldId ? { ...ex, exerciseId: newId } : ex
                      )
                    }
              )
            }
      )
    }));
  };

  const handleAddFoodToSlot = (date: string, slot: MealSlot, entry: LoggedFoodEntry) => {
    updateState((prev) => {
      const existing = prev.nutritionLogs[date] ?? {
        date,
        meals: { Breakfast: [], Lunch: [], 'Pre-Workout': [], 'Post-Workout': [], Dinner: [], Snacks: [] },
        waterLiters: 0
      };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [date]: {
            ...existing,
            meals: {
              ...existing.meals,
              [slot]: [...(existing.meals[slot] ?? []), entry]
            }
          }
        }
      };
    });
  };

  const handleRemoveFood = (date: string, slot: MealSlot, entryId: string) => {
    updateState((prev) => {
      const existing = prev.nutritionLogs[date];
      if (!existing) return prev;
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [date]: {
            ...existing,
            meals: {
              ...existing.meals,
              [slot]: existing.meals[slot].filter((i) => i.id !== entryId)
            }
          }
        }
      };
    });
  };

  const handleApplyPlannedMeals = (date: string, mealsToApply: PlannedMeal[]) => {
    haptic('success');
    const allFoods = [...INDIAN_VEG_FOODS, ...state.customFoods];
    updateState((prev) => {
      const existing = prev.nutritionLogs[date] ?? {
        date,
        meals: { Breakfast: [], Lunch: [], 'Pre-Workout': [], 'Post-Workout': [], Dinner: [], Snacks: [] },
        waterLiters: 0
      };
      const updatedMeals = { ...existing.meals };
      mealsToApply.forEach((meal) => {
        const newEntries: LoggedFoodEntry[] = [];
        meal.items.forEach((item) => {
          const food = allFoods.find((f) => f.id === item.foodId);
          if (!food) return;
          const ratio = item.grams / food.servingSize;
          newEntries.push({
            id: `food-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            foodId: food.id,
            name: food.name,
            grams: item.grams,
            kcal: Math.round(food.kcal * ratio),
            protein: Number((food.protein * ratio).toFixed(1)),
            carbs: Number((food.carbs * ratio).toFixed(1)),
            fat: Number((food.fat * ratio).toFixed(1)),
            fibre: Number((food.fibre * ratio).toFixed(1)),
            costINR: Math.round(food.costINR * ratio)
          });
        });
        updatedMeals[meal.slot] = [...(updatedMeals[meal.slot] ?? []), ...newEntries];
      });
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [date]: { ...existing, meals: updatedMeals }
        }
      };
    });
  };

  const handleAddWater = (date: string, deltaLiters: number) => {
    haptic('tap');
    updateState((prev) => {
      const existing = prev.nutritionLogs[date] ?? {
        date,
        meals: { Breakfast: [], Lunch: [], 'Pre-Workout': [], 'Post-Workout': [], Dinner: [], Snacks: [] },
        waterLiters: 0
      };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [date]: {
            ...existing,
            waterLiters: Number((existing.waterLiters + deltaLiters).toFixed(2))
          }
        }
      };
    });
  };

  const handleQuickWeight = (weightKg: number) => {
    haptic('success');
    const today = getTodayISO();
    updateState((prev) => {
      const curr = prev.bodyMetrics[today] ?? { date: today, weightKg, steps: 0 };
      return {
        ...prev,
        profile: { ...prev.profile, weightKg },
        bodyMetrics: { ...prev.bodyMetrics, [today]: { ...curr, weightKg } }
      };
    });
  };

  const handleQuickSteps = (delta: number) => {
    haptic('tap');
    const today = getTodayISO();
    updateState((prev) => {
      const curr = prev.bodyMetrics[today] ?? { date: today, weightKg: prev.profile.weightKg, steps: 0 };
      return {
        ...prev,
        bodyMetrics: { ...prev.bodyMetrics, [today]: { ...curr, steps: curr.steps + delta } }
      };
    });
  };

  const activePillar = getPillarForPage(page);

  const subTabs: Record<Pillar, { id: PageId; label: string }[]> = {
    today: [],
    train: [
      { id: 'workout-planner', label: 'Weekly Plan' },
      { id: 'active-workout', label: state.activeSession ? 'Active Session ●' : 'Active Gym' },
      { id: 'exercise-library', label: 'GIF Library (137)' }
    ],
    fuel: [
      { id: 'diet-planner', label: '7-Day Veg Plan & Log' },
      { id: 'food-database', label: 'Indian Food DB' }
    ],
    life: [
      { id: 'routine-study', label: 'Routine & Study' },
      { id: 'sleep-recovery', label: 'Sleep & Recovery' }
    ],
    insights: [
      { id: 'analytics', label: 'Progress' },
      { id: 'ai-coach', label: 'AI Coach' },
      { id: 'research-library', label: 'Research' },
      { id: 'profile-settings', label: 'Profile' }
    ]
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Sleek Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/85 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <img src="/icon.svg" alt="AetherFit" className="w-7 h-7" />
            <span className="font-bold text-sm tracking-tight">AetherFit</span>
          </button>

          {/* Desktop 5-Pillar Pill Nav */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-[var(--surface)] border border-[var(--border)] p-1">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              const active = activePillar === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => navigate(p.defaultPage)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            {isOffline && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            )}
            {installPrompt && (
              <button
                onClick={() => installPrompt.prompt()}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-400 px-3 py-1.5 text-xs font-semibold"
              >
                <DownloadCloud className="w-3.5 h-3.5" /> Install
              </button>
            )}
            <button
              onClick={() =>
                updateState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
              }
              className="p-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => navigate('profile-settings')}
              className={`p-2 rounded-full border transition-colors ${
                page === 'profile-settings'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
              aria-label="Profile & Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Sub-Navigation Pills (when inside Train / Fuel / Life / Insights) */}
        {subTabs[activePillar].length > 0 && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
            {subTabs[activePillar].map((st) => (
              <button
                key={st.id}
                onClick={() => navigate(st.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  page === st.id
                    ? 'bg-[var(--surface-elevated)] text-[var(--text)] border border-emerald-500/40 font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {page === 'dashboard' && (
            <DashboardPage
              state={state}
              onNavigate={navigate}
              onStartWorkout={handleStartWorkout}
              onQuickLogWeight={handleQuickWeight}
              onQuickAddSteps={handleQuickSteps}
              onQuickAddWater={(d) => handleAddWater(getTodayISO(), d)}
              onApplyPlannedMeal={(date, meal) => handleApplyPlannedMeals(date, [meal])}
            />
          )}
          {page === 'workout-planner' && (
            <WorkoutPlannerPage
              state={state}
              onStartWorkout={handleStartWorkout}
              onSwapExercise={handleSwapExercise}
              onResetToSciencePlan={() =>
                updateState((prev) => ({ ...prev, workoutPlan: DEFAULT_WORKOUT_PLAN }))
              }
            />
          )}
          {page === 'active-workout' && (
            <ActiveWorkoutPage
              state={state}
              onUpdateSession={(s) => updateState((prev) => ({ ...prev, activeSession: s }))}
              onCompleteSession={handleCompleteWorkout}
              onStartToday={() => handleStartWorkout((new Date().getDay() + 6) % 7)}
            />
          )}
          {page === 'exercise-library' && (
            <ExerciseLibraryPage availableEquipment={state.profile.availableEquipment} />
          )}
          {page === 'diet-planner' && (
            <DietPlannerPage
              state={state}
              onAddFoodToSlot={handleAddFoodToSlot}
              onRemoveFoodFromSlot={handleRemoveFood}
              onApplyPlannedMeal={(date, meal) => handleApplyPlannedMeals(date, [meal])}
              onApplyFullDayPlan={(date, meals) => handleApplyPlannedMeals(date, meals)}
              onAddWater={handleAddWater}
            />
          )}
          {page === 'food-database' && (
            <FoodDatabasePage
              customFoods={state.customFoods}
              onAddCustomFood={(food: FoodItem) =>
                updateState((prev) => ({ ...prev, customFoods: [...prev.customFoods, food] }))
              }
            />
          )}
          {page === 'routine-study' && (
            <RoutineStudyPage
              state={state}
              onUpdateRoutine={(date: string, blocks: RoutineBlock[]) =>
                updateState((prev) => ({
                  ...prev,
                  routineBlocksByDate: { ...prev.routineBlocksByDate, [date]: blocks }
                }))
              }
              onAddStudyLog={(log: StudySessionLog) =>
                updateState((prev) => ({ ...prev, studyLogs: [...prev.studyLogs, log] }))
              }
            />
          )}
          {page === 'sleep-recovery' && (
            <SleepRecoveryPage
              state={state}
              onSaveSleep={(log: SleepRecoveryLog) =>
                updateState((prev) => ({
                  ...prev,
                  sleepLogs: { ...prev.sleepLogs, [log.date]: log }
                }))
              }
            />
          )}
          {page === 'analytics' && (
            <AnalyticsPage
              state={state}
              onSaveMetric={(metric: BodyMetricLog) =>
                updateState((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, weightKg: metric.weightKg },
                  bodyMetrics: { ...prev.bodyMetrics, [metric.date]: metric }
                }))
              }
            />
          )}
          {page === 'research-library' && <ResearchLibraryPage />}
          {page === 'ai-coach' && <AICoachPage state={state} />}
          {page === 'profile-settings' && (
            <ProfileSettingsPage
              state={state}
              onUpdateProfile={(profile: UserProfile) => updateState((prev) => ({ ...prev, profile }))}
              onToggleTheme={() =>
                updateState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
              }
              onImportState={(newState: AppState) => setState(newState)}
            />
          )}
        </div>
      </main>

      {/* Mobile 5-Pillar Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-xl border-t border-[var(--border)] flex justify-around py-2 px-1">
        {PILLARS.map((p) => {
          const Icon = p.icon;
          const active = activePillar === p.id;
          return (
            <button
              key={p.id}
              onClick={() => navigate(p.defaultPage)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${
                active ? 'text-emerald-400' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
