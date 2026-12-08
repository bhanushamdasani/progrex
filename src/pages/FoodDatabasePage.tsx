import React, { useMemo, useState } from 'react';
import { FoodItem } from '../types';
import { INDIAN_VEG_FOODS } from '../data/foods';
import { Plus, Search } from 'lucide-react';

interface Props {
  customFoods: FoodItem[];
  onAddCustomFood: (food: FoodItem) => void;
}

export const FoodDatabasePage: React.FC<Props> = ({ customFoods, onAddCustomFood }) => {
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<'all' | 'raw_dry' | 'cooked_prepared'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [servingSize, setServingSize] = useState(100);
  const [kcal, setKcal] = useState(150);
  const [protein, setProtein] = useState(10);
  const [carbs, setCarbs] = useState(15);
  const [fat, setFat] = useState(5);
  const [fibre] = useState(3);
  const [foodState, setFoodState] = useState<'raw_dry' | 'cooked_prepared'>('cooked_prepared');

  const allFoods = useMemo(() => [...INDIAN_VEG_FOODS, ...customFoods], [customFoods]);
  const filtered = useMemo(() => {
    return allFoods.filter((f) => {
      if (stateFilter !== 'all' && f.state !== stateFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [allFoods, query, stateFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddCustomFood({
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category: 'Snacks & Meals',
      servingSize,
      servingUnit: 'g',
      state: foodState,
      kcal,
      protein,
      carbs,
      fat,
      fibre,
      source: 'Manufacturer Label',
      costINR: 20
    });
    setName('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Indian Vegetarian Food Database</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Verified against IFCT 2017 (NIN/ICMR) & USDA. Raw/dry vs. cooked weights are explicitly separated.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Custom Food
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            placeholder="Food name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="col-span-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm"
          />
          <select
            value={foodState}
            onChange={(e) => setFoodState(e.target.value as 'raw_dry' | 'cooked_prepared')}
            className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm"
          >
            <option value="raw_dry">Raw / Dry</option>
            <option value="cooked_prepared">Cooked / Prepared</option>
          </select>
          <input type="number" value={servingSize} onChange={(e) => setServingSize(Number(e.target.value))} placeholder="Serving (g)" className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm" />
          <input type="number" value={kcal} onChange={(e) => setKcal(Number(e.target.value))} placeholder="kcal" className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm" />
          <input type="number" value={protein} onChange={(e) => setProtein(Number(e.target.value))} placeholder="Protein (g)" className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm" />
          <input type="number" value={carbs} onChange={(e) => setCarbs(Number(e.target.value))} placeholder="Carbs (g)" className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm" />
          <input type="number" value={fat} onChange={(e) => setFat(Number(e.target.value))} placeholder="Fat (g)" className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm" />
          <button type="submit" className="col-span-2 sm:col-span-4 rounded-xl bg-emerald-500 text-slate-950 font-semibold py-2 text-sm">
            Save Food Item
          </button>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Filter foods..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-[var(--surface)] border border-[var(--border)] pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value as 'all' | 'raw_dry' | 'cooked_prepared')}
          className="rounded-xl bg-[var(--surface)] border border-[var(--border)] px-3 py-2 text-sm"
        >
          <option value="all">All States</option>
          <option value="raw_dry">Raw / Dry Only</option>
          <option value="cooked_prepared">Cooked / Prepared Only</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase">
            <tr>
              <th className="p-3.5">Food</th>
              <th className="p-3.5">State</th>
              <th className="p-3.5">Serving</th>
              <th className="p-3.5">kcal</th>
              <th className="p-3.5">Protein</th>
              <th className="p-3.5">Carbs</th>
              <th className="p-3.5">Fat</th>
              <th className="p-3.5">Fibre</th>
              <th className="p-3.5">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] tabular-nums">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-[var(--surface-elevated)]/60">
                <td className="p-3.5 font-semibold">{f.name}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${f.state === 'raw_dry' ? 'bg-blue-500/15 text-blue-400' : 'bg-amber-500/15 text-amber-400'}`}>
                    {f.state === 'raw_dry' ? 'Raw / Dry' : 'Cooked'}
                  </span>
                </td>
                <td className="p-3.5">{f.servingSize} {f.servingUnit}</td>
                <td className="p-3.5 font-semibold">{f.kcal}</td>
                <td className="p-3.5 text-emerald-400 font-semibold">{f.protein}g</td>
                <td className="p-3.5">{f.carbs}g</td>
                <td className="p-3.5">{f.fat}g</td>
                <td className="p-3.5">{f.fibre}g</td>
                <td className="p-3.5 text-[var(--text-muted)]">{f.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
