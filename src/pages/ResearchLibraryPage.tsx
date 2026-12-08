import React, { useMemo, useState } from 'react';
import { RESEARCH_SOURCES } from '../data/research';
import { ResearchSource } from '../types';
import { ExternalLink, Search, BookMarked } from 'lucide-react';

const CATEGORIES: ('All' | ResearchSource['category'])[] = [
  'All',
  'Fat Loss',
  'Hypertrophy & Circuits',
  'Cardio & Steps',
  'Vegetarian Nutrition',
  'Sleep & Circadian',
  'Behavioural Psychology'
];

export const ResearchLibraryPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'All' | ResearchSource['category']>('All');

  const filtered = useMemo(() => {
    return RESEARCH_SOURCES.filter((s) => {
      if (cat !== 'All' && s.category !== cat) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.authors.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.doi.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, cat]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Research & Evidence Library</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Verified peer-reviewed studies, position stands (ACSM, ISSN, WHO, AASM), and clinical guidelines powering every recommendation.
        </p>
      </div>

      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by topic, author, DOI, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                cat === c
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((src) => (
          <div key={src.id} className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-blue-400">{src.id}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">
                  {src.evidenceGrade}
                </span>
                <span className="text-[var(--text-muted)]">{src.category} · {src.year}</span>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline"
              >
                DOI: {src.doi} <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <h3 className="font-bold text-base flex items-start gap-2">
              <BookMarked className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
              {src.title}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {src.authors} — <em>{src.journal}</em> (Verified {src.lastVerified})
            </p>
            <p className="text-sm leading-relaxed">{src.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3">
                <strong className="text-emerald-300 block mb-0.5">Practical Interpretation</strong>
                {src.practicalInterpretation}
              </div>
              <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-3">
                <strong className="block mb-0.5">Limitations & Context</strong>
                <span className="text-[var(--text-muted)]">{src.limitations}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
