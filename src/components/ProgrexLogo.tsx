import React from 'react';

interface ProgrexLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showBadge?: boolean;
  className?: string;
}

/**
 * Theme-adaptive PROGREX vector brand mark & wordmark.
 * Adapts automatically between Dark Mode (#0B0D12 + #C8F135 Volt)
 * and Day/Light Mode (crisp slate/white + high-contrast #5E8F00/#84CC16).
 */
export const ProgrexLogo: React.FC<ProgrexLogoProps> = ({
  size = 'md',
  showWordmark = true,
  showBadge = false,
  className = ''
}) => {
  const iconDim =
    size === 'sm' ? 'w-7 h-7 rounded-lg' : size === 'lg' ? 'w-14 h-14 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const wordmarkSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-3xl' : 'text-lg';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`relative shrink-0 overflow-hidden border border-[var(--border)] shadow-sm transition-transform duration-300 ${iconDim} bg-[#0B0D12] dark:bg-[#0B0D12]`}
      >
        {/* Subtle top-edge specular highlight */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/30" />
        <svg
          viewBox="0 0 512 512"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="progrex-bg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#141821" />
              <stop offset="100%" stopColor="#07080B" />
            </linearGradient>
            <linearGradient id="progrex-p" x1="164" y1="140" x2="360" y2="368" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="progrex-volt" x1="104" y1="252" x2="236" y2="322" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D9FF54" />
              <stop offset="100%" stopColor="#9ED400" />
            </linearGradient>
          </defs>

          <rect width="512" height="512" rx="116" fill="url(#progrex-bg)" />
          {/* Precision subtle corner grid ring */}
          <rect
            x="16"
            y="16"
            width="480"
            height="480"
            rx="102"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="4"
          />

          {/* Dynamic kinetic P monogram */}
          <path
            d="M198 142 H324 C372 142 398 172 390 218 C382 264 344 294 294 294 H240 L210 370 H156 L220 210 H296 C322 210 338 196 340 180 C342 164 328 154 302 154 H184 Z"
            fill="url(#progrex-p)"
          />
          {/* High-velocity Volt forward wing */}
          <path
            d="M124 256 H220 L188 320 H92 Z"
            fill="url(#progrex-volt)"
          />
          {/* Micro kinetic spark dot */}
          <circle cx="386" cy="144" r="14" fill="#C8F135" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className={`font-display font-extrabold tracking-[0.08em] text-[var(--text)] ${wordmarkSize}`}>
              PROGRE<span className="text-[var(--accent-text)]">X</span>
            </span>
            {showBadge && (
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
                OS
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
