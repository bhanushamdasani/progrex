import React, { useMemo, useState } from 'react';
import { HomeEquipment, TrainingMode, UserProfile } from '../types';
import { calculateNutritionTargets } from '../utils/calculations';
import { haptic } from '../utils/haptics';
import { ProgrexLogo } from './ProgrexLogo';
import { ArrowLeft, ArrowRight, Check, Dumbbell, Home, Layers, Moon, Sun } from 'lucide-react';

interface Props {
  initialProfile: UserProfile;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onComplete: (profile: UserProfile) => void;
}

const HOME_EQUIP_OPTIONS: { id: HomeEquipment; label: string }[] = [
  { id: 'bodyweight', label: 'Bodyweight Only (Mat / Floor)' },
  { id: 'chair_bench', label: 'Sturdy Chair / Bench' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bands', label: 'Resistance Bands' },
  { id: 'pullup_bar', label: 'Doorway Pull-Up Bar' }
];

export const WelcomeOnboarding: React.FC<Props> = ({
  initialProfile,
  theme,
  onToggleTheme,
  onComplete
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<UserProfile>(initialProfile);
  const [selectedGoals, setSelectedGoals] = useState<UserProfile['goal'][]>([initialProfile.goal]);

  const toggleGoal = (id: UserProfile['goal']) => {
    haptic('tap');
    const exists = selectedGoals.includes(id);
    const next = exists ? selectedGoals.filter((g) => g !== id) : [...selectedGoals, id];
    const resolved = next.length > 0 ? next : [id];
    setSelectedGoals(resolved);
    const primaryGoal: UserProfile['goal'] = resolved.includes('fat_loss_recomp')
      ? 'fat_loss_recomp'
      : resolved.includes('muscle_gain')
      ? 'muscle_gain'
      : 'maintenance';
    setForm({ ...form, goal: primaryGoal });
  };

  const bmi = useMemo(() => {
    const h = Math.max(1.2, form.heightCm / 100);
    return Number((form.weightKg / (h * h)).toFixed(1));
  }, [form.heightCm, form.weightKg]);

  const weightDelta = Number((form.targetWeightKg - form.weightKg).toFixed(1));
  const liveTargets = useMemo(() => calculateNutritionTargets(form), [form]);

  const toggleHomeEq = (id: HomeEquipment) => {
    haptic('tap');
    const exists = form.homeEquipment.includes(id);
    const next = exists ? form.homeEquipment.filter((x) => x !== id) : [...form.homeEquipment, id];
    setForm({ ...form, homeEquipment: next.length > 0 ? next : ['bodyweight'] });
  };

  const finish = () => {
    haptic('success');
    onComplete({ ...form, onboardingCompleted: true });
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-lg mx-auto px-4 sm:px-6 pt-[calc(1.25rem+env(safe-area-inset-top))] flex items-center justify-between">
        <ProgrexLogo size="sm" />
        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onToggleTheme();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
          aria-label="Toggle day or dark mode"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5" /> Day
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" /> Dark
            </>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-6">
        <div className="w-full max-w-lg space-y-5 animate-[fadeIn_0.35s_ease-out]">
          {/* Clean Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="font-mono font-semibold">Step {step} of 3</span>
              <span>
                {step === 1 ? 'Your baseline' : step === 2 ? 'Training setup' : 'Goal & daily rhythm'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1 rounded-full transition-colors ${
                    step >= s ? 'bg-[#C8F135]' : 'bg-[var(--surface-muted)]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Card */}
          <div className="card p-5 sm:p-6 space-y-5">
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h1 className="text-xl font-bold tracking-tight">Tell us about yourself</h1>
                  <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                    BMI <strong className="text-[var(--text)]">{bmi}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="col-span-2 text-[var(--text-muted)] font-medium">
                    Name
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3.5 py-2.5 text-sm text-[var(--text)]"
                    />
                  </label>

                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)] font-medium block mb-1.5">
                      Sex (used for BMR &amp; calorie targets)
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['male', 'female'] as const).map((sx) => {
                        const active = form.sex === sx;
                        return (
                          <button
                            type="button"
                            key={sx}
                            onClick={() => {
                              haptic('tap');
                              setForm({ ...form, sex: sx });
                            }}
                            className={`py-2.5 rounded-xl text-xs font-semibold capitalize border transition-colors ${
                              active
                                ? 'bg-[#C8F135] text-black border-[#C8F135]'
                                : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                            }`}
                          >
                            {sx}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="text-[var(--text-muted)] font-medium">
                    Age
                    <input
                      type="number"
                      min={14}
                      max={85}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3.5 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>

                  <label className="text-[var(--text-muted)] font-medium">
                    Height (cm)
                    <input
                      type="number"
                      min={120}
                      max={230}
                      value={form.heightCm}
                      onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3.5 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>

                  <label className="text-[var(--text-muted)] font-medium">
                    Current Weight (kg)
                    <input
                      type="number"
                      step="0.5"
                      value={form.weightKg}
                      onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3.5 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>

                  <label className="text-[var(--text-muted)] font-medium">
                    Target Weight (kg)
                    <input
                      type="number"
                      step="0.5"
                      value={form.targetWeightKg}
                      onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3.5 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 text-[var(--text-muted)]">
                  <span>Weight goal</span>
                  <span className="font-mono font-semibold text-[var(--accent-text)]">
                    {weightDelta === 0
                      ? 'Maintain & recomposition'
                      : weightDelta < 0
                      ? `${weightDelta} kg`
                      : `+${weightDelta} kg`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    haptic('tap');
                    setStep(2);
                  }}
                  className="w-full rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold py-3 text-sm inline-flex items-center justify-center gap-2"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h1 className="text-xl font-bold tracking-tight">Where do you train?</h1>

                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    {
                      id: 'gym' as TrainingMode,
                      title: 'Commercial Gym',
                      desc: 'Machines, cables, dumbbells & cardio',
                      icon: Dumbbell
                    },
                    {
                      id: 'home' as TrainingMode,
                      title: 'Home Workout',
                      desc: 'Bodyweight, dumbbells, bands or chair',
                      icon: Home
                    },
                    {
                      id: 'mix' as TrainingMode,
                      title: 'Gym + Home Mix',
                      desc: '3 Gym days + 3 Home conditioning days',
                      icon: Layers
                    }
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = form.trainingMode === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => {
                          haptic('tap');
                          setForm({ ...form, trainingMode: m.id });
                        }}
                        className={`text-left rounded-xl p-3.5 border flex items-center gap-3 transition-colors ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[#C8F135] text-[var(--text)]'
                            : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#C8F135] text-black' : 'bg-[var(--surface)]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text)]">{m.title}</div>
                          <div className="text-xs text-[var(--text-muted)]">{m.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {(form.trainingMode === 'home' || form.trainingMode === 'mix') && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-muted)]">
                        Home equipment <span className="opacity-75">(select all that apply)</span>
                      </span>
                      <span className="font-mono font-semibold text-[var(--accent-text)]">
                        {form.homeEquipment.length} selected
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {HOME_EQUIP_OPTIONS.map((eq) => {
                        const active = form.homeEquipment.includes(eq.id);
                        return (
                          <button
                            type="button"
                            key={eq.id}
                            onClick={() => toggleHomeEq(eq.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-[#C8F135] border-[#C8F135] text-black font-semibold'
                                : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            {eq.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      haptic('tap');
                      setStep(1);
                    }}
                    className="px-4 py-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      haptic('tap');
                      setStep(3);
                    }}
                    className="flex-1 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold py-3 text-sm inline-flex items-center justify-center gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="text-xl font-bold tracking-tight">Goal &amp; daily schedule</h1>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-muted)]">
                      Goals <span className="opacity-75">(select all that apply)</span>
                    </span>
                    <span className="font-mono font-semibold text-[var(--accent-text)]">
                      {selectedGoals.length} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'fat_loss_recomp' as const, label: 'Fat Loss' },
                      { id: 'muscle_gain' as const, label: 'Lean Gain' },
                      { id: 'maintenance' as const, label: 'Stamina' }
                    ].map((g) => {
                      const active = selectedGoals.includes(g.id);
                      return (
                        <button
                          type="button"
                          key={g.id}
                          onClick={() => toggleGoal(g.id)}
                          className={`py-2.5 px-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                            active
                              ? 'bg-[#C8F135] text-black border-[#C8F135]'
                              : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 shrink-0" />}
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[var(--text-muted)] font-medium block">
                      Wake-Up Time
                      <input
                        type="time"
                        value={form.wakeTime}
                        onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                        className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2 text-sm text-[var(--text)] font-mono"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {['05:30', '06:30', '07:30', '09:00'].map((wt) => (
                        <button
                          type="button"
                          key={wt}
                          onClick={() => {
                            haptic('tap');
                            setForm({ ...form, wakeTime: wt });
                          }}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                            form.wakeTime === wt
                              ? 'bg-[#C8F135] text-black border-[#C8F135] font-bold'
                              : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                          }`}
                        >
                          {wt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[var(--text-muted)] font-medium block">
                      Daily Step Target
                      <input
                        type="number"
                        step="500"
                        value={form.dailyStepTarget}
                        onChange={(e) => setForm({ ...form, dailyStepTarget: Number(e.target.value) })}
                        className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {[8000, 10000, 12000].map((st) => (
                        <button
                          type="button"
                          key={st}
                          onClick={() => {
                            haptic('tap');
                            setForm({ ...form, dailyStepTarget: st });
                          }}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                            form.dailyStepTarget === st
                              ? 'bg-[#C8F135] text-black border-[#C8F135] font-bold'
                              : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                          }`}
                        >
                          {(st / 1000).toFixed(0)}k
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Daily Targets Preview */}
                <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] text-[var(--text-muted)]">Calories</div>
                    <div className="text-sm font-mono font-bold text-[var(--accent-text)] tabular-nums">
                      {liveTargets.calorieTarget} kcal
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--text-muted)]">Protein</div>
                    <div className="text-sm font-mono font-bold tabular-nums">{liveTargets.proteinGrams}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--text-muted)]">Water</div>
                    <div className="text-sm font-mono font-bold tabular-nums">{liveTargets.waterLiters}L</div>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)]">
                  You can update your weight, equipment, Gym/Home/Mix mode, or schedule anytime in{' '}
                  <strong className="text-[var(--text)]">Settings</strong> — your plan updates automatically.
                </p>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      haptic('tap');
                      setStep(2);
                    }}
                    className="px-4 py-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={finish}
                    className="flex-1 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold py-3 text-sm inline-flex items-center justify-center gap-2"
                  >
                    Start Plan <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
