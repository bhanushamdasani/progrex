import React, { useState } from 'react';
import { HomeEquipment, TrainingMode, UserProfile } from '../types';
import { haptic } from '../utils/haptics';
import { ArrowRight, Check, Dumbbell, Home, Layers, Sparkles } from 'lucide-react';

interface Props {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile) => void;
}

const HOME_EQUIP_OPTIONS: { id: HomeEquipment; label: string }[] = [
  { id: 'bodyweight', label: 'Bodyweight Only (Mat / Floor)' },
  { id: 'chair_bench', label: 'Sturdy Chair / Couch / Bench' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bands', label: 'Resistance Bands' },
  { id: 'pullup_bar', label: 'Doorway Pull-Up Bar' }
];

export const WelcomeOnboarding: React.FC<Props> = ({ initialProfile, onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<UserProfile>(initialProfile);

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
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-6 animate-[fadeIn_0.45s_ease-out]">
        {/* Animated PROGREX Brand Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full bg-[#C8F135]/20 blur-2xl animate-pulse" />
            <img
              src="/pwa-192x192.png"
              alt="PROGREX"
              className="relative w-16 h-16 rounded-2xl shadow-xl border border-white/10"
            />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-wider font-display">
              PROGRE<span className="text-[#C8F135]">X</span>
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Science-backed training, Indian nutrition &amp; daily rhythm — tailored to you.
            </p>
          </div>

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === s ? 'w-8 bg-[#C8F135]' : step > s ? 'w-4 bg-[#C8F135]/50' : 'w-4 bg-[var(--surface-muted)]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="card p-5 sm:p-6 space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8F135]">
                  Step 1 of 3 · Your Baseline
                </div>
                <h2 className="text-lg font-bold mt-0.5">Tell us about yourself</h2>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="col-span-2 text-[var(--text-muted)]">
                  Your Name
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Aarav / Priya"
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2.5 text-sm text-[var(--text)]"
                  />
                </label>

                <div className="col-span-2">
                  <span className="text-[var(--text-muted)] block mb-1">Biological Sex (for BMR &amp; nutrition)</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['male', 'female'] as const).map((sx) => (
                      <button
                        type="button"
                        key={sx}
                        onClick={() => {
                          haptic('tap');
                          setForm({ ...form, sex: sx });
                        }}
                        className={`py-2.5 rounded-xl text-xs font-bold capitalize border transition-colors ${
                          form.sex === sx
                            ? 'bg-[#C8F135] text-black border-[#C8F135]'
                            : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        {sx}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="text-[var(--text-muted)]">
                  Age
                  <input
                    type="number"
                    min={14}
                    max={85}
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                  />
                </label>

                <label className="text-[var(--text-muted)]">
                  Height (cm)
                  <input
                    type="number"
                    min={120}
                    max={230}
                    value={form.heightCm}
                    onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                  />
                </label>

                <label className="text-[var(--text-muted)]">
                  Current Weight (kg)
                  <input
                    type="number"
                    step="0.5"
                    value={form.weightKg}
                    onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                  />
                </label>

                <label className="text-[var(--text-muted)]">
                  Target Weight (kg)
                  <input
                    type="number"
                    step="0.5"
                    value={form.targetWeightKg}
                    onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                  />
                </label>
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
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8F135]">
                  Step 2 of 3 · Training Setup
                </div>
                <h2 className="text-lg font-bold mt-0.5">Where do you train?</h2>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {[
                  { id: 'gym' as TrainingMode, title: 'Commercial Gym', desc: 'Machines, cables, dumbbells & cardio', icon: Dumbbell },
                  { id: 'home' as TrainingMode, title: 'Home Workout', desc: 'Bodyweight, dumbbells, bands or chair', icon: Home },
                  { id: 'mix' as TrainingMode, title: 'Hybrid (Gym + Home Mix)', desc: '3 Gym days + 3 Home conditioning days', icon: Layers }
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
                          ? 'bg-[#C8F135]/15 border-[#C8F135] text-[var(--text)]'
                          : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-muted)]'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-[#C8F135] text-black' : 'bg-[var(--surface)]'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[var(--text)]">{m.title}</div>
                        <div className="text-xs text-[var(--text-muted)]">{m.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(form.trainingMode === 'home' || form.trainingMode === 'mix') && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Select basic equipment you have at home:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {HOME_EQUIP_OPTIONS.map((eq) => {
                      const active = form.homeEquipment.includes(eq.id);
                      return (
                        <button
                          type="button"
                          key={eq.id}
                          onClick={() => toggleHomeEq(eq.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            active
                              ? 'bg-[#C8F135]/15 border-[#C8F135] text-[#C8F135]'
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold"
                >
                  Back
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
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8F135]">
                  Step 3 of 3 · Lifestyle &amp; Fuel
                </div>
                <h2 className="text-lg font-bold mt-0.5">Final calibration</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="text-[var(--text-muted)]">
                  Primary Goal
                  <select
                    value={form.goal}
                    onChange={(e) => setForm({ ...form, goal: e.target.value as UserProfile['goal'] })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2.5 text-sm text-[var(--text)]"
                  >
                    <option value="fat_loss_recomp">Fat Loss + Muscle Retention</option>
                    <option value="muscle_gain">Lean Muscle &amp; Strength</option>
                    <option value="maintenance">Maintenance &amp; Stamina</option>
                  </select>
                </label>

                <label className="text-[var(--text-muted)]">
                  Typical Wake-Up Time
                  <input
                    type="time"
                    value={form.wakeTime}
                    onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono"
                  />
                </label>

                <label className="sm:col-span-2 text-[var(--text-muted)]">
                  Daily Step Target
                  <input
                    type="number"
                    step="500"
                    value={form.dailyStepTarget}
                    onChange={(e) => setForm({ ...form, dailyStepTarget: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] font-mono tabular-nums"
                  />
                </label>
              </div>

              <div className="rounded-xl bg-[#C8F135]/10 border border-[#C8F135]/25 p-3 text-xs text-[var(--text-muted)] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#C8F135] shrink-0 mt-0.5" />
                <span>
                  You can change your weight, equipment, Gym/Home/Mix mode, or schedule anytime in <strong>Settings</strong> — your workout &amp; diet plans will update dynamically.
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={finish}
                  className="flex-1 rounded-xl bg-[#C8F135] hover:opacity-90 text-black font-bold py-3 text-sm inline-flex items-center justify-center gap-2"
                >
                  Build My PROGREX Plan <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
