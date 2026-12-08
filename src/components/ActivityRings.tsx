import React from 'react';

interface RingItem {
  label: string;
  valueText: string;
  percent: number; // 0-100
  color: string;
}

interface Props {
  rings: RingItem[];
}

export const ActivityRings: React.FC<Props> = ({ rings }) => {
  const size = 180;
  const center = size / 2;
  const radii = [74, 57, 40, 24];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {rings.slice(0, 4).map((ring, idx) => {
            const r = radii[idx];
            const circumference = 2 * Math.PI * r;
            const clamped = Math.max(0, Math.min(100, ring.percent));
            const offset = circumference - (clamped / 100) * circumference;

            return (
              <g key={ring.label}>
                <circle
                  cx={center}
                  cy={center}
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth={11}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={11}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="transition-all duration-700 ease-out"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full">
        {rings.map((ring) => (
          <div
            key={ring.label}
            className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ring.color }} />
              <span className="truncate font-medium">{ring.label}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-sm font-semibold tabular-nums">{ring.valueText}</span>
              <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                {Math.round(ring.percent)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
