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
  LayoutDashboard,
  Dumbbell,
  PlayCircle,
  BookOpen,
  Utensils,
  Database,
  CalendarClock,
  Moon,
  TrendingUp,
  Library,
  Bot,
  Settings,
  DownloadCloud,
  WifiOff,
  Menu,
  X
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'workout-planner', label: 'Workout Plan', icon: Dumbbell },
  { id: 'active-workout', label: 'Active Workout', icon: PlayCircle },
  { id: 'exercise-library', label: 'Exercises', icon: BookOpen },
  { id: 'diet-planner', label: 'Diet & Meals', icon: Utensils },
  { id: 'food-database', label: 'Food Database', icon: Database },
  { id: 'routine-study', label: 'Routine & Study', icon: CalendarClock },
  { id: 'sleep-recovery', label: 'Sleep & Recovery', icon: Moon },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'research-library', label: 'Research', icon: Library },
  { id: 'ai-coach', label: 'AI Coach', icon: Bot },
  { id: 'profile-settings', label: 'Profile & Settings', icon: Settings }
];

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    loadAppState().then((loaded) => {
      setState(loaded);
    });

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

  const handleStartWorkout = (dayIndex: number) => {
    const plan = state.workoutPlan[dayIndex] ?? state.workoutPlan[0];
    const today = getTodayISO();
    const readiness = calculateReadiness(state.sleepLogs[today]);

    const exercises = plan.blocks.flatMap((b) =>
      b.exercises.map((item) => {
        const def = EXERCISES.find((e) => e.id === item.exerciseId);
        // Check last completed weight for smart pre-fill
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
    setPage('active-workout');
  };

  const handleCompleteWorkout = (finished: WorkoutSession) => {
    updateState((prev) => ({
      ...prev,
      activeSession: null,
      workoutSessions: [...prev.workoutSessions, finished]
    }));
  };

  const handleSwapExercise = (dayIndex: number, blockId: string, oldId: string, newId: string) => {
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
    const today = getTodayISO();
    updateState((prev) => {
      const curr = prev.bodyMetrics[today] ?? { date: today, weightKg: prev.profile.weightKg, steps: 0 };
      return {
        ...prev,
        bodyMetrics: { ...prev.bodyMetrics, [today]: { ...curr, steps: curr.steps + delta } }
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg)] text-[var(--text)]">

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[var(--surface)] border-r border-[var(--border)] p-4">
        <div className="flex items-center gap-2.5 px-2 py-2 mb-4">
          <img src="/icon.svg" alt="AetherFit OS" className="w-8 h-8" />
          <div>
            <div className="font-bold text-sm tracking-tight">AetherFit OS</div>
            <div className="text-[11px] text-[var(--text-muted)]">Personal Fitness & Study</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-400 font-semibold'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {installPrompt && (
          <button
            onClick={() => installPrompt.prompt()}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 text-slate-950 font-semibold py-2 text-xs"
          >
            <DownloadCloud className="w-4 h-4" /> Install App
          </button>
        )}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[var(--surface)]/95 backdrop-blur border-b border-[var(--border)] px-4 py-3">
        <div className="flex items-center gap-2">
          <img src="/icon.svg" alt="AetherFit OS" className="w-7 h-7" />
          <span className="font-bold text-sm">AetherFit OS</span>
        </div>
        <div className="flex items-center gap-2">
          {isOffline && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full">
              <WifiOff className="w-3 h-3" /> Offline
            </span>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[var(--surface-elevated)]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-64 h-full bg-[var(--surface)] border-r border-[var(--border)] p-4 space-y-1 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium ${
                    page === item.id
                      ? 'bg-emerald-500/15 text-emerald-400 font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-8">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          {page === 'dashboard' && (
            <DashboardPage
              state={state}
              onNavigate={setPage}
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

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-t border-[var(--border)] flex justify-around py-2 px-1">
        {[
          { id: 'dashboard' as PageId, label: 'Home', icon: LayoutDashboard },
          { id: 'active-workout' as PageId, label: 'Train', icon: Dumbbell },
          { id: 'diet-planner' as PageId, label: 'Diet', icon: Utensils },
          { id: 'routine-study' as PageId, label: 'Study', icon: CalendarClock },
          { id: 'ai-coach' as PageId, label: 'Coach', icon: Bot }
        ].map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? 'text-emerald-400' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
