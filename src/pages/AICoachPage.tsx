import React, { useState } from 'react';
import { AppState } from '../types';
import {
  calculateNutritionTargets,
  calculateReadiness,
  computeWeightSeries,
  sumNutritionDay
} from '../utils/calculations';
import { getTodayISO } from '../data/defaultData';
import { Bot, Send, Sparkles } from 'lucide-react';

interface Props {
  state: AppState;
}

interface ChatMsg {
  role: 'user' | 'coach';
  text: string;
}

const SUGGESTED_PROMPTS = [
  'What should I train today?',
  'How much protein have I consumed and what can I eat tonight?',
  'Which exercise should replace leg press if my knee hurts?',
  'Why has my weight stalled or fluctuated?',
  'Should I train hard if I slept poorly?'
];

export const AICoachPage: React.FC<Props> = ({ state }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'coach',
      text: `Hello ${state.profile.name}. I am your context-aware AetherFit Coach. I read your logged workouts, Indian vegetarian nutrition, sleep/readiness, weight trends, and the verified Research Library — and I work 100% offline. Ask me anything about today's training, protein, knee/elbow substitutions, or sleep.`
    }
  ]);

  const answerQuestion = (qRaw: string): string => {
    const q = qRaw.toLowerCase();
    const today = getTodayISO();
    const dayIdx = (new Date().getDay() + 6) % 7;
    const plan = state.workoutPlan[dayIdx] ?? state.workoutPlan[0];
    const targets = calculateNutritionTargets(state.profile);
    const todayNutr = sumNutritionDay(state.nutritionLogs[today]);
    const readiness = calculateReadiness(state.sleepLogs[today]);
    const weightSeries = computeWeightSeries(state.bodyMetrics);
    const latestWeight = weightSeries[weightSeries.length - 1];

    if (q.includes('train today') || q.includes('workout today')) {
      return `**Personal Data Analysis:** Today is ${plan.dayName}: *${plan.title}* (${plan.estimatedDurationMin} min). Your estimated readiness is **${readiness.score}/100 (${readiness.label})** with ${readiness.totalSleepHours}h sleep logged.\n\n**Coaching Suggestion:** ${readiness.recommendation}\n\n**Scientific Evidence:** ACSM (2009, SRC-05) & Muñoz-Martínez et al. (2017, SRC-08) support structured antagonist circuits (45–75s rest) for simultaneous strength and conditioning in beginners.`;
    }

    if (q.includes('protein') || q.includes('eat tonight') || q.includes('food')) {
      const remainingP = Math.max(0, Math.round(targets.proteinGrams - todayNutr.protein));
      const remainingKcal = Math.max(0, targets.calorieTarget - todayNutr.kcal);
      return `**Personal Data Analysis:** You have logged **${todayNutr.protein}g / ${targets.proteinGrams}g protein** and **${todayNutr.kcal} / ${targets.calorieTarget} kcal** today. Remaining: **~${remainingP}g protein** (~${remainingKcal} kcal).\n\n**Vegetarian Options to Close the Gap:**\n• 50g (dry) Soy Chunks curry = **26g protein**, 172 kcal\n• 100g Low-Fat Paneer = **20g protein**, 205 kcal\n• 1 scoop Whey in water = **24.5g protein**, 126 kcal\n• 150g High-Protein Curd + 40g Roasted Chana = **22g protein**, 257 kcal\n\n**Scientific Evidence:** ISSN Protein Position Stand (Jäger et al., 2017, SRC-12) recommends 20–40g leucine-rich protein feedings every 3–4 hours.`;
    }

    if (q.includes('knee') || q.includes('leg press') || q.includes('elbow') || q.includes('pain')) {
      return `**Joint-Friendly Substitution:**\n• **Knee discomfort:** Replace Leg Extension or deep Leg Press with **Dumbbell Romanian Deadlift (RDL)**, **Seated Leg Curl**, or **Glute Bridges** (minimal anterior knee shear) and **Stationary Cycling** with seat set to hip height.\n• **Elbow discomfort:** Use **Neutral-Grip Dumbbell Press**, **Neutral-Grip Lat Pulldown**, **Seated Cable Row**, and **Cable Rope Pushdowns**.\n\n**Medical Disclaimer:** I cannot diagnose injuries. If joint pain persists above 4/10 or causes swelling/locking, please consult a qualified physiotherapist or sports physician.`;
    }

    if (q.includes('weight') || q.includes('stall') || q.includes('plateau') || q.includes('muscle')) {
      const avgText = latestWeight ? `Current: ${latestWeight.weightKg} kg, 7-day avg: ${latestWeight.avg7} kg.` : `Current baseline: ${state.profile.weightKg} kg.`;
      return `**Personal Data Analysis:** ${avgText} Logged days: ${weightSeries.length}.\n\n**Estimated Calculations & Guidance:** Single-day scale spikes are usually water/glycogen/sodium shifts, not fat gain. Only adjust calories (±150 kcal) if your **7-day moving average** stalls for 14–21 consecutive days despite ≥80% calorie/step adherence.\n\n**Scientific Evidence:** Hall & Kahan (2018, SRC-03) & Aragon et al. (2017, SRC-01) highlight adaptive thermogenesis and why trend-based tracking beats daily reactions.`;
    }

    if (q.includes('sleep') || q.includes('tired') || q.includes('study')) {
      return `**Personal Data Analysis:** Total 24h sleep logged today: **${readiness.totalSleepHours}h** (Est. debt: ${readiness.sleepDebtHours}h). Readiness: **${readiness.score}/100**.\n\n**Coaching Suggestion:** If sleep is <5.5–6.0h, reduce working sets by ~30%, avoid pushing to failure (stay at 3 RIR), and use 25-min Pomodoro study blocks instead of 50-min deep work.\n\n**Scientific Evidence:** Nedeltcheva et al. (2010, SRC-17) showed 5.5h vs 8.5h sleep in a deficit reduces fat loss and increases lean mass loss; Drake et al. (2013, SRC-19) recommends cutting caffeine ≥6–8h before bed.`;
    }

    return `**Context Summary for ${state.profile.name}:**\n• Today's Plan: ${plan.title}\n• Nutrition: ${todayNutr.kcal}/${targets.calorieTarget} kcal · ${todayNutr.protein}/${targets.proteinGrams}g protein\n• Readiness Est.: ${readiness.score}/100 (${readiness.totalSleepHours}h sleep)\n\nAsk specifically about *today's workout*, *remaining protein*, *knee/elbow substitutions*, *weight trends*, or *sleep & study* for a detailed evidence-backed breakdown.`;
  };

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = answerQuestion(trimmed);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'coach', text: reply }]);
    setInput('');
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Bot className="w-6 h-6 text-emerald-400" /> AI Fitness Coach
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Context-aware offline coaching engine linked to your profile, logs, and verified Research Library.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => handleSend(p)}
            className="text-xs rounded-full bg-[var(--surface)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors inline-flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" /> {p}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 h-[460px] overflow-y-auto space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                m.role === 'user'
                  ? 'bg-emerald-500 text-slate-950 font-medium'
                  : 'bg-[var(--surface-elevated)] border border-[var(--border)]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about today's workout, protein, knee pain, sleep, or evidence..."
          className="flex-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-3 inline-flex items-center gap-2 text-sm"
        >
          <Send className="w-4 h-4" /> Send
        </button>
      </form>
    </div>
  );
};
