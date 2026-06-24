'use client';

import { cn } from '@/lib/utils';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize    = 'sm' | 'md';

export interface BadgeProps {
  variant?:   BadgeVariant;
  size?:      BadgeSize;
  dot?:       boolean;
  className?: string;
  children:   React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-100  text-slate-700  border-slate-200',
  success: 'bg-green-50   text-green-700  border-green-200',
  warning: 'bg-amber-50   text-amber-700  border-amber-200',
  danger:  'bg-red-50     text-red-700    border-red-200',
  info:    'bg-blue-50    text-blue-700   border-blue-200',
};

const dotClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-400',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  danger:  'bg-red-500',
  info:    'bg-blue-500',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-2xs px-2 py-0.5 gap-1',
  md: 'text-xs  px-2.5 py-1 gap-1.5',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotClasses[variant])}
        />
      )}
      {children}
    </span>
  );
}
