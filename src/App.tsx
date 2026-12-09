import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  AppState,
  BodyMetricLog,
  LoggedFoodEntry,
  MealSlot,
  PageId,
  SleepRecoveryLog,
  UserProfile,
  WorkoutSession
} from './types';
import { clearAllAppData, loadAppState, saveAppState } from './utils/storage';
import { haptic } from './utils/haptics';
import { EXERCISES } from './data/exercises';
import { INDIAN_VEG_FOODS } from './data/foods';
import { PlannedMeal } from './data/weeklyDietPlan';
import { calculateReadiness, generateDynamicScheduleForWakeTime, timeToMinutes } from './utils/calculations';
import { generateWorkoutPlanForProfile } from './utils/planGenerator';
import { getTodayISO } from './data/defaultData';
import { WelcomeOnboarding } from './components/WelcomeOnboarding';
import { ProgrexLogo } from './components/ProgrexLogo';

import { DashboardPage } from './pages/DashboardPage';
import { WorkoutPlannerPage } from './pages/WorkoutPlannerPage';
import { ActiveWorkoutPage } from './pages/ActiveWorkoutPage';
import { DietPlannerPage } from './pages/DietPlannerPage';
import { SleepRecoveryPage } from './pages/SleepRecoveryPage';

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);

import {
  Home,
  Dumbbell,
  Utensils,
  Moon,
  Scale,
  DownloadCloud,
  WifiOff,
  Settings,
  Sun
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CORE_TABS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Today', icon: Home },
  { id: 'workout-planner', label: 'Workout', icon: Dumbbell },
  { id: 'diet-planner', label: 'Diet', icon: Utensils },
  { id: 'sleep-recovery', label: 'Sleep', icon: Moon },
  { id: 'analytics', label: 'Weight', icon: Scale }
];

function getInitialTabFromUrl(): PageId {
  if (typeof window === 'undefined') return 'dashboard';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'workout') return 'workout-planner';
  if (tab === 'diet') return 'diet-planner';
  if (tab === 'sleep') return 'sleep-recovery';
  if (tab === 'weight') return 'analytics';
  return 'dashboard';
}

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [page, setPage] = useState<PageId>(getInitialTabFromUrl);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [saveError, setSaveError] = useState(false);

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
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#14161A' : '#F4F5F7');
    }
    const timer = window.setTimeout(() => {
      saveAppState(state).then((ok) => setSaveError(!ok));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--text-muted)] text-sm">
        Loading PROGREX...
      </div>
    );
  }

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => (prev ? updater(prev) : prev));
  };

  if (!state.profile.onboardingCompleted) {
    return (
      <WelcomeOnboarding
        initialProfile={state.profile}
        theme={state.theme}
        onToggleTheme={() =>
          updateState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
        }
        onComplete={(updated) => {
          const today = getTodayISO();
          const generatedPlan = generateWorkoutPlanForProfile(updated);
          const dyn = generateDynamicScheduleForWakeTime(updated.wakeTime, updated);
          updateState((prev) => ({
            ...prev,
            profile: updated,
            workoutPlan: generatedPlan,
            wakeClockInByDate: { ...prev.wakeClockInByDate, [today]: updated.wakeTime },
            routineBlocksByDate: { ...prev.routineBlocksByDate, [today]: dyn.blocks },
            bodyMetrics: {
              ...prev.bodyMetrics,
              [today]: {
                ...(prev.bodyMetrics[today] ?? { date: today, steps: 0 }),
                weightKg: updated.weightKg
              }
            }
          }));
        }}
      />
    );
  }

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
        const defaultWeight =
          prevEx?.sets[0]?.weightKg ??
          (def?.equipment === 'Leg Press' ? 60 : def?.equipment === 'Bodyweight' ? 0 : 20);

        return {
          exerciseId: item.exerciseId,
          exerciseName: def?.name ?? item.exerciseId,
          primaryMuscle: def?.primaryMuscle ?? 'Chest',
          notes: '',
          jointPainReported: 0,
          sets: Array.from({ length: item.sets }, (_, idx) => ({
            id: `s-${Date.now()}-${item.exerciseId}-${idx}`,
            type: 'working' as const,
            weightKg: prevEx?.sets[idx]?.weightKg ?? defaultWeight,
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

  const handleClockInWake = (wakeHHMM: string) => {
    haptic('success');
    const today = getTodayISO();
    const dyn = generateDynamicScheduleForWakeTime(wakeHHMM, state.profile);
    updateState((prev) => {
      const existingSleep = prev.sleepLogs[today];
      const bedStr = existingSleep?.bedtime ?? prev.profile.bedtimeTarget;
      const bedMin = timeToMinutes(bedStr);
      const wakeMin = timeToMinutes(wakeHHMM);
      const rawDiffMin = wakeMin >= bedMin ? wakeMin - bedMin : 1440 - bedMin + wakeMin;
      const computedNightSleep = Number(Math.min(11, Math.max(2, rawDiffMin / 60)).toFixed(2));
      const isEarly = wakeMin < 330;

      const updatedSleep: SleepRecoveryLog = {
        date: today,
        bedtime: bedStr,
        wakeTime: wakeHHMM,
        nightSleepHours: computedNightSleep,
        morningSecondSleepHours: isEarly ? (existingSleep?.morningSecondSleepHours ?? 1.5) : 0,
        napHours: existingSleep?.napHours ?? 0,
        sleepQuality: existingSleep?.sleepQuality ?? 4,
        energyOnWaking: existingSleep?.energyOnWaking ?? 4,
        muscleSoreness: existingSleep?.muscleSoreness ?? 2,
        kneePain: existingSleep?.kneePain ?? prev.profile.kneePainLevel,
        elbowPain: existingSleep?.elbowPain ?? prev.profile.elbowPainLevel,
        caffeineCutoffMet: existingSleep?.caffeineCutoffMet ?? true,
        notes: `Synced from ${wakeHHMM} Wake Clock-In`
      };

      return {
        ...prev,
        profile: { ...prev.profile, wakeTime: wakeHHMM, gymTime: dyn.gymStart, bedtimeTarget: dyn.bedtime },
        wakeClockInByDate: { ...(prev.wakeClockInByDate ?? {}), [today]: wakeHHMM },
        routineBlocksByDate: { ...prev.routineBlocksByDate, [today]: dyn.blocks },
        sleepLogs: { ...prev.sleepLogs, [today]: updatedSleep }
      };
    });
  };

  const handleToggleRoutineBlock = (date: string, blockId: string) => {
    haptic('tap');
    updateState((prev) => {
      const blocks = prev.routineBlocksByDate[date] ?? [];
      return {
        ...prev,
        routineBlocksByDate: {
          ...prev.routineBlocksByDate,
          [date]: blocks.map((b) => (b.id === blockId ? { ...b, completed: !b.completed } : b))
        }
      };
    });
  };

  const isWorkoutTab = page === 'workout-planner' || page === 'active-workout';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[var(--bg)]/85 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button onClick={() => navigate('dashboard')} className="flex items-center text-left">
            <ProgrexLogo size="sm" />
          </button>

          {/* Desktop 5 Core Tabs */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-[var(--surface)] border border-[var(--border)] p-1">
            {CORE_TABS.map((t) => {
              const Icon = t.icon;
              const active = t.id === 'workout-planner' ? isWorkoutTab : page === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => navigate(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#C8F135] text-black'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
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
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          {saveError && (
            <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-400">
              Could not save locally (storage may be full). Export a backup in Settings.
            </div>
          )}
          <Suspense fallback={<div className="py-12 text-center text-xs text-[var(--text-muted)]">Loading...</div>}>
          {page === 'dashboard' && (
            <DashboardPage
              state={state}
              onNavigate={navigate}
              onStartWorkout={handleStartWorkout}
              onQuickLogWeight={handleQuickWeight}
              onQuickAddSteps={handleQuickSteps}
              onQuickAddWater={(d) => handleAddWater(getTodayISO(), d)}
              onApplyPlannedMeal={(date, meal) => handleApplyPlannedMeals(date, [meal])}
              onClockInWake={handleClockInWake}
              onToggleBlock={(blockId) => handleToggleRoutineBlock(getTodayISO(), blockId)}
            />
          )}
          {page === 'workout-planner' && (
            <WorkoutPlannerPage
              state={state}
              onStartWorkout={handleStartWorkout}
              onSwapExercise={handleSwapExercise}
              onResetToSciencePlan={() =>
                updateState((prev) => ({
                  ...prev,
                  workoutPlan: generateWorkoutPlanForProfile(prev.profile)
                }))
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
          {page === 'profile-settings' && (
            <ProfileSettingsPage
              state={state}
              onUpdateProfile={(profile: UserProfile) =>
                updateState((prev) => ({
                  ...prev,
                  profile,
                  workoutPlan: generateWorkoutPlanForProfile(profile)
                }))
              }
              onToggleTheme={() =>
                updateState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
              }
              onImportState={(newState: AppState) => setState(newState)}
              onRerunOnboarding={async () => {
                const freshState = await clearAllAppData();
                setPage('dashboard');
                setState(freshState);
              }}
            />
          )}
          </Suspense>
        </div>
      </main>

      {/* Mobile 5 Core Tabs */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-xl border-t border-[var(--border)] flex justify-around pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] px-1">
        {CORE_TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === 'workout-planner' ? isWorkoutTab : page === t.id;
          return (
            <button
              key={t.id}
              onClick={() => navigate(t.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-bold ${
                active ? 'text-[#C8F135]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
