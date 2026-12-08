import React, { useMemo, useState } from 'react';
import { EXERCISES } from '../data/exercises';
import datasetRaw from '../data/datasetExercises.json';
import { EquipmentType, Exercise, MuscleGroup } from '../types';
import { MuscleAnatomySvg } from '../components/MuscleAnatomySvg';
import { Search, ShieldCheck, AlertTriangle } from 'lucide-react';

interface DatasetExercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  secondaryMuscles: string[];
  equipment: string;
  gifUrl: string;
  steps: string[];
}

const DATASET_EXERCISES = datasetRaw as DatasetExercise[];

interface Props {
  availableEquipment: EquipmentType[];
}

const MUSCLES: ('All' | MuscleGroup)[] = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quadriceps',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Cardio',
  'Mobility'
];

export const ExerciseLibraryPage: React.FC<Props> = ({ availableEquipment }) => {
  const [tab, setTab] = useState<'plan' | 'dataset'>('dataset');
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<'All' | MuscleGroup>('All');
  const [jointFriendlyOnly, setJointFriendlyOnly] = useState(false);
  const [onlyMyEquipment, setOnlyMyEquipment] = useState(true);
  const [selected, setSelected] = useState<Exercise | null>(EXERCISES[0]);

  const [bodyPartFilter, setBodyPartFilter] = useState<string>('all');
  const [selectedDs, setSelectedDs] = useState<DatasetExercise | null>(DATASET_EXERCISES[0] ?? null);

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      if (muscle !== 'All' && ex.primaryMuscle !== muscle) return false;
      if (jointFriendlyOnly && (!ex.kneeFriendly || !ex.elbowFriendly)) return false;
      if (onlyMyEquipment && !availableEquipment.includes(ex.equipment)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.primaryMuscle.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, muscle, jointFriendlyOnly, onlyMyEquipment, availableEquipment]);

  const bodyParts = useMemo(
    () => ['all', ...Array.from(new Set(DATASET_EXERCISES.map((d) => d.bodyPart)))],
    []
  );

  const filteredDs = useMemo(() => {
    return DATASET_EXERCISES.filter((ex) => {
      if (bodyPartFilter !== 'all' && ex.bodyPart !== bodyPartFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.target.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, bodyPartFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Exercise Visual Library</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Animated exercise GIFs (from hasaneyldrm/exercises-dataset), muscle anatomy maps, and joint-friendly cues.
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-[var(--surface)] border border-[var(--border)] p-1 self-start">
          <button
            onClick={() => setTab('dataset')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'dataset' ? 'bg-emerald-500 text-slate-950' : 'text-[var(--text-muted)]'
            }`}
          >
            Full GIF Dataset ({DATASET_EXERCISES.length})
          </button>
          <button
            onClick={() => setTab('plan')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'plan' ? 'bg-emerald-500 text-slate-950' : 'text-[var(--text-muted)]'
            }`}
          >
            Core Plan ({EXERCISES.length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search exercises, target muscles, equipment..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] pl-9 pr-3 py-2 text-sm"
            />
          </div>
          {tab === 'plan' && (
            <>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none px-3 py-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
                <input
                  type="checkbox"
                  checked={jointFriendlyOnly}
                  onChange={(e) => setJointFriendlyOnly(e.target.checked)}
                  className="accent-emerald-500"
                />
                Knee &amp; Elbow Safe
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none px-3 py-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]">
                <input
                  type="checkbox"
                  checked={onlyMyEquipment}
                  onChange={(e) => setOnlyMyEquipment(e.target.checked)}
                  className="accent-emerald-500"
                />
                My Gym Equipment
              </label>
            </>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {tab === 'dataset'
            ? bodyParts.map((bp) => (
                <button
                  key={bp}
                  onClick={() => setBodyPartFilter(bp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap ${
                    bodyPartFilter === bp
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                  }`}
                >
                  {bp}
                </button>
              ))
            : MUSCLES.map((m) => (
                <button
                  key={m}
                  onClick={() => setMuscle(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                    muscle === m
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                  }`}
                >
                  {m}
                </button>
              ))}
        </div>
      </div>

      {/* DATASET TAB */}
      {tab === 'dataset' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredDs.map((ex) => (
              <button
                key={ex.id}
                onClick={() => setSelectedDs(ex)}
                className={`w-full text-left rounded-xl p-2.5 border transition-colors flex items-center gap-3 ${
                  selectedDs?.id === ex.id
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-slate-600'
                }`}
              >
                <img
                  src={ex.gifUrl}
                  alt={ex.name}
                  loading="lazy"
                  className="w-12 h-12 rounded-lg object-cover bg-white shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm capitalize truncate">{ex.name}</div>
                  <div className="text-xs text-[var(--text-muted)] capitalize truncate mt-0.5">
                    {ex.target} · {ex.equipment}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selectedDs && (
              <div className="card p-5 space-y-4">
                <div>
                  <h2 className="text-lg font-bold capitalize">{selectedDs.name}</h2>
                  <p className="text-xs text-[var(--text-muted)] capitalize mt-0.5">
                    Body Part: {selectedDs.bodyPart} · Target: <strong className="text-emerald-400">{selectedDs.target}</strong> · Equipment: {selectedDs.equipment}
                  </p>
                  {selectedDs.secondaryMuscles.length > 0 && (
                    <p className="text-xs text-blue-400 capitalize mt-1">
                      Secondary Muscles: {selectedDs.secondaryMuscles.join(', ')}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-white p-4 flex flex-col items-center justify-center">
                  <img
                    src={selectedDs.gifUrl}
                    alt={selectedDs.name}
                    className="max-h-60 object-contain rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 mt-1.5">
                    Animation © Gym visual (hasaneyldrm/exercises-dataset)
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Step-by-Step Form &amp; Posture
                  </h3>
                  <ol className="space-y-1.5 text-xs text-[var(--text-muted)] list-decimal list-inside">
                    {selectedDs.steps.map((step, i) => (
                      <li key={i} className="leading-relaxed">{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CORE PLAN TAB */}
      {tab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
            {filtered.map((ex) => (
              <button
                key={ex.id}
                onClick={() => setSelected(ex)}
                className={`w-full text-left rounded-xl p-3 border transition-colors flex items-center gap-3 ${
                  selected?.id === ex.id
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-slate-600'
                }`}
              >
                {ex.gifUrl && (
                  <img src={ex.gifUrl} alt={ex.name} loading="lazy" className="w-11 h-11 rounded-lg object-cover bg-white shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm truncate">{ex.name}</div>
                  <div className="text-xs text-[var(--text-muted)] flex items-center gap-2 mt-0.5">
                    <span>{ex.primaryMuscle}</span>
                    <span>·</span>
                    <span>{ex.equipment}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {selected && (
              <div className="card p-5 space-y-4">
                <div className="flex items-start gap-4">
                  {selected.gifUrl && (
                    <img src={selected.gifUrl} alt={selected.name} className="w-14 h-14 rounded-xl object-cover bg-white shrink-0" />
                  )}
                  <div>
                    <h2 className="text-lg font-bold">{selected.name}</h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Primary: {selected.primaryMuscle} · Secondary: {selected.secondaryMuscles.join(', ') || 'None'} · {selected.equipment}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--surface-elevated)]">
                        {selected.defaultSets} × {selected.repRange[0]}–{selected.repRange[1]} · Tempo {selected.tempo}
                      </span>
                      {selected.kneeFriendly && selected.elbowFriendly ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                          <ShieldCheck className="w-3 h-3" /> Joint-Friendly
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/15 text-amber-400">
                          <AlertTriangle className="w-3 h-3" /> Joint Caution
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selected.gifUrl && (
                    <div className="rounded-xl bg-white p-3 flex flex-col items-center justify-center">
                      <img src={selected.gifUrl} alt={selected.name} className="max-h-48 object-contain rounded-lg" />
                      <span className="text-[10px] text-slate-500 mt-1">© Gym visual (exercises-dataset)</span>
                    </div>
                  )}
                  <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3.5 flex flex-col justify-center">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-center mb-1">
                      Muscles Trained
                    </div>
                    <MuscleAnatomySvg primary={selected.primaryMuscle} secondary={selected.secondaryMuscles} />
                  </div>
                </div>

                <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3 text-xs text-blue-200">
                  <strong>Joint Guidance:</strong> {selected.jointNotes}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[var(--surface-elevated)] p-3">
                    <strong className="block text-[var(--text)] mb-1">Setup &amp; Starting Position</strong>
                    <p className="text-[var(--text-muted)]">{selected.setup} {selected.startingPosition}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-elevated)] p-3">
                    <strong className="block text-[var(--text)] mb-1">Movement &amp; Breathing</strong>
                    <p className="text-[var(--text-muted)]">{selected.movement} {selected.breathing}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
