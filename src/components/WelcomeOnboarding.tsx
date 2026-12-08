import React, { useMemo, useState } from 'react';
import { HomeEquipment, TrainingMode, UserProfile } from '../types';
import { calculateNutritionTargets } from '../utils/calculations';
import { haptic } from '../utils/haptics';
import { ProgrexLogo } from './ProgrexLogo';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Flame,
  Home,
  Layers,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  User,
  Zap
} from 'lucide-react';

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

const STEPS = [
  { id: 1 as const, code: '01', label: 'Baseline' },
  { id: 2 as const, code: '02', label: 'Training' },
  { id: 3 as const, code: '03', label: 'Calibration' }
];

export const WelcomeOnboarding: React.FC<Props> = ({
  initialProfile,
  theme,
  onToggleTheme,
  onComplete
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<UserProfile>(initialProfile);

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
    <div className="relative min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex flex-col overflow-x-hidden">
      {/* Subtle ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[540px] h-[300px] rounded-full bg-[#C8F135]/15 dark:bg-[#C8F135]/12 blur-[120px]" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between">
        <ProgrexLogo size="sm" showBadge />
        <button
          type="button"
          onClick={() => {
            haptic('tap');
            onToggleTheme();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] shadow-sm"
          aria-label="Toggle day or dark mode"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" /> Day Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-500" /> Dark Mode
            </>
          )}
        </button>
      </header>

      {/* Main Centered Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6">
        <div className="w-full max-w-xl space-y-5 animate-[fadeIn_0.45s_ease-out]">
          {/* Brand Hero */}
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)] text-[11px] font-bold tracking-wider uppercase">
              <Zap className="w-3 h-3" /> Adaptive Fitness OS
            </div>
            <div className="flex justify-center">
              <ProgrexLogo size="lg" />
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto">
              Science-backed training, Indian nutrition &amp; wake-time rhythm — calibrated to your body.
            </p>
          </div>

          {/* Premium 3-Step Segmented Stepper */}
          <div className="grid grid-cols-3 gap-2">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => {
                    if (s.id <= step) {
                      haptic('tap');
                      setStep(s.id);
                    }
                  }}
                  className={`rounded-xl px-3 py-2 border text-left transition-all ${
                    active
                      ? 'bg-[var(--surface)] border-[#C8F135] shadow-sm'
                      : done
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)]'
                      : 'bg-[var(--surface)]/60 border-[var(--border)] opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                    <span className={active || done ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}>
                      {s.code}
                    </span>
                    {done && <Check className="w-3 h-3 text-[var(--accent-text)]" />}
                  </div>
                  <div className="text-xs font-bold mt-0.5 truncate">{s.label}</div>
                </button>
              );
            })}
          </div>

          {/* Main Setup Card */}
          <div className="card p-5 sm:p-7 space-y-5 shadow-xl">
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                      Step 1 of 3 · Personal Profile
                    </div>
                    <h2 className="text-xl font-bold mt-0.5">Build your baseline</h2>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                    BMI <span className="text-[var(--text)] font-bold">{bmi}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="col-span-2 text-[var(--text-muted)] font-medium">
                    Your Name
                    <div className="relative mt-1.5">
                      <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Aarav / Priya"
                        className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none pl-9 pr-3 py-2.5 text-sm text-[var(--text)] font-medium"
                      />
                    </div>
                  </label>

                  <div className="col-span-2">
                    <span className="text-[var(--text-muted)] font-medium block mb-1.5">
                      Biological Sex <span className="opacity-70">(for BMR &amp; macro accuracy)</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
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
                            className={`py-2.5 rounded-xl text-xs font-bold capitalize border flex items-center justify-center gap-2 transition-all ${
                              active
                                ? 'bg-[#C8F135] text-black border-[#C8F135] shadow-sm'
                                : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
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
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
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
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>

                  <label className="text-[var(--text-muted)] font-medium">
                    Current Weight (kg)
                    <input
                      type="number"
                      step="0.5"
                      value={form.weightKg}
                      onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>

                  <label className="text-[var(--text-muted)] font-medium">
                    Target Weight (kg)
                    <input
                      type="number"
                      step="0.5"
                      value={form.targetWeightKg}
                      onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) })}
                      className="mt-1.5 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] focus:border-[#C8F135] focus:outline-none px-3 py-2.5 text-sm text-[var(--text)] font-mono tabular-nums"
                    />
                  </label>
                </div>

                {/* Live Delta Preview */}
                <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Target Trajectory</span>
                  <span className="font-mono font-bold text-[var(--accent-text)]">
                    {weightDelta === 0
                      ? 'Body Recomposition'
                      : weightDelta < 0
                      ? `${weightDelta} kg fat loss`
                      : `+${weightDelta} kg lean gain`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    haptic('tap');
                    setStep(2);
                  }}
                  className="w-full rounded-xl bg-[#C8F135] hover:opacity-95 text-black font-bold py-3.5 text-sm inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  Continue to Training Setup <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                    Step 2 of 3 · Environment &amp; Gear
                  </div>
                  <h2 className="text-xl font-bold mt-0.5">Where do you train?</h2>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    {
                      id: 'gym' as TrainingMode,
                      title: 'Commercial Gym',
                      desc: 'Machines, cables, dumbbells & progressive overload',
                      tag: 'FULL GEAR',
                      icon: Dumbbell
                    },
                    {
                      id: 'home' as TrainingMode,
                      title: 'Home Workout',
                      desc: 'Smart alternatives tailored to your home gear',
                      tag: 'ZERO COMMUTE',
                      icon: Home
                    },
                    {
                      id: 'mix' as TrainingMode,
                      title: 'Hybrid (Gym + Home Mix)',
                      desc: '3 Gym strength days + 3 Home conditioning days',
                      tag: 'BEST OF BOTH',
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
                        className={`text-left rounded-xl p-3.5 border flex items-center gap-3.5 transition-all ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[#C8F135] text-[var(--text)] shadow-sm'
                            : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--text-muted)]/40'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#C8F135] text-black' : 'bg-[var(--surface)] text-[var(--text-muted)]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[var(--text)]">{m.title}</span>
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]">
                              {m.tag}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">{m.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {(form.trainingMode === 'home' || form.trainingMode === 'mix') && (
                  <div className="space-y-2.5 pt-1 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3.5">
                    <div className="text-xs font-semibold text-[var(--text)]">
                      Select equipment available at home:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {HOME_EQUIP_OPTIONS.map((eq) => {
                        const active = form.homeEquipment.includes(eq.id);
                        return (
                          <button
                            type="button"
                            key={eq.id}
                            onClick={() => toggleHomeEq(eq.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              active
                                ? 'bg-[#C8F135] border-[#C8F135] text-black'
                                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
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
                    className="flex-1 rounded-xl bg-[#C8F135] hover:opacity-95 text-black font-bold py-3 text-sm inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    Continue to Calibration <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                    Step 3 of 3 · Rhythm &amp; Fuel
                  </div>
                  <h2 className="text-xl font-bold mt-0.5">Final calibration</h2>
                </div>

                {/* Interactive Goal Cards */}
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Primary Goal</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'fat_loss_recomp' as const, label: 'Fat Loss', sub: 'Cut + retain muscle', icon: Flame },
                      { id: 'muscle_gain' as const, label: 'Lean Gain', sub: 'Strength & size', icon: TrendingUp },
                      { id: 'maintenance' as const, label: 'Stamina', sub: 'Maintain & perform', icon: ShieldCheck }
                    ].map((g) => {
                      const Icon = g.icon;
                      const active = form.goal === g.id;
                      return (
                        <button
                          type="button"
                          key={g.id}
                          onClick={() => {
                            haptic('tap');
                            setForm({ ...form, goal: g.id });
                          }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-[var(--accent-soft)] border-[#C8F135]'
                              : 'bg-[var(--surface-elevated)] border-[var(--border)]'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 mb-1.5 ${
                              active ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                            }`}
                          />
                          <div className="text-xs font-bold">{g.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{g.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[var(--text-muted)] font-medium block">
                      Typical Wake-Up Time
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

                {/* Live Macro Calibration Preview */}
                <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3.5 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Calories</div>
                    <div className="text-sm font-mono font-bold text-[var(--accent-text)] tabular-nums">
                      {liveTargets.calorieTarget} kcal
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Protein</div>
                    <div className="text-sm font-mono font-bold tabular-nums">{liveTargets.proteinGrams}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Water</div>
                    <div className="text-sm font-mono font-bold tabular-nums">{liveTargets.waterLiters}L</div>
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-3 text-xs text-[var(--text-muted)] flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                  <span>
                    You can change your weight, equipment, Gym/Home/Mix mode, or schedule anytime in{' '}
                    <strong className="text-[var(--text)]">Settings</strong> — your workouts &amp; diet update dynamically.
                  </span>
                </div>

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
                    className="flex-1 rounded-xl bg-[#C8F135] hover:opacity-95 text-black font-bold py-3.5 text-sm inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    Launch My PROGREX Plan <ArrowRight className="w-4 h-4" />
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
