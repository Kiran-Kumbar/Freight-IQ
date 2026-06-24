'use client';

import { cn } from '@/lib/utils';

export interface SpinnerProps {
  size?:      'xs' | 'sm' | 'md' | 'lg';
  color?:     'accent' | 'white' | 'primary' | 'muted';
  className?: string;
}

const sizeClasses = {
  xs: 'w-3 h-3 border-[1.5px]',
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[3px]',
};

const colorClasses = {
  accent:  'border-accent/20  border-t-accent',
  white:   'border-white/30   border-t-white',
  primary: 'border-primary/20 border-t-primary',
  muted:   'border-slate-200  border-t-slate-400',
};

export function Spinner({ size = 'md', color = 'accent', className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block rounded-full animate-spin',
        sizeClasses[size],
        colorClasses[color],
        className,
      )}
    />
  );
}

// ── Full-page loading overlay ─────────────────────────────────
export function LoadingScreen({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50 gap-4">
      <Spinner size="lg" />
      <p className="text-sm text-text-secondary">{message}</p>
    </div>
  );
}
