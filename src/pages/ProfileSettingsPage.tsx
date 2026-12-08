import React, { useState } from 'react';
import { AppState, EquipmentType, HomeEquipment, TrainingMode, UserProfile } from '../types';
import { calculateNutritionTargets } from '../utils/calculations';
import { exportStateAsJson } from '../utils/storage';
import { CheckCircle2, Download, Moon, RotateCcw, Sun } from 'lucide-react';

interface Props {
  state: AppState;
  onUpdateProfile: (profile: UserProfile) => void;
  onToggleTheme: () => void;
  onImportState: (newState: AppState) => void;
  onRerunOnboarding: () => void;
}

const ALL_EQUIPMENT: EquipmentType[] = [
  'Leg Press',
  'Chest Press Machine',
  'Lat Pulldown',
  'Seated Cable Row',
  'Leg Extension',
  'Seated Leg Curl',
  'Cable Machine',
  'Dumbbells',
  'Bench',
  'Shoulder Press Machine',
  'Treadmill',
  'Stationary Cycle',
  'Smith Machine',
  'Ab Coaster',
  'Assisted Pull-up Machine',
  'Bodyweight'
];

export const ProfileSettingsPage: React.FC<Props> = ({
  state,
  onUpdateProfile,
  onToggleTheme,
  onImportState,
  onRerunOnboarding
}) => {
  const [form, setForm] = useState<UserProfile>(state.profile);
  const [saved, setSaved] = useState(false);

  const targets = calculateNutritionTargets(form);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleEquip = (eq: EquipmentType) => {
    const exists = form.availableEquipment.includes(eq);
    setForm({
      ...form,
      availableEquipment: exists
        ? form.availableEquipment.filter((item) => item !== eq)
        : [...form.availableEquipment, eq]
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && parsed.profile) {
          onImportState(parsed);
        }
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Profile & System Settings</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Every metric, schedule anchor, macro override, and equipment item is editable and updates calculations live.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRerunOnboarding}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> New Account / Setup
          </button>
          <button
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-4 py-2 text-sm font-medium"
          >
            {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-400" />}
            {state.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <label className="text-[var(--text-muted)]">
            Name
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]" />
          </label>
          <label className="text-[var(--text-muted)]">
            Age
            <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Height (cm)
            <input type="number" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Current Weight (kg)
            <input type="number" step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Target Weight (kg)
            <input type="number" step="0.5" value={form.targetWeightKg} onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Daily Step Target
            <input type="number" step="500" value={form.dailyStepTarget} onChange={(e) => setForm({ ...form, dailyStepTarget: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Study Target (hrs/day)
            <input type="number" step="0.5" value={form.studyTargetHours} onChange={(e) => setForm({ ...form, studyTargetHours: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
          <label className="text-[var(--text-muted)]">
            Food Budget (₹/day)
            <input type="number" step="10" value={form.foodBudgetINRPerDay} onChange={(e) => setForm({ ...form, foodBudgetINRPerDay: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] tabular-nums" />
          </label>
        </div>

        {/* Sex & Training Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="text-[var(--text-muted)]">
            Sex (BMR &amp; Nutrition)
            <select
              value={form.sex}
              onChange={(e) => setForm({ ...form, sex: e.target.value as 'male' | 'female' })}
              className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label className="text-[var(--text-muted)]">
            Training Mode (Auto-Updates Workout Plan)
            <select
              value={form.trainingMode}
              onChange={(e) => setForm({ ...form, trainingMode: e.target.value as TrainingMode })}
              className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]"
            >
              <option value="gym">Commercial Gym</option>
              <option value="home">Home Workout</option>
              <option value="mix">Hybrid (Gym + Home Mix)</option>
            </select>
          </label>
        </div>

        {(form.trainingMode === 'home' || form.trainingMode === 'mix') && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-muted)]">Available Home Equipment</div>
            <div className="flex flex-wrap gap-2">
              {(['bodyweight', 'chair_bench', 'dumbbells', 'bands', 'pullup_bar'] as HomeEquipment[]).map((heq) => {
                const active = form.homeEquipment.includes(heq);
                return (
                  <button
                    type="button"
                    key={heq}
                    onClick={() => {
                      const next = active ? form.homeEquipment.filter((x) => x !== heq) : [...form.homeEquipment, heq];
                      setForm({ ...form, homeEquipment: next.length ? next : ['bodyweight'] });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      active ? 'bg-[var(--accent-soft)] border-[#C8F135] text-[var(--accent-text)]' : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    {heq.replace('_', ' / ')}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Calorie & Protein Overrides */}
        <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 space-y-3">
          <div className="text-xs font-semibold">
            Calculated Targets: {targets.calorieTarget} kcal · {targets.proteinGrams}g Protein · {targets.carbGrams}g Carbs · {targets.fatGrams}g Fat
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="text-[var(--text-muted)]">
              Manual Calorie Override (leave blank for auto)
              <input
                type="number"
                value={form.calorieOverride ?? ''}
                placeholder="Auto"
                onChange={(e) =>
                  setForm({ ...form, calorieOverride: e.target.value ? Number(e.target.value) : null })
                }
                className="mt-1 w-full rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--text)]"
              />
            </label>
            <label className="text-[var(--text-muted)]">
              Manual Protein Override (g, leave blank for auto)
              <input
                type="number"
                value={form.proteinOverride ?? ''}
                placeholder="Auto"
                onChange={(e) =>
                  setForm({ ...form, proteinOverride: e.target.value ? Number(e.target.value) : null })
                }
                className="mt-1 w-full rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--text)]"
              />
            </label>
          </div>
        </div>

        {/* Available Gym Equipment */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Available Commercial Gym Equipment</div>
          <div className="flex flex-wrap gap-2">
            {ALL_EQUIPMENT.map((eq) => {
              const active = form.availableEquipment.includes(eq);
              return (
                <button
                  type="button"
                  key={eq}
                  onClick={() => toggleEquip(eq)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  {eq}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold px-5 py-2.5 text-sm">
            Save Profile Changes
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Profile Updated
            </span>
          )}
        </div>
      </form>

      {/* Data Backup & Recovery */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-base">Offline Backup & Data Portability</h2>
          <p className="text-xs text-[var(--text-muted)]">
            All data is stored locally in IndexedDB. Export a JSON snapshot anytime or restore from a backup.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => exportStateAsJson(state)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 text-xs"
          >
            <Download className="w-4 h-4" /> Export JSON Backup
          </button>
          <label className="cursor-pointer rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-4 py-2 text-xs font-semibold">
            Import Backup
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
};
