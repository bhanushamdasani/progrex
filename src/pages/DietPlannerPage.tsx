import React, { useMemo, useState } from 'react';
import { AppState, FoodItem, LoggedFoodEntry, MealSlot } from '../types';
import { INDIAN_VEG_FOODS } from '../data/foods';
import { WEEKLY_DIET_PLAN, PlannedMeal } from '../data/weeklyDietPlan';
import { calculateNutritionTargets, sumNutritionDay } from '../utils/calculations';
import { haptic } from '../utils/haptics';
import { getTodayISO } from '../data/defaultData';
import {
  Plus,
  Trash2,
  Droplets,
  Search,
  Clock,
  CheckCircle2,
  CalendarDays,
  ListChecks,
  HeartHandshake,
  Utensils
} from 'lucide-react';

interface Props {
  state: AppState;
  onAddFoodToSlot: (date: string, slot: MealSlot, entry: LoggedFoodEntry) => void;
  onRemoveFoodFromSlot: (date: string, slot: MealSlot, entryId: string) => void;
  onApplyPlannedMeal: (date: string, meal: PlannedMeal) => void;
  onApplyFullDayPlan: (date: string, meals: PlannedMeal[]) => void;
  onAddWater: (date: string, deltaLiters: number) => void;
}

const SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Pre-Workout', 'Post-Workout', 'Dinner', 'Snacks'];

export const DietPlannerPage: React.FC<Props> = ({
  state,
  onAddFoodToSlot,
  onRemoveFoodFromSlot,
  onApplyPlannedMeal,
  onApplyFullDayPlan,
  onAddWater
}) => {
  const today = getTodayISO();
  const todayIdx = (new Date().getDay() + 6) % 7;

  const [tab, setTab] = useState<'weekly' | 'log'>('weekly');
  const [selectedDay, setSelectedDay] = useState<number>(todayIdx);
  const [toast, setToast] = useState<string | null>(null);

  const targets = calculateNutritionTargets(state.profile);
  const dayLog = state.nutritionLogs[today] ?? {
    date: today,
    meals: { Breakfast: [], Lunch: [], 'Pre-Workout': [], 'Post-Workout': [], Dinner: [], Snacks: [] },
    waterLiters: 0
  };
  const totals = sumNutritionDay(dayLog);

  const allFoods = useMemo(() => [...INDIAN_VEG_FOODS, ...state.customFoods], [state.customFoods]);
  const [activeSlot, setActiveSlot] = useState<MealSlot>('Breakfast');
  const [search, setSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem>(allFoods[0]);
  const [grams, setGrams] = useState<number>(allFoods[0].servingSize);

  const filteredFoods = useMemo(() => {
    if (!search.trim()) return allFoods;
    const q = search.toLowerCase();
    return allFoods.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));
  }, [allFoods, search]);

  const showToast = (msg: string) => {
    haptic('success');
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const computeMealMacros = (meal: PlannedMeal) => {
    return meal.items.reduce(
      (acc, item) => {
        const f = allFoods.find((x) => x.id === item.foodId);
        if (!f) return acc;
        const r = item.grams / f.servingSize;
        return {
          kcal: Math.round(acc.kcal + f.kcal * r),
          protein: Number((acc.protein + f.protein * r).toFixed(1)),
          carbs: Number((acc.carbs + f.carbs * r).toFixed(1)),
          fat: Number((acc.fat + f.fat * r).toFixed(1)),
          fibre: Number((acc.fibre + f.fibre * r).toFixed(1)),
          costINR: Math.round(acc.costINR + f.costINR * r)
        };
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, costINR: 0 }
    );
  };

  const activeDayPlan = WEEKLY_DIET_PLAN[selectedDay] ?? WEEKLY_DIET_PLAN[0];
  const dayPlanTotals = useMemo(() => {
    return activeDayPlan.meals.reduce(
      (acc, meal) => {
        const m = computeMealMacros(meal);
        return {
          kcal: acc.kcal + m.kcal,
          protein: Number((acc.protein + m.protein).toFixed(1)),
          carbs: Number((acc.carbs + m.carbs).toFixed(1)),
          fat: Number((acc.fat + m.fat).toFixed(1)),
          fibre: Number((acc.fibre + m.fibre).toFixed(1)),
          costINR: acc.costINR + m.costINR
        };
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, costINR: 0 }
    );
  }, [activeDayPlan, allFoods]);

  const handleAddSingleFood = () => {
    const ratio = grams / selectedFood.servingSize;
    onAddFoodToSlot(today, activeSlot, {
      id: `food-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: selectedFood.id,
      name: selectedFood.name,
      grams,
      kcal: Math.round(selectedFood.kcal * ratio),
      protein: Number((selectedFood.protein * ratio).toFixed(1)),
      carbs: Number((selectedFood.carbs * ratio).toFixed(1)),
      fat: Number((selectedFood.fat * ratio).toFixed(1)),
      fibre: Number((selectedFood.fibre * ratio).toFixed(1)),
      costINR: Math.round(selectedFood.costINR * ratio)
    });
    showToast(`Added ${selectedFood.name} to ${activeSlot}`);
  };

  const pct = (val: number, max: number) => Math.min(100, Math.round((val / Math.max(1, max)) * 100));

  return (
    <div className="space-y-6">
      {/* Header + Clean 2-Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Indian Vegetarian Diet Plan</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Target: <strong className="text-[var(--text)]">{targets.calorieTarget} kcal</strong> ·{' '}
            <strong className="text-emerald-400">{targets.proteinGrams}g Protein</strong> · {targets.carbGrams}g C · {targets.fatGrams}g F
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--surface)] border border-[var(--border)] p-1 self-start">
          <button
            onClick={() => setTab('weekly')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'weekly'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" /> 7-Day Meal Plan
          </button>
          <button
            onClick={() => setTab('log')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'log'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" /> Today’s Log ({totals.kcal} kcal)
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2.5 text-xs font-semibold text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* TAB 1: CLEAN 7-DAY MEAL PLAN */}
      {tab === 'weekly' && (
        <div className="space-y-5">
          {/* Mon-Sun Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {WEEKLY_DIET_PLAN.map((d) => {
              const active = selectedDay === d.dayIndex;
              return (
                <button
                  key={d.dayIndex}
                  onClick={() => setSelectedDay(d.dayIndex)}
                  className={`text-left rounded-xl px-3 py-2.5 border transition-colors ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500 text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:border-slate-500/40'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center justify-between">
                    <span>{d.dayName.slice(0, 3)}</span>
                    {d.dayIndex === todayIdx && (
                      <span className="text-[10px] text-emerald-400 font-semibold">TODAY</span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{d.meals.length} meals</div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Summary Header */}
          <div className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                {activeDayPlan.dayName} Menu
              </div>
              <h2 className="text-lg font-bold mt-0.5">{activeDayPlan.theme}</h2>
              <div className="flex flex-wrap gap-3 mt-2 text-xs tabular-nums">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] font-semibold">
                  {dayPlanTotals.kcal} kcal
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 font-semibold">
                  {dayPlanTotals.protein}g Protein
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] text-[var(--text-muted)]">
                  {dayPlanTotals.carbs}g Carbs · {dayPlanTotals.fat}g Fat · {dayPlanTotals.fibre}g Fibre
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--surface-elevated)] text-amber-400 font-semibold">
                  Est. ₹{dayPlanTotals.costINR}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onApplyFullDayPlan(today, activeDayPlan.meals);
                showToast(`Logged all ${activeDayPlan.dayName} meals to Today!`);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2.5 text-xs sm:text-sm shrink-0"
            >
              <Utensils className="w-4 h-4" /> Log Full {activeDayPlan.dayName} Plan to Today
            </button>
          </div>

          {/* Chronological Meal Cards */}
          <div className="space-y-3">
            {activeDayPlan.meals.map((meal) => {
              const macros = computeMealMacros(meal);
              return (
                <div key={`${activeDayPlan.dayIndex}-${meal.slot}`} className="card p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400">
                        <Clock className="w-3 h-3" /> {meal.time}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {meal.slot}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                        {macros.kcal} kcal · <strong className="text-emerald-400">{macros.protein}g P</strong> · {macros.carbs}g C · {macros.fat}g F
                      </span>
                      <button
                        onClick={() => {
                          onApplyPlannedMeal(today, meal);
                          showToast(`Logged ${meal.slot} (${macros.protein}g P)`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-semibold px-3 py-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" /> Log Meal
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-base">{meal.title}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{meal.prepNote}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {meal.items.map((item, idx) => {
                      const food = allFoods.find((f) => f.id === item.foodId);
                      if (!food) return null;
                      const r = item.grams / food.servingSize;
                      return (
                        <div
                          key={`${item.foodId}-${idx}`}
                          className="card-elevated px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium truncate">{food.name}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {food.state === 'raw_dry' ? 'Weigh Raw/Dry' : 'Cooked/Ready'}
                            </div>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <div className="font-semibold text-[var(--text)]">{item.grams}g/ml</div>
                            <div className="text-[11px] text-emerald-400">{(food.protein * r).toFixed(1)}g P</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: TODAY'S INTERACTIVE FOOD LOG */}
      {tab === 'log' && (
        <div className="space-y-6">
          {/* Macro Progress Bars */}
          <div className="card p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {[
                { label: 'Calories', val: totals.kcal, max: targets.calorieTarget, unit: 'kcal', color: 'bg-amber-500' },
                { label: 'Protein', val: totals.protein, max: targets.proteinGrams, unit: 'g', color: 'bg-emerald-500' },
                { label: 'Carbs', val: totals.carbs, max: targets.carbGrams, unit: 'g', color: 'bg-blue-500' },
                { label: 'Fat', val: totals.fat, max: targets.fatGrams, unit: 'g', color: 'bg-violet-500' },
                { label: 'Fibre', val: totals.fibre, max: targets.fibreGrams, unit: 'g', color: 'bg-teal-500' }
              ].map((m) => (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)] font-medium">{m.label}</span>
                    <span className="font-semibold tabular-nums">
                      {m.val}/{m.max}{m.unit}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                    <div className={`h-full ${m.color} transition-all`} style={{ width: `${pct(m.val, m.max)}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)] text-xs">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400" />
                <span>Hydration: <strong className="tabular-nums">{dayLog.waterLiters.toFixed(2)} L</strong> / {targets.waterLiters} L</span>
                <button
                  onClick={() => onAddWater(today, 0.25)}
                  className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-semibold"
                >
                  +250ml
                </button>
              </div>
              <span className="text-[var(--text-muted)]">Today’s Cost: ₹{totals.costINR}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 card p-4 space-y-3">
              <h2 className="text-sm font-semibold">Add Individual Food</h2>

              <div className="flex gap-1.5 flex-wrap">
                {SLOTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setActiveSlot(s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                      activeSlot === s
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="Search paneer, soy chunks, dal, roti..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] pl-9 pr-3 py-2 text-sm"
                />
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => {
                      setSelectedFood(food);
                      setGrams(food.servingSize);
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2 text-xs border transition-colors ${
                      selectedFood.id === food.id
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : 'bg-[var(--surface-elevated)] border-transparent hover:border-[var(--border)]'
                    }`}
                  >
                    <div className="font-semibold">{food.name}</div>
                    <div className="text-[var(--text-muted)] mt-0.5 tabular-nums">
                      {food.servingSize}{food.servingUnit} · {food.kcal} kcal · {food.protein}g P
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[var(--border)]">
                <label className="text-xs text-[var(--text-muted)]">Grams/ml:</label>
                <input
                  type="number"
                  min={1}
                  value={grams}
                  onChange={(e) => setGrams(Math.max(1, Number(e.target.value)))}
                  className="w-24 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2.5 py-1.5 text-sm tabular-nums"
                />
                <button
                  onClick={handleAddSingleFood}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2 text-sm"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {SLOTS.map((slot) => {
                const entries = dayLog.meals[slot] ?? [];
                const slotKcal = entries.reduce((a, b) => a + b.kcal, 0);
                const slotProt = entries.reduce((a, b) => a + b.protein, 0);
                return (
                  <div key={slot} className="card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-sm">{slot}</h3>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums">
                        {slotKcal} kcal · {slotProt.toFixed(1)}g P
                      </span>
                    </div>
                    {entries.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">No foods logged in {slot} yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {entries.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-xs rounded-lg bg-[var(--surface-elevated)] px-3 py-2"
                          >
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-[var(--text-muted)] tabular-nums">
                                {item.grams}g · {item.kcal} kcal · {item.protein}g P · {item.carbs}g C · {item.fat}g F
                              </div>
                            </div>
                            <button
                              onClick={() => onRemoveFoodFromSlot(today, slot, item.id)}
                              className="p-1 text-[var(--text-muted)] hover:text-rose-400"
                              aria-label="Remove food"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Guilt-Free Recovery Note */}
      <div className="card p-4 text-xs flex items-start gap-3">
        <HeartHandshake className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-[var(--text-muted)]">
          <strong className="text-[var(--text)]">Overeating Recovery Rule:</strong> Never starve, skip protein, or do punishment cardio after a heavy meal. Simply resume your next scheduled meal normally.
        </p>
      </div>
    </div>
  );
};
