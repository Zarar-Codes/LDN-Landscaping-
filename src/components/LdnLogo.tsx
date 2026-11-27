interface LdnLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Refined architectural lockup for LDN Landscaping & Construction.
 * Designed as a single drop-in component so the original LDN logo asset
 * can be substituted directly when publishing with authorised brand files.
 */
export function LdnLogo({variant = 'dark', className = ''}: LdnLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`inline-flex h-9 w-9 items-center justify-center border transition-colors ${
          isLight
            ? 'border-white/25 bg-white/10 text-white'
            : 'border-[#1F4A37]/25 bg-[#1F4A37] text-[#F7F6F2]'
        }`}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Architectural stone-grid & foliage monogram */}
          <path
            d="M4 19V5H7.2V16.2H12.5V19H4Z"
            fill="currentColor"
          />
          <path
            d="M14.2 5H17.4C19.6 5 21 6.5 21 9.2V14.8C21 17.5 19.6 19 17.4 19H14.2V5ZM17.1 16.4C17.9 16.4 18.3 15.8 18.3 14.6V9.4C18.3 8.2 17.9 7.6 17.1 7.6H16.9V16.4H17.1Z"
            fill="currentColor"
            opacity="0.88"
          />
          <rect x="4" y="20.5" width="17" height="1.5" fill="#9C7C4E" />
        </svg>
      </span>
      <span
        className={`font-display text-[15px] sm:text-base font-bold tracking-[-0.02em] whitespace-nowrap ${
          isLight ? 'text-white' : 'text-[#181C1A]'
        }`}
      >
        LDN Landscaping
      </span>
    </span>
  );
}
