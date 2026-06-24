'use client';

import { motion } from 'framer-motion';
import { cn, formatCurrency } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

export interface StatsCardProps {
  label:       string;
  value:       string | number;
  icon:        LucideIcon;
  iconColor:   string;          // Tailwind bg class, e.g. 'bg-blue-500/15 text-blue-500'
  trend?:      { value: number; label: string };
  isCurrency?: boolean;
  index?:      number;
}

const cardVariant = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1,
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export function StatsCard({
  label, value, icon: Icon, iconColor, trend, isCurrency = false, index = 0,
}: StatsCardProps) {
  const displayValue = isCurrency
    ? formatCurrency(Number(value))
    : Number(value).toLocaleString('en-IN');

  const isPositive = trend && trend.value >= 0;

  return (
    <motion.div variants={cardVariant} custom={index}
      className="bg-surface rounded-2xl border border-border shadow-card p-5 flex flex-col gap-4
                 hover:shadow-card-md transition-shadow duration-200 group"
    >
      <div className="flex items-start justify-between">
        <div className={cn(
          'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
          iconColor,
        )}>
          <Icon className="w-5 h-5" strokeWidth={2} />
        </div>

        {trend && (
          <span className={cn(
            'text-xs font-semibold px-2 py-1 rounded-full',
            isPositive
              ? 'bg-green-50 text-green-600'
              : 'bg-red-50 text-red-600',
          )}>
            {isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>

      <div>
        <p className="font-mono text-2xl font-bold text-text-primary tracking-tight">
          {displayValue}
        </p>
        <p className="text-sm text-text-secondary mt-1">{label}</p>
        {trend && (
          <p className="text-xs text-text-muted mt-0.5">{trend.label}</p>
        )}
      </div>

      {/* Bottom accent bar */}
      <div className={cn(
        'h-0.5 rounded-full w-0 group-hover:w-full transition-all duration-500',
        iconColor.split(' ')[1]?.replace('text-', 'bg-') ?? 'bg-accent',
      )} />
    </motion.div>
  );
}

// ── Skeleton loader ───────────────────────────────────────────
export function StatsCardSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-100" />
        <div className="w-14 h-5 rounded-full bg-slate-100" />
      </div>
      <div className="w-24 h-7 rounded-lg bg-slate-100 mb-2" />
      <div className="w-32 h-4 rounded bg-slate-100" />
    </div>
  );
}
