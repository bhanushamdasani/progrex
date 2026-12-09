import React, { useState } from 'react';
import { AppState, Exercise, MuscleGroup } from '../types';
import { EXERCISES } from '../data/exercises';
import { RESEARCH_SOURCES } from '../data/research';
import { ExerciseVisualModal } from '../components/ExerciseVisualModal';
import { generateDynamicScheduleForWakeTime } from '../utils/calculations';
import { switchDayToHome } from '../utils/planGenerator';
import { getTodayISO } from '../data/defaultData';
import {
  Play,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Flame,
  BookMarked,
  ExternalLink,
  Clock
} from 'lucide-react';

interface Props {
  state: AppState;
  onStartWorkout: (dayIndex: number) => void;
  onSwapExercise: (dayIndex: number, blockId: string, oldId: string, newId: string) => void;
  onResetToSciencePlan: () => void;
}

export const WorkoutPlannerPage: React.FC<Props> = ({
  state,
  onStartWorkout,
  onSwapExercise,
  onResetToSciencePlan
}) => {
  const todayIdx = (new Date().getDay() + 6) % 7;
  const [selectedDay, setSelectedDay] = useState<number>(todayIdx);
  const [visualEx, setVisualEx] = useState<Exercise | null>(null);
  const [showScience, setShowScience] = useState(false);
  const [syncedToast, setSyncedToast] = useState(false);
  const [homeOverride, setHomeOverride] = useState(false);

  const rawPlan = state.workoutPlan[selectedDay] ?? state.workoutPlan[0];
  const plan = homeOverride ? switchDayToHome(rawPlan, state.profile) : rawPlan;
  const jointAlert = state.profile.kneePainLevel >= 4 || state.profile.elbowPainLevel >= 4;
  const today = getTodayISO();
  const clockedWake = state.wakeClockInByDate?.[today];
  const dynSchedule = generateDynamicScheduleForWakeTime(clockedWake ?? state.profile.wakeTime, state.profile);

  const weeklyVolume: Partial<Record<MuscleGroup, number>> = {};
  state.workoutPlan.forEach((day) => {
    day.blocks.forEach((block) => {
      block.exercises.forEach((item) => {
        const ex = EXERCISES.find((e) => e.id === item.exerciseId);
        if (ex && ex.category !== 'Cardio' && ex.category !== 'Mobility') {
          weeklyVolume[ex.primaryMuscle] = (weeklyVolume[ex.primaryMuscle] ?? 0) + item.sets;
        }
      });
    });
  });

  return (
    <div className="space-y-5">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekly Workout Plan</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Tap any exercise to preview its animated GIF, posture, and muscles — then hit Start when you’re at the gym.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {state.profile.trainingMode !== 'home' && !rawPlan.isRecoveryDay && (
            <button
              type="button"
              onClick={() => setHomeOverride((v) => !v)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold active:scale-95 transition-all ${
                homeOverride
                  ? 'bg-[var(--accent-soft)] border-[#C6FF00] text-[var(--accent-text)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              {homeOverride ? 'Using Home Equivalents' : 'Switch Today to Home'}
            </button>
          )}
          <button
            onClick={() => {
              onResetToSciencePlan();
              setSyncedToast(true);
              setTimeout(() => setSyncedToast(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text-muted)]"
            title="Sync latest Warrior plan"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {syncedToast ? 'Synced!' : 'Sync Plan'}
          </button>
          <button
            onClick={() => onStartWorkout(selectedDay)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold px-4 py-2 text-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-current" /> At the Gym → Start
          </button>
        </div>
      </div>

      {jointAlert && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 flex items-center gap-2.5 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Joint guard active (Knee {state.profile.kneePainLevel}/10, Elbow {state.profile.elbowPainLevel}/10). Use <strong>Swap</strong> on any movement if needed.
          </span>
        </div>
      )}

      {/* Swipeable Mon-Sun Slider on Mobile, 7-Col Grid on Desktop */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-2 pb-1.5 -mx-1 px-1 md:grid md:grid-cols-7 md:overflow-visible">
        {state.workoutPlan.map((d) => {
          const active = selectedDay === d.dayIndex;
          const isToday = d.dayIndex === todayIdx;
          const hasHiit = d.blocks.some((b) => b.exercises.some((e) => e.exerciseId.startsWith('hiit-')));
          return (
            <button
              key={d.dayIndex}
              onClick={() => setSelectedDay(d.dayIndex)}
              className={`snap-start shrink-0 min-w-[116px] md:min-w-0 text-left rounded-xl px-3 py-2.5 border transition-colors ${
                active
                  ? 'bg-[var(--accent-soft)] border-[#C8F135] text-[var(--text)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:border-slate-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold gap-1">
                <span>{d.dayName.slice(0, 3)}</span>
                <div className="flex items-center gap-1">
                  {isToday && (
                    <span className="text-[9px] font-bold text-[var(--accent-text)] uppercase">Today</span>
                  )}
                  {hasHiit && <Flame className="w-3.5 h-3.5 text-amber-400" />}
                </div>
              </div>
              <div className="text-[11px] truncate mt-0.5 text-[var(--text)]">
                {d.isRecoveryDay ? 'Recovery' : d.focus.split(',')[0]}
              </div>
              <div className="text-[10px] font-mono mt-0.5">{d.estimatedDurationMin} min</div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Prepare-to-Train View */}
      <div className="card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
                <Clock className="w-3 h-3" /> Gym {dynSchedule.gymStart}–{dynSchedule.gymEnd}
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Pre-Workout Meal: {dynSchedule.mealTimes['Pre-Workout']}
              </span>
            </div>
            <h2 className="text-lg font-bold">{plan.title}</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {plan.warmUp}
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 shrink-0">
            ~{plan.estimatedDurationMin} min
          </span>
        </div>

        {/* Clean Exercise Cards with Live GIF Previews */}
        <div className="space-y-4">
          {plan.blocks.map((block) => (
            <div key={block.id} className="space-y-2">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-semibold text-[var(--text)]">{block.title}</span>
                <span className="text-[var(--text-muted)] font-mono">
                  {block.restSeconds}s rest
                </span>
              </div>

              <div className="space-y-2">
                {block.exercises.map((item) => {
                  const ex = EXERCISES.find((e) => e.id === item.exerciseId);
                  if (!ex) return null;
                  const subId = ex.substitutions[0];
                  const subEx = EXERCISES.find((e) => e.id === subId);

                  return (
                    <div
                      key={ex.id}
                      className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3 flex items-center justify-between gap-3 hover:border-emerald-500/30 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setVisualEx(ex)}
                        className="flex items-center gap-3 min-w-0 text-left flex-1"
                      >
                        {ex.gifUrl && (
                          <img
                            src={ex.gifUrl}
                            alt={ex.name}
                            loading="lazy"
                            className="w-14 h-14 rounded-lg object-cover bg-white shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{ex.name}</div>
                          <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="text-emerald-400 font-medium">{ex.primaryMuscle}</span>
                            <span>·</span>
                            <span className="font-mono tabular-nums text-[var(--text)]">
                              {item.sets} × {item.repRange[0] === item.repRange[1] ? `${item.repRange[0]}s` : `${item.repRange[0]}–${item.repRange[1]}`}
                            </span>
                            {ex.kneeFriendly && ex.elbowFriendly && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400/80">
                                <ShieldCheck className="w-3 h-3" /> Safe
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                            {ex.setup}
                          </p>
                        </div>
                      </button>

                      {subEx && (
                        <button
                          onClick={() => onSwapExercise(selectedDay, block.id, ex.id, subEx.id)}
                          title={`Swap to ${subEx.name}`}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] shrink-0"
                        >
                          <RefreshCw className="w-3 h-3" /> Swap
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-[var(--text-muted)]">
          <strong className="text-amber-300">Post-Lifting HIIT / Cardio: </strong>
          {plan.cardioPrescription}
        </div>
      </div>

      {/* Collapsible Science & References (Keeps UI Minimalistic) */}
      <div className="card">
        <button
          onClick={() => setShowScience(!showScience)}
          className="w-full p-4 flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <span className="inline-flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-emerald-400" />
            Weekly Muscle Volume &amp; Scientific References (ACSM, Willis, Robbins, Wewege, Schumann)
          </span>
          {showScience ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showScience && (
          <div className="px-4 pb-4 space-y-4 border-t border-[var(--border)] pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {Object.entries(weeklyVolume).map(([m, sets]) => (
                <div key={m} className="card-elevated p-2.5 text-xs">
                  <div className="text-[var(--text-muted)]">{m}</div>
                  <div className="font-bold tabular-nums">{sets} sets/wk</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {RESEARCH_SOURCES.filter((s) =>
                ['SRC-05', 'SRC-06', 'SRC-08', 'SRC-11', 'SRC-22', 'SRC-23', 'SRC-24', 'SRC-25'].includes(s.id)
              ).map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="card-elevated p-3 hover:border-emerald-500/40 transition-colors flex items-start justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{src.authors.split(',')[0]} ({src.year}) — {src.id}</div>
                    <div className="text-[var(--text-muted)] line-clamp-1">{src.title}</div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <ExerciseVisualModal exercise={visualEx} onClose={() => setVisualEx(null)} />
    </div>
  );
};
