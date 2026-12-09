import { openDB, IDBPDatabase } from 'idb';
import { AppState } from '../types';
import { DEFAULT_PROFILE, DEFAULT_WORKOUT_PLAN, DEFAULT_ROUTINE_BLOCKS, DEFAULT_SAVED_MEALS, createInitialTodayMetrics, createInitialTodaySleep, getTodayISO } from '../data/defaultData';
import { generateWorkoutPlanForProfile } from './planGenerator';

const DB_NAME = 'progrex-db';
const LEGACY_DB_NAME = 'aetherfit-os-db';
const STORE_NAME = 'app_state';
const STATE_KEY = 'singleton_v1';
const LS_BACKUP_KEY = 'progrex_backup_v1';
const LEGACY_LS_BACKUP_KEY = 'aetherfit_os_backup_v1';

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
    // Fallback to legacy DB / localStorage
  }

  // One-time migration from legacy aetherfit-os-db
  try {
    const legacyDb = await openDB(LEGACY_DB_NAME, 1);
    if (legacyDb.objectStoreNames.contains(STORE_NAME)) {
      const legacyStored = (await legacyDb.get(STORE_NAME, STATE_KEY)) as AppState | undefined;
      if (legacyStored && legacyStored.profile) {
        const migrated = migrateState(legacyStored);
        await saveAppState(migrated);
        return migrated;
      }
    }
  } catch {
    // Legacy DB does not exist
  }

  try {
    const raw = localStorage.getItem(LS_BACKUP_KEY) ?? localStorage.getItem(LEGACY_LS_BACKUP_KEY);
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

export async function clearAllAppData(): Promise<AppState> {
  try {
    const db = await getDb();
    await db.clear(STORE_NAME);
  } catch {
    // ignore IndexedDB clear errors
  }
  try {
    localStorage.removeItem(LS_BACKUP_KEY);
    localStorage.removeItem(LEGACY_LS_BACKUP_KEY);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('progrex_') || key.startsWith('aetherfit_') || key.startsWith('schedule_offset_'))) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore localStorage errors
  }
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // ignore CacheStorage errors
  }
  return createInitialAppState();
}

export async function saveAppState(state: AppState): Promise<boolean> {
  let savedAny = false;
  try {
    localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(state));
    savedAny = true;
  } catch {
    // Ignore quota errors on localStorage fallback
  }
  try {
    const db = await getDb();
    await db.put(STORE_NAME, state, STATE_KEY);
    savedAny = true;
  } catch {
    // IndexedDB unavailable
  }
  return savedAny;
}

export function getLogicalTodayISO(now = new Date()): string {
  // 4:00 AM daily reset preserves late-night logs
  const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getScheduleOffsetForDate(date: string): number {
  try {
    const raw = localStorage.getItem(`progrex_offset_${date}`);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

export function setScheduleOffsetForDate(date: string, offsetMinutes: number): void {
  try {
    localStorage.setItem(`progrex_offset_${date}`, String(offsetMinutes));
  } catch {
    // Ignore storage errors
  }
}

export function exportStateAsJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `progrex-backup-${getTodayISO()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
