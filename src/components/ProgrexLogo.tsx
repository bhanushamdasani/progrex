import React from 'react';

interface ProgrexLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Clean, geometric PROGREX mark & wordmark.
 * Automatically adapts contrast for Dark Mode and Day Mode.
 */
export const ProgrexLogo: React.FC<ProgrexLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className = ''
}) => {
  const iconDim =
    size === 'sm' ? 'w-7 h-7 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-xl' : 'w-9 h-9 rounded-xl';
  const wordmarkSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`shrink-0 overflow-hidden border border-[var(--border)] bg-[#0B0D12] dark:bg-[#111318] ${iconDim}`}
      >
        <svg
          viewBox="0 0 512 512"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <rect width="512" height="512" rx="112" fill="#0B0D12" />
          {/* Precision geometric P */}
          <path
            d="M198 144 H322 C370 144 396 174 388 218 C380 264 342 292 294 292 H242 L212 368 H160 L222 212 H296 C322 212 336 198 338 182 C340 166 326 156 302 156 H184 Z"
            fill="#F8FAFC"
          />
          {/* Volt forward wing */}
          <path d="M128 256 H220 L190 318 H98 Z" fill="#C8F135" />
        </svg>
      </div>

      {showWordmark && (
        <span className={`font-display font-extrabold tracking-[0.08em] text-[var(--text)] ${wordmarkSize}`}>
          PROGRE<span className="text-[var(--accent-text)]">X</span>
        </span>
      )}
    </div>
  );
};
