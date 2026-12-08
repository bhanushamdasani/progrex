import React from 'react';
import { Exercise } from '../types';

interface Props {
  type: Exercise['svgType'];
  className?: string;
}

export const ExerciseDiagram: React.FC<Props> = ({ type, className = 'w-14 h-14' }) => {
  return (
    <div
      className={`flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 stroke-current fill-none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {type === 'press' && (
          <>
            <line x1="12" y1="48" x2="52" y2="48" />
            <circle cx="32" cy="22" r="5" />
            <path d="M18 32 L32 38 L46 32" />
            <line x1="14" y1="20" x2="50" y2="20" />
            <line x1="18" y1="14" x2="18" y2="26" />
            <line x1="46" y1="14" x2="46" y2="26" />
          </>
        )}
        {type === 'pull' && (
          <>
            <line x1="12" y1="12" x2="52" y2="12" />
            <path d="M22 12 L26 28 L38 28 L42 12" />
            <circle cx="32" cy="22" r="4.5" />
            <path d="M28 32 L28 52 M36 32 L36 52" />
          </>
        )}
        {type === 'row' && (
          <>
            <line x1="10" y1="34" x2="22" y2="34" />
            <circle cx="38" cy="20" r="5" />
            <path d="M36 26 L26 40 L48 40" />
            <path d="M22 34 L34 32" />
          </>
        )}
        {type === 'legs' && (
          <>
            <circle cx="24" cy="14" r="4.5" />
            <path d="M24 20 L24 34 L38 34 L42 52" />
            <line x1="14" y1="52" x2="50" y2="52" />
          </>
        )}
        {type === 'curl' && (
          <>
            <circle cx="30" cy="14" r="4.5" />
            <path d="M30 20 L30 38 L24 52 M30 38 L36 52" />
            <path d="M30 24 L42 28 L46 18" />
            <circle cx="46" cy="16" r="2.5" />
          </>
        )}
        {type === 'shoulder' && (
          <>
            <circle cx="32" cy="24" r="5" />
            <path d="M18 14 L22 28 L42 28 L46 14" />
            <line x1="14" y1="14" x2="22" y2="14" />
            <line x1="42" y1="14" x2="50" y2="14" />
            <line x1="32" y1="30" x2="32" y2="52" />
          </>
        )}
        {type === 'core' && (
          <>
            <line x1="10" y1="44" x2="54" y2="44" />
            <circle cx="18" cy="34" r="4.5" />
            <path d="M23 36 L38 36 L48 44" />
          </>
        )}
        {type === 'cardio' && (
          <>
            <circle cx="32" cy="32" r="18" />
            <path d="M20 34 L27 34 L30 24 L35 42 L39 32 L45 32" />
          </>
        )}
      </svg>
    </div>
  );
};
