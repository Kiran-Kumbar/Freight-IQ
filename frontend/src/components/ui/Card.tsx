'use client';

import { cn } from '@/lib/utils';

// ── Card ──────────────────────────────────────────────────────
export interface CardProps {
  className?:  string;
  padding?:    'none' | 'sm' | 'md' | 'lg';
  shadow?:     'sm' | 'md' | 'lg' | 'none';
  border?:     boolean;
  children:    React.ReactNode;
  onClick?:    () => void;
}

const paddingClasses = {
  none: '',
  sm:   'p-4',
  md:   'p-5',
  lg:   'p-6',
};

const shadowClasses = {
  none: '',
  sm:   'shadow-card',
  md:   'shadow-card-md',
  lg:   'shadow-card-lg',
};

export function Card({
  className,
  padding = 'md',
  shadow = 'sm',
  border = true,
  children,
  onClick,
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-surface rounded-xl',
        paddingClasses[padding],
        shadowClasses[shadow],
        border && 'border border-border',
        onClick && 'cursor-pointer transition-shadow hover:shadow-card-md',
        className,
      )}
    >
      {children}
    </div>
  );
}

// ── CardHeader ────────────────────────────────────────────────
export interface CardHeaderProps {
  title:       React.ReactNode;
  subtitle?:   React.ReactNode;
  action?:     React.ReactNode;
  className?:  string;
}

export function CardHeader({ title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4 mb-5', className)}>
      <div>
        <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        {subtitle && <p className="text-sm text-text-secondary mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

// ── CardDivider ───────────────────────────────────────────────
export function CardDivider({ className }: { className?: string }) {
  return <hr className={cn('border-border -mx-5 my-4', className)} />;
}

// ── StatCard ──────────────────────────────────────────────────
export interface StatCardProps {
  label:       string;
  value:       React.ReactNode;
  icon?:       React.ReactNode;
  trend?:      { value: number; label?: string };
  className?:  string;
}

export function StatCard({ label, value, icon, trend, className }: StatCardProps) {
  const isPositive = trend && trend.value >= 0;
  return (
    <Card className={cn('flex items-start gap-4', className)}>
      {icon && (
        <div className="p-2.5 rounded-lg bg-accent/10 text-accent flex-shrink-0">
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-secondary">{label}</p>
        <p className="font-mono text-2xl font-bold text-text-primary mt-1">{value}</p>
        {trend && (
          <p className={cn('text-xs mt-1', isPositive ? 'text-success' : 'text-danger')}>
            {isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%{trend.label ? ` ${trend.label}` : ''}
          </p>
        )}
      </div>
    </Card>
  );
}
