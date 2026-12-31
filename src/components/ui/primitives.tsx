import React from 'react';
import { cn } from '@/lib/utils';

/* ── Card ──────────────────────────────────────────────────────── */
export function Card({
  className,
  interactive,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]',
        interactive &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-5 sm:p-6', className)} {...rest}>
      {children}
    </div>
  );
}

/* ── Pill / Tag ────────────────────────────────────────────────── */
type Tone = 'brand' | 'gold' | 'pine' | 'neutral' | 'success' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  brand: 'bg-brand-500/12 text-brand-700 dark:text-brand-300 ring-brand-500/25',
  gold: 'bg-gold-500/15 text-gold-700 dark:text-gold-300 ring-gold-500/30',
  pine: 'bg-pine-500/12 text-pine-500 dark:text-ink-200 ring-pine-500/25',
  neutral: 'bg-ink-500/10 text-ink-700 dark:text-ink-200 ring-ink-500/20',
  success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-emerald-500/25',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/25',
  danger: 'bg-red-500/12 text-red-700 dark:text-red-300 ring-red-500/25',
};

export function Pill({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ── Progress bar ──────────────────────────────────────────────── */
export function Progress({
  value,
  className,
  tone = 'brand',
  showLabel = false,
}: {
  value: number;
  className?: string;
  tone?: 'brand' | 'gold' | 'pine';
  showLabel?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const fill = { brand: 'bg-brand-500', gold: 'bg-gold-500', pine: 'bg-pine-500' }[tone];
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-ink-500/12 dark:bg-ink-100/10"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={cn('h-full rounded-full transition-all duration-500', fill)} style={{ width: `${pct}%` }} />
      </div>
      {showLabel && <span className="text-xs font-semibold tabular-nums">{pct}%</span>}
    </div>
  );
}

/* ── Skeleton ──────────────────────────────────────────────────── */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-ink-500/10 dark:bg-ink-100/10', className)} />;
}

/* ── Empty / Error states ──────────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] px-6 py-14 text-center">
      {icon && <div className="mb-4 text-[color:var(--text-muted)]">{icon}</div>}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Section heading ───────────────────────────────────────────── */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  className?: string;
}) {
  return (
    <div className={cn(align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl', className)}>
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-bold sm:text-3xl lg:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-base text-muted">{description}</p>}
    </div>
  );
}

/* ── Alert ─────────────────────────────────────────────────────── */
export function Alert({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  children?: React.ReactNode;
}) {
  const map = {
    info: 'border-brand-500/30 bg-brand-500/8',
    success: 'border-emerald-500/30 bg-emerald-500/8',
    warning: 'border-amber-500/30 bg-amber-500/8',
    danger: 'border-red-500/30 bg-red-500/8',
  }[tone];
  return (
    <div className={cn('rounded-xl border p-4 text-sm', map)}>
      {title && <p className="mb-1 font-semibold">{title}</p>}
      {children}
    </div>
  );
}

/* ── Form fields ───────────────────────────────────────────────── */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label?: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

const inputBase =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[color:var(--text)] placeholder:text-[color:var(--text-muted)] transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25 disabled:opacity-60';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...rest }, ref) => <input ref={ref} className={cn(inputBase, className)} {...rest} />,
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...rest }, ref) => (
    <textarea ref={ref} className={cn(inputBase, 'min-h-28 resize-y', className)} {...rest} />
  ),
);
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...rest }, ref) => (
    <select ref={ref} className={cn(inputBase, 'appearance-none pr-9', className)} {...rest}>
      {children}
    </select>
  ),
);
Select.displayName = 'Select';
