import React from 'react';
import { Exercise } from '../types';

interface Props {
  type: Exercise['svgType'];
}

export const PostureSequenceSvg: React.FC<Props> = ({ type }) => {
  const renderPhase = (phase: 'start' | 'end') => {
    const isEnd = phase === 'end';
    const accent = isEnd ? '#10B981' : '#60A5FA';

    return (
      <svg viewBox="0 0 120 90" className="w-full h-24 stroke-current fill-none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* Subtle posture reference line */}
        <line x1="12" y1="78" x2="108" y2="78" stroke="rgba(148,163,184,0.2)" strokeWidth="1.5" />

        {type === 'press' && (
          <>
            {/* Bench / Pad */}
            <line x1="25" y1="64" x2="95" y2="64" stroke="rgba(148,163,184,0.4)" strokeWidth="3" />
            <circle cx="35" cy="54" r="5" />
            <line x1="40" y1="58" x2="78" y2="58" />
            <path d={isEnd ? 'M52 58 L52 24' : 'M52 58 L46 44 L52 44'} stroke={accent} strokeWidth="2.8" />
            <line x1="42" y1={isEnd ? 24 : 44} x2="62" y2={isEnd ? 24 : 44} stroke={accent} strokeWidth="3" />
            {isEnd && <path d="M68 42 L68 26 M65 29 L68 26 L71 29" stroke="#10B981" strokeWidth="1.5" />}
          </>
        )}

        {type === 'pull' && (
          <>
            {/* Overhead Bar */}
            <line x1="24" y1="14" x2="96" y2="14" stroke="rgba(148,163,184,0.4)" strokeWidth="3" />
            <circle cx="60" cy={isEnd ? 34 : 42} r="5" />
            <line x1="60" y1={isEnd ? 39 : 47} x2="60" y2="68" />
            <path
              d={isEnd ? 'M38 22 L46 42 L60 42 L74 42 L82 22' : 'M38 14 L48 34 L60 47 L72 34 L82 14'}
              stroke={accent}
              strokeWidth="2.6"
            />
            {isEnd && <path d="M90 22 L90 38 M87 35 L90 38 L93 35" stroke="#10B981" strokeWidth="1.5" />}
          </>
        )}

        {type === 'row' && (
          <>
            {/* Seated Cable Row posture: upright spine */}
            <line x1="58" y1="22" x2="58" y2="62" stroke="rgba(148,163,184,0.25)" strokeDasharray="3 3" strokeWidth="1.2" />
            <circle cx="58" cy="24" r="5" />
            <line x1="58" y1="29" x2="58" y2="60" />
            <line x1="58" y1="60" x2="92" y2="60" />
            <path
              d={isEnd ? 'M58 36 L46 46 L52 46' : 'M58 36 L26 44'}
              stroke={accent}
              strokeWidth="2.8"
            />
            <line x1="16" y1="44" x2={isEnd ? 48 : 26} y2="44" stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" />
            {isEnd && <path d="M30 34 L46 34 M43 31 L46 34 L43 37" stroke="#10B981" strokeWidth="1.5" />}
          </>
        )}

        {type === 'legs' && (
          <>
            {/* Hip-hinge / Leg Press knee alignment */}
            <circle cx={isEnd ? 46 : 38} cy={isEnd ? 22 : 34} r="5" />
            <path d={isEnd ? 'M46 27 L46 50' : 'M38 38 L52 52'} />
            <path d={isEnd ? 'M46 50 L62 50 L66 76' : 'M52 52 L68 50 L68 76'} stroke={accent} strokeWidth="2.8" />
            {isEnd && <path d="M78 52 L78 34 M75 37 L78 34 L81 37" stroke="#10B981" strokeWidth="1.5" />}
          </>
        )}

        {type === 'shoulder' && (
          <>
            <circle cx="60" cy="34" r="5" />
            <line x1="60" y1="39" x2="60" y2="72" />
            <path
              d={isEnd ? 'M38 14 L44 38 L76 38 L82 14' : 'M34 42 L44 42 L76 42 L86 42'}
              stroke={accent}
              strokeWidth="2.6"
            />
            {isEnd && <path d="M94 40 L94 20 M91 23 L94 20 L97 23" stroke="#10B981" strokeWidth="1.5" />}
          </>
        )}

        {type === 'curl' && (
          <>
            {/* Elbow pinned at side */}
            <circle cx="54" cy="20" r="5" />
            <line x1="54" y1="25" x2="54" y2="62" />
            <line x1="54" y1="32" x2="54" y2="48" stroke={accent} strokeWidth="2.6" />
            <line x1="54" y1="48" x2={isEnd ? 64 : 68} y2={isEnd ? 30 : 62} stroke={accent} strokeWidth="2.6" />
            <circle cx={isEnd ? 64 : 68} cy={isEnd ? 28 : 64} r="3" fill={accent} />
          </>
        )}

        {type === 'core' && (
          <>
            {/* Flat lower back Dead Bug / Plank */}
            <circle cx="28" cy="60" r="4.5" />
            <line x1="33" y1="62" x2="72" y2="62" stroke={accent} strokeWidth="2.8" />
            <path d={isEnd ? 'M44 62 L24 44 M72 62 L94 56' : 'M44 62 L44 42 M72 62 L72 44 L86 44'} stroke={accent} strokeWidth="2.2" />
          </>
        )}

        {type === 'cardio' && (
          <>
            {/* Upright posture cycling / incline walk */}
            <circle cx="56" cy="24" r="5" />
            <line x1="56" y1="29" x2="50" y2="52" />
            <path d={isEnd ? 'M50 52 L68 58 L60 72' : 'M50 52 L40 64 L48 74'} stroke={accent} strokeWidth="2.6" />
            <circle cx="58" cy="64" r="10" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2.5 text-center">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-400 mb-1">
          1. Start Posture
        </div>
        {renderPhase('start')}
      </div>
      <div className="rounded-xl bg-[var(--surface)] border border-emerald-500/30 p-2.5 text-center">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
          2. Peak / Finish
        </div>
        {renderPhase('end')}
      </div>
    </div>
  );
};
