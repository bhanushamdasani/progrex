import React, { useEffect, useState } from 'react';
import { AppState, Exercise, LoggedSet, WorkoutSession } from '../types';
import { EXERCISES } from '../data/exercises';
import { calculateReadiness, estimate1RM, getProgressionSuggestion } from '../utils/calculations';
import { haptic } from '../utils/haptics';
import { playTimerChime } from '../utils/audioCue';
import { ExerciseVisualModal } from '../components/ExerciseVisualModal';
import { getTodayISO } from '../data/defaultData';
import {
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  XCircle,
  Sparkles,
  Eye,
  Sun,
  Calculator
} from 'lucide-react';

interface Props {
  state: AppState;
  onUpdateSession: (session: WorkoutSession | null) => void;
  onCompleteSession: (session: WorkoutSession) => void;
  onStartToday: () => void;
}

export const ActiveWorkoutPage: React.FC<Props> = ({
  state,
  onUpdateSession,
  onCompleteSession,
  onStartToday
}) => {
  const session = state.activeSession;
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [summarySession, setSummarySession] = useState<WorkoutSession | null>(null);
  const [visualEx, setVisualEx] = useState<Exercise | null>(null);

  // Screen Wake Lock ("Keep Screen Awake" during workout)
  const [wakeLockActive, setWakeLockActive] = useState(false);

  // Plate Calculator
  const [plateOpen, setPlateOpen] = useState(false);
  const [plateTargetKg, setPlateTargetKg] = useState(80);
  const [barWeightKg, setBarWeightKg] = useState(20);

  // Built-in HIIT Interval Timer
  const [hiitOpen, setHiitOpen] = useState(false);
  const [hiitWorkSec, setHiitWorkSec] = useState(30);
  const [hiitRestSec, setHiitRestSec] = useState(60);
  const [hiitRounds, setHiitRounds] = useState(8);
  const [hiitCurrentRound, setHiitCurrentRound] = useState(1);
  const [hiitPhase, setHiitPhase] = useState<'work' | 'recover'>('work');
  const [hiitSecondsLeft, setHiitSecondsLeft] = useState(30);
  const [hiitRunning, setHiitRunning] = useState(false);

  const todaySleep = state.sleepLogs[getTodayISO()];
  const readiness = calculateReadiness(todaySleep);

  // Screen Wake Lock lifecycle
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    const requestLock = async () => {
      if (!wakeLockActive || !('wakeLock' in navigator)) return;
      try {
        sentinel = await navigator.wakeLock.request('screen');
      } catch {
        // Ignore if battery saver blocks wake lock
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'visible' && wakeLockActive) requestLock();
    };
    if (wakeLockActive) {
      requestLock();
      document.addEventListener('visibilitychange', onVis);
    }
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      sentinel?.release().catch(() => {});
    };
  }, [wakeLockActive]);

  // HIIT interval tick
  useEffect(() => {
    if (!hiitRunning) return;
    const t = setInterval(() => {
      setHiitSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        if (hiitPhase === 'work') {
          haptic('tap');
          playTimerChime('hiit_rest');
          setHiitPhase('recover');
          return hiitRestSec;
        }
        if (hiitCurrentRound < hiitRounds) {
          haptic('success');
          playTimerChime('hiit_work');
          setHiitCurrentRound((r) => r + 1);
          setHiitPhase('work');
          return hiitWorkSec;
        }
        haptic('success');
        playTimerChime('rest_done');
        setHiitRunning(false);
        return 0;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [hiitRunning, hiitPhase, hiitCurrentRound, hiitRounds, hiitWorkSec, hiitRestSec]);

  // Elapsed workout timer
  useEffect(() => {
    if (!session || session.status !== 'active') return;
    const interval = setInterval(() => {
      onUpdateSession({
        ...session,
        durationSeconds: session.durationSeconds + 1
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [session?.id, session?.status, session?.durationSeconds]);

  // Rest countdown timer with audio + haptic cue
  useEffect(() => {
    if (restRemaining <= 0) return;
    const t = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev === 1) {
          haptic('success');
          playTimerChime('rest_done');
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => clearInterval(t);
  }, [restRemaining]);

  if (summarySession) {
    const totalSets = summarySession.exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    );
    const totalReps = summarySession.exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).reduce((r, s) => r + s.reps, 0),
      0
    );

    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-[var(--surface)] border border-emerald-500/30 p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Workout Complete!</h2>
            <p className="text-sm text-[var(--text-muted)]">{summarySession.title}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)]">Duration</div>
            <div className="text-lg font-bold tabular-nums">{Math.round(summarySession.durationSeconds / 60)} min</div>
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)]">Total Volume</div>
            <div className="text-lg font-bold tabular-nums">{summarySession.totalVolumeKg.toLocaleString()} kg</div>
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)]">Completed Sets</div>
            <div className="text-lg font-bold tabular-nums">{totalSets}</div>
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)]">Total Reps</div>
            <div className="text-lg font-bold tabular-nums">{totalReps}</div>
          </div>
        </div>

        {summarySession.prsAchieved.length > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-sm">
            <span className="font-semibold text-amber-400">Personal Records: </span>
            {summarySession.prsAchieved.join(', ')}
          </div>
        )}

        <button
          onClick={() => setSummarySession(null)}
          className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2.5 text-sm"
        >
          Done
        </button>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-8 text-center space-y-4">
        <h2 className="text-xl font-bold">No Active Workout</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Start today’s scheduled session or pick any day from the Workout Planner. Your sets save automatically offline in IndexedDB.
        </p>
        <button
          onClick={onStartToday}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-2.5 text-sm"
        >
          <Play className="w-4 h-4 fill-current" /> Start Today’s Workout
        </button>
      </div>
    );
  }

  const computeVolume = (exercises: WorkoutSession['exercises']) =>
    Math.round(
      exercises.reduce(
        (acc, ex) =>
          acc +
          ex.sets.reduce((sAcc, st) => (st.completed ? sAcc + st.weightKg * st.reps : sAcc), 0),
        0
      )
    );

  const updateSet = (exIdx: number, setIdx: number, patch: Partial<LoggedSet>, autoRestSeconds = 60) => {
    const nextExercises = session.exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      const nextSets = ex.sets.map((st, j) => (j === setIdx ? { ...st, ...patch } : st));
      return { ...ex, sets: nextSets };
    });
    if (patch.completed === true) {
      haptic('tap');
      setRestRemaining(autoRestSeconds);
    }
    onUpdateSession({
      ...session,
      exercises: nextExercises,
      totalVolumeKg: computeVolume(nextExercises)
    });
  };

  const addSet = (exIdx: number) => {
    const nextExercises = session.exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      const last = ex.sets[ex.sets.length - 1];
      const newSet: LoggedSet = {
        id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'working',
        weightKg: last?.weightKg ?? 20,
        reps: last?.reps ?? 10,
        rir: last?.rir ?? 2,
        completed: false
      };
      return { ...ex, sets: [...ex.sets, newSet] };
    });
    onUpdateSession({ ...session, exercises: nextExercises });
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    const nextExercises = session.exercises.map((ex, i) => {
      if (i !== exIdx) return ex;
      return { ...ex, sets: ex.sets.filter((_, j) => j !== setIdx) };
    });
    onUpdateSession({
      ...session,
      exercises: nextExercises,
      totalVolumeKg: computeVolume(nextExercises)
    });
  };

  const swapExerciseInSession = (exIdx: number, newExId: string) => {
    const replacement = EXERCISES.find((e) => e.id === newExId);
    if (!replacement) return;
    const nextExercises = session.exercises.map((ex, i) =>
      i === exIdx
        ? {
            ...ex,
            exerciseId: replacement.id,
            exerciseName: replacement.name,
            primaryMuscle: replacement.primaryMuscle
          }
        : ex
    );
    onUpdateSession({ ...session, exercises: nextExercises });
  };

  const handleFinish = () => {
    haptic('success');
    const prs: string[] = [];
    session.exercises.forEach((ex) => {
      const maxThis = Math.max(0, ...ex.sets.filter((s) => s.completed).map((s) => s.weightKg));
      if (maxThis > 0) {
        const prevMax = Math.max(
          0,
          ...state.workoutSessions
            .filter((s) => s.status === 'completed')
            .flatMap((s) => s.exercises.filter((e) => e.exerciseId === ex.exerciseId))
            .flatMap((e) => e.sets.filter((st) => st.completed).map((st) => st.weightKg))
        );
        if (maxThis > prevMax && prevMax > 0) {
          prs.push(`${ex.exerciseName} (${maxThis} kg)`);
        }
      }
    });

    const finished: WorkoutSession = {
      ...session,
      status: 'completed',
      completedAt: new Date().toISOString(),
      totalVolumeKg: computeVolume(session.exercises),
      prsAchieved: prs
    };
    setSummarySession(finished);
    onCompleteSession(finished);
  };

  const mins = Math.floor(session.durationSeconds / 60);
  const secs = session.durationSeconds % 60;

  return (
    <div className="space-y-5 pb-20">
      {/* Sticky Active Header */}
      <div className="sticky top-0 z-20 rounded-2xl bg-[var(--surface)]/95 backdrop-blur border border-[var(--border)] p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div>
          <div className="text-xs text-emerald-400 font-semibold">{session.dayName} · Active Session</div>
          <h1 className="text-lg font-bold leading-tight">{session.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right tabular-nums">
            <div className="text-xs text-[var(--text-muted)]">Duration · Volume</div>
            <div className="text-sm font-bold font-mono">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} · {session.totalVolumeKg.toLocaleString()} kg
            </div>
          </div>

          <button
            onClick={() =>
              onUpdateSession({
                ...session,
                status: session.status === 'active' ? 'paused' : 'active'
              })
            }
            className="p-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]"
            title={session.status === 'active' ? 'Pause' : 'Resume'}
          >
            {session.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setWakeLockActive(!wakeLockActive)}
            className={`p-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 ${
              wakeLockActive
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
            }`}
            title="Keep screen awake during workout"
          >
            <Sun className="w-4 h-4" />
          </button>

          <button
            onClick={() => setPlateOpen(!plateOpen)}
            className={`p-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 ${
              plateOpen
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-400'
                : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
            }`}
            title="Plate Calculator"
          >
            <Calculator className="w-4 h-4" />
          </button>

          <button
            onClick={() => setHiitOpen(!hiitOpen)}
            className="rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold px-3 py-2 text-xs"
          >
            HIIT Timer
          </button>

          <button
            onClick={handleFinish}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2 text-sm"
          >
            Finish
          </button>

          <button
            onClick={() => onUpdateSession(null)}
            className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10"
            title="Abandon Workout"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Plate Calculator Drawer */}
      {plateOpen && (() => {
        const perSide = Math.max(0, (plateTargetKg - barWeightKg) / 2);
        const plates: number[] = [];
        let rem = perSide;
        for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) {
          while (rem >= p - 0.01) {
            plates.push(p);
            rem -= p;
          }
        }
        return (
          <div className="card p-4 space-y-3 border-blue-500/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                Plate Calculator (kg per side)
              </span>
              <div className="flex items-center gap-2 text-xs">
                <label className="text-[var(--text-muted)]">Target:</label>
                <input
                  type="number"
                  step="2.5"
                  value={plateTargetKg}
                  onChange={(e) => setPlateTargetKg(Number(e.target.value))}
                  className="w-16 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1 font-mono tabular-nums"
                />
                <label className="text-[var(--text-muted)]">Bar/Sled:</label>
                <input
                  type="number"
                  step="5"
                  value={barWeightKg}
                  onChange={(e) => setBarWeightKg(Number(e.target.value))}
                  className="w-16 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1 font-mono tabular-nums"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-muted)] mr-1">Each side ({perSide.toFixed(1)} kg):</span>
              {plates.length > 0 ? (
                plates.map((p, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 font-mono font-semibold">
                    {p}kg
                  </span>
                ))
              ) : (
                <span className="text-[var(--text-muted)]">Bar/Sled only</span>
              )}
            </div>
          </div>
        );
      })()}

      {/* HIIT Interval Timer */}
      {hiitOpen && (
        <div className="rounded-2xl bg-[var(--surface)] border border-amber-500/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              HIIT Interval Timer · Round {hiitCurrentRound}/{hiitRounds}
            </div>
            <div className="flex gap-1.5 text-xs">
              <button
                onClick={() => {
                  setHiitRunning(false);
                  setHiitWorkSec(30);
                  setHiitRestSec(60);
                  setHiitRounds(8);
                  setHiitCurrentRound(1);
                  setHiitPhase('work');
                  setHiitSecondsLeft(30);
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]"
              >
                30s/60s × 8 (Bike)
              </button>
              <button
                onClick={() => {
                  setHiitRunning(false);
                  setHiitWorkSec(60);
                  setHiitRestSec(60);
                  setHiitRounds(8);
                  setHiitCurrentRound(1);
                  setHiitPhase('work');
                  setHiitSecondsLeft(60);
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)]"
              >
                60s/60s × 8 (Incline)
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className={`text-xs font-bold uppercase ${hiitPhase === 'work' ? 'text-rose-400' : 'text-emerald-400'}`}>
                {hiitPhase === 'work' ? 'WORK HARD (RPE 8–9)' : 'RECOVER / EASY SPIN'}
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums">{hiitSecondsLeft}s</div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setHiitRunning(!hiitRunning)}
                className="rounded-xl bg-amber-500 text-slate-950 font-semibold px-4 py-2 text-xs"
              >
                {hiitRunning ? 'Pause' : 'Start HIIT'}
              </button>
              <button
                onClick={() => {
                  setHiitRunning(false);
                  setHiitCurrentRound(1);
                  setHiitPhase('work');
                  setHiitSecondsLeft(hiitWorkSec);
                }}
                className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-xs"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rest Timer Banner */}
      {restRemaining > 0 && (
        <div className="rounded-xl bg-blue-500/15 border border-blue-500/30 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
            <Clock className="w-4 h-4 animate-pulse" />
            Rest Timer: <span className="font-mono text-base tabular-nums">{restRemaining}s</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setRestRemaining((r) => r + 15)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300"
            >
              +15s
            </button>
            <button
              onClick={() => setRestRemaining(0)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Exercises */}
      <div className="space-y-4">
        {session.exercises.map((ex, exIdx) => {
          const def = EXERCISES.find((e) => e.id === ex.exerciseId);
          const suggestion = def
            ? getProgressionSuggestion(
                ex.exerciseId,
                def.repRange,
                state.workoutSessions,
                readiness.score,
                ex.jointPainReported
              )
            : null;
          const subId = def?.substitutions[0];
          const subDef = EXERCISES.find((e) => e.id === subId);

          const bestEst1RM = Math.max(
            0,
            ...ex.sets.filter((s) => s.weightKg > 0 && s.reps > 0).map((s) => estimate1RM(s.weightKg, s.reps))
          );

          return (
            <div
              key={`${ex.exerciseId}-${exIdx}`}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => def && setVisualEx(def)}
                  className="flex items-center gap-3 text-left group"
                >
                  {def?.gifUrl && (
                    <img
                      src={def.gifUrl}
                      alt={ex.exerciseName}
                      className="w-12 h-12 rounded-lg object-cover bg-white shrink-0"
                    />
                  )}
                  <div>
                    <h3 className="font-bold text-sm sm:text-base group-hover:text-emerald-400 transition-colors">{ex.exerciseName}</h3>
                    <div className="text-xs text-[var(--text-muted)]">
                      {ex.primaryMuscle} {def ? `· ${def.repRange[0]}–${def.repRange[1]} reps` : ''}
                      {bestEst1RM > 0 && (
                        <span className="ml-2 text-blue-400 font-mono">· Est 1RM {bestEst1RM}kg</span>
                      )}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1.5">
                  {def && (
                    <button
                      onClick={() => setVisualEx(def)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-emerald-400"
                    >
                      <Eye className="w-3.5 h-3.5" /> Form
                    </button>
                  )}
                  {subDef && (
                    <button
                      onClick={() => swapExerciseInSession(exIdx, subDef.id)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] hover:bg-[var(--surface-muted)]"
                    >
                      <RefreshCw className="w-3 h-3" /> Swap
                    </button>
                  )}
                </div>
              </div>

              {suggestion && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-300 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{suggestion.message}</span>
                </div>
              )}

              {/* Set Table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[11px] font-semibold uppercase text-[var(--text-muted)] px-1">
                  <div className="col-span-2">Set</div>
                  <div className="col-span-3">Kg</div>
                  <div className="col-span-3">Reps</div>
                  <div className="col-span-2">RIR</div>
                  <div className="col-span-2 text-right">Done</div>
                </div>

                {ex.sets.map((st, setIdx) => (
                  <div
                    key={st.id}
                    className={`grid grid-cols-12 gap-2 items-center rounded-xl px-2 py-1.5 transition-colors ${
                      st.completed ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-[var(--surface-elevated)]'
                    }`}
                  >
                    <div className="col-span-2 flex items-center gap-1">
                      <select
                        value={st.type}
                        onChange={(e) =>
                          updateSet(exIdx, setIdx, { type: e.target.value as LoggedSet['type'] })
                        }
                        className="bg-transparent text-xs font-semibold focus:outline-none"
                      >
                        <option value="warmup">W</option>
                        <option value="working">{setIdx + 1}</option>
                        <option value="drop">D</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        step="0.5"
                        value={st.weightKg}
                        onChange={(e) =>
                          updateSet(exIdx, setIdx, { weightKg: Number(e.target.value) })
                        }
                        className="w-full rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 py-1 text-sm tabular-nums"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        value={st.reps}
                        onChange={(e) => updateSet(exIdx, setIdx, { reps: Number(e.target.value) })}
                        className="w-full rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 py-1 text-sm tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={0}
                        max={5}
                        value={st.rir}
                        onChange={(e) => updateSet(exIdx, setIdx, { rir: Number(e.target.value) })}
                        className="w-full rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 py-1 text-sm tabular-nums"
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <button
                        onClick={() =>
                          updateSet(
                            exIdx,
                            setIdx,
                            { completed: !st.completed },
                            def?.restSeconds ?? 60
                          )
                        }
                        className={`p-1.5 rounded-lg transition-colors ${
                          st.completed
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                        aria-label="Toggle set complete"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      {ex.sets.length > 1 && (
                        <button
                          onClick={() => removeSet(exIdx, setIdx)}
                          className="p-1 text-[var(--text-muted)] hover:text-rose-400"
                          aria-label="Delete set"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  onClick={() => addSet(exIdx)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Set
                </button>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span>Joint Pain (0–10):</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={ex.jointPainReported}
                    onChange={(e) => {
                      const next = session.exercises.map((item, i) =>
                        i === exIdx ? { ...item, jointPainReported: Number(e.target.value) } : item
                      );
                      onUpdateSession({ ...session, exercises: next });
                    }}
                    className="w-12 rounded bg-[var(--surface-elevated)] border border-[var(--border)] px-1.5 py-0.5 text-center tabular-nums"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ExerciseVisualModal exercise={visualEx} onClose={() => setVisualEx(null)} />
    </div>
  );
};
