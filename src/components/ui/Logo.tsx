import React from 'react';
import { cn } from '@/lib/utils';
import { brand } from '@/lib/brand';

/**
 * LATPrep logo — an original emblem (abstracted scales-of-justice inside a
 * rounded shield) plus the wordmark. Rendered as SVG so it scales crisply and
 * adapts to light/dark mode via currentColor.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} role="img" aria-label={`${brand.name} logo`}>
      <defs>
        <linearGradient id="lp-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#19A88A" />
          <stop offset="100%" stopColor="#0f876f" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#lp-grad)" />
      {/* scales */}
      <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M20 10.5v17" />
        <path d="M13 14.5h14" />
        <path d="M13 14.5 9.5 21a3.5 3.5 0 0 0 7 0z" />
        <path d="M27 14.5 23.5 21a3.5 3.5 0 0 0 7 0z" />
        <path d="M15.5 28h9" />
      </g>
      {/* gold accent dot */}
      <circle cx="20" cy="9" r="2" fill="#E8B65A" />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
  compact = false,
}: {
  className?: string;
  showWordmark?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={compact ? 'size-8' : 'size-9'} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight">
            {brand.name}
          </span>
          {!compact && (
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              LAT Preparation
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default Logo;
