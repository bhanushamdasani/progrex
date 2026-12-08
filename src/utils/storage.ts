import { openDB, IDBPDatabase } from 'idb';
import { AppState } from '../types';
import { DEFAULT_PROFILE, DEFAULT_WORKOUT_PLAN, DEFAULT_ROUTINE_BLOCKS, DEFAULT_SAVED_MEALS, createInitialTodayMetrics, createInitialTodaySleep, getTodayISO } from '../data/defaultData';
import { generateWorkoutPlanForProfile } from './planGenerator';

const DB_NAME = 'aetherfit-os-db';
const STORE_NAME = 'app_state';
const STATE_KEY = 'singleton_v1';
const LS_BACKUP_KEY = 'aetherfit_os_backup_v1';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      }
    });
  }
  return dbPromise;
}

export function createInitialAppState(): AppState {
  const today = getTodayISO();
  return {
    schemaVersion: 7,
    theme: 'dark',
    profile: { ...DEFAULT_PROFILE, onboardingCompleted: false },
    workoutPlan: DEFAULT_WORKOUT_PLAN,
    workoutSessions: [],
    activeSession: null,
    nutritionLogs: {
      [today]: {
        date: today,
        meals: {
          Breakfast: [],
          Lunch: [],
          'Pre-Workout': [],
          'Post-Workout': [],
          Dinner: [],
          Snacks: []
        },
        waterLiters: 0
      }
    },
    savedMeals: DEFAULT_SAVED_MEALS,
    routineBlocksByDate: {
      [today]: DEFAULT_ROUTINE_BLOCKS
    },
    wakeClockInByDate: {},
    studyLogs: [],
    sleepLogs: createInitialTodaySleep(),
    bodyMetrics: createInitialTodayMetrics(DEFAULT_PROFILE),
    customFoods: []
  };
}

function migrateState(stored: AppState): AppState {
  const base = createInitialAppState();
  const merged = {
    ...base,
    ...stored,
    profile: { ...base.profile, ...(stored.profile ?? {}) }
  };
  const needsPlanUpgrade =
    (stored.schemaVersion ?? 1) < 7 || !merged.workoutPlan?.[0]?.title;
  if (needsPlanUpgrade) {
    merged.schemaVersion = 7;
    merged.workoutPlan = generateWorkoutPlanForProfile(merged.profile);
    if ((stored.schemaVersion ?? 1) < 6) {
      merged.profile.onboardingCompleted = true;
    }
  }
  return merged;
}

export async function loadAppState(): Promise<AppState> {
  try {
    const db = await getDb();
    const stored = (await db.get(STORE_NAME, STATE_KEY)) as AppState | undefined;
    if (stored && stored.profile) {
      return migrateState(stored);
    }
  } catch {
    // Fallback to localStorage if IndexedDB is unavailable
  }

  try {
    const raw = localStorage.getItem(LS_BACKUP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.profile) {
        return migrateState(parsed);
      }
    }
  } catch {
    // Ignore parse errors
  }

  return createInitialAppState();
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
  try {
    const db = await getDb();
    await db.put(STORE_NAME, state, STATE_KEY);
  } catch {
    // IndexedDB unavailable
  }
}

export function exportStateAsJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aetherfit-backup-${getTodayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
