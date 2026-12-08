import React from 'react';
import { Exercise } from '../types';
import { ExerciseDiagram } from './ExerciseDiagram';
import { MuscleAnatomySvg } from './MuscleAnatomySvg';
import { PostureSequenceSvg } from './PostureSequenceSvg';
import { X, ShieldCheck, AlertTriangle } from 'lucide-react';

interface Props {
  exercise: Exercise | null;
  onClose: () => void;
}

export const ExerciseVisualModal: React.FC<Props> = ({ exercise, onClose }) => {
  if (!exercise) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 shadow-2xl space-y-5 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-3">
            <ExerciseDiagram type={exercise.svgType} className="w-12 h-12" />
            <div>
              <h2 className="text-lg font-bold leading-snug">{exercise.name}</h2>
              <p className="text-xs text-[var(--text-muted)]">
                {exercise.equipment} · {exercise.defaultSets} × {exercise.repRange[0]}–{exercise.repRange[1]} · Tempo {exercise.tempo}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text)]"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Animated GIF + Posture Sequence + Muscle Map */}
        {exercise.gifUrl && (
          <div className="rounded-xl bg-white p-3 flex flex-col items-center justify-center">
            <img
              src={exercise.gifUrl}
              alt={exercise.name}
              className="max-h-44 object-contain rounded-lg"
            />
            <span className="text-[10px] text-slate-500 mt-1">
              Animation © Gym visual (exercises-dataset)
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3.5 flex flex-col justify-center gap-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-center">
              Posture &amp; Movement Path
            </div>
            <PostureSequenceSvg type={exercise.svgType} />
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-center mb-1">
              Muscles Trained
            </div>
            <MuscleAnatomySvg primary={exercise.primaryMuscle} secondary={exercise.secondaryMuscles} />
          </div>
        </div>

        {/* Minimal 3-Step How To Do It */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 space-y-1">
            <div className="font-semibold text-emerald-400">1. Setup</div>
            <p className="text-[var(--text-muted)] leading-relaxed">{exercise.setup}</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 space-y-1">
            <div className="font-semibold text-blue-400">2. Movement</div>
            <p className="text-[var(--text-muted)] leading-relaxed">{exercise.movement}</p>
          </div>
          <div className="rounded-xl bg-[var(--surface-elevated)] p-3 space-y-1">
            <div className="font-semibold text-violet-400">3. Breathing &amp; ROM</div>
            <p className="text-[var(--text-muted)] leading-relaxed">{exercise.breathing} {exercise.rangeOfMotion}</p>
          </div>
        </div>

        {/* Mistakes & Joint Safety */}
        <div className="space-y-2 text-xs">
          <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">Avoid: </strong>
              <span className="text-[var(--text-muted)]">{exercise.commonMistakes.join(' • ')}</span>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-300">Joint Safety: </strong>
              <span className="text-[var(--text-muted)]">{exercise.jointNotes}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
