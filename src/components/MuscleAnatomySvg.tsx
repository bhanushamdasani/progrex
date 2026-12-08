import React from 'react';
import { MuscleGroup } from '../types';

interface Props {
  primary: MuscleGroup;
  secondary?: MuscleGroup[];
}

export const MuscleAnatomySvg: React.FC<Props> = ({ primary, secondary = [] }) => {
  const getFill = (muscle: MuscleGroup) => {
    if (primary === muscle) return '#10B981'; // Emerald for primary
    if (secondary.includes(muscle)) return '#3B82F6'; // Blue for secondary
    return 'rgba(148, 163, 184, 0.16)';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-5">
        {/* FRONT VIEW */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 100 180" className="w-24 h-40">
            {/* Head & Neck */}
            <circle cx="50" cy="18" r="10" fill="rgba(148,163,184,0.18)" />
            <rect x="45" y="28" width="10" height="7" rx="2" fill="rgba(148,163,184,0.18)" />
            {/* Shoulders */}
            <ellipse cx="29" cy="43" rx="8" ry="6" fill={getFill('Shoulders')} />
            <ellipse cx="71" cy="43" rx="8" ry="6" fill={getFill('Shoulders')} />
            {/* Chest */}
            <path d="M35 37 Q50 40 65 37 L63 56 Q50 58 37 56 Z" fill={getFill('Chest')} />
            {/* Core / Abs */}
            <rect x="39" y="58" width="22" height="32" rx="4" fill={getFill('Core')} />
            {/* Biceps */}
            <rect x="20" y="49" width="8" height="22" rx="4" fill={getFill('Biceps')} />
            <rect x="72" y="49" width="8" height="22" rx="4" fill={getFill('Biceps')} />
            {/* Forearms */}
            <rect x="18" y="73" width="7" height="22" rx="3.5" fill={getFill('Forearms')} />
            <rect x="75" y="73" width="7" height="22" rx="3.5" fill={getFill('Forearms')} />
            {/* Quadriceps */}
            <path d="M36 93 L48 93 L46 132 L34 132 Z" fill={getFill('Quadriceps')} />
            <path d="M52 93 L64 93 L66 132 L54 132 Z" fill={getFill('Quadriceps')} />
            {/* Shins */}
            <rect x="35" y="135" width="9" height="32" rx="4" fill="rgba(148,163,184,0.14)" />
            <rect x="56" y="135" width="9" height="32" rx="4" fill="rgba(148,163,184,0.14)" />
          </svg>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Front</span>
        </div>

        {/* BACK VIEW */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 100 180" className="w-24 h-40">
            {/* Head & Neck */}
            <circle cx="50" cy="18" r="10" fill="rgba(148,163,184,0.18)" />
            <rect x="45" y="28" width="10" height="7" rx="2" fill="rgba(148,163,184,0.18)" />
            {/* Back / Lats */}
            <path d="M33 37 L67 37 L61 74 L39 74 Z" fill={getFill('Back')} />
            {/* Rear Shoulders */}
            <ellipse cx="29" cy="43" rx="7" ry="6" fill={getFill('Shoulders')} />
            <ellipse cx="71" cy="43" rx="7" ry="6" fill={getFill('Shoulders')} />
            {/* Triceps */}
            <rect x="20" y="49" width="8" height="22" rx="4" fill={getFill('Triceps')} />
            <rect x="72" y="49" width="8" height="22" rx="4" fill={getFill('Triceps')} />
            {/* Forearms */}
            <rect x="18" y="73" width="7" height="22" rx="3.5" fill={getFill('Forearms')} />
            <rect x="75" y="73" width="7" height="22" rx="3.5" fill={getFill('Forearms')} />
            {/* Glutes */}
            <path d="M37 76 L63 76 L65 95 L35 95 Z" fill={getFill('Glutes')} />
            {/* Hamstrings */}
            <path d="M35 97 L48 97 L46 131 L34 131 Z" fill={getFill('Hamstrings')} />
            <path d="M52 97 L65 97 L66 131 L54 131 Z" fill={getFill('Hamstrings')} />
            {/* Calves */}
            <ellipse cx="40" cy="148" rx="5.5" ry="13" fill={getFill('Calves')} />
            <ellipse cx="60" cy="148" rx="5.5" ry="13" fill={getFill('Calves')} />
          </svg>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Back</span>
        </div>
      </div>

      {/* Minimal Legend */}
      <div className="flex items-center gap-4 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Primary: <strong className="text-[var(--text)]">{primary}</strong>
        </span>
        {secondary.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            Secondary: <strong className="text-[var(--text)]">{secondary.join(', ')}</strong>
          </span>
        )}
      </div>
    </div>
  );
};
