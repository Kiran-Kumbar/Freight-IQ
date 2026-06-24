'use client';

import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

const INSIGHT_ITEMS = [
  {
    icon:    TrendingUp,
    color:   'text-green-500',
    bg:      'bg-green-50',
    title:   'Route Efficiency Up',
    message: 'NH-48 corridor showing 18% better ETAs this week. Consider routing 3 more Mumbai shipments via this corridor.',
  },
  {
    icon:    AlertTriangle,
    color:   'text-amber-500',
    bg:      'bg-amber-50',
    title:   'Driver Fatigue Risk',
    message: 'Driver Ramesh K has logged 62 hrs this week. Recommend rest before next assignment on Thursday.',
  },
  {
    icon:    Lightbulb,
    color:   'text-blue-500',
    bg:      'bg-blue-50',
    title:   'Fuel Savings Opportunity',
    message: 'Consolidating 4 pending Pune deliveries into 2 trips could save ₹8,400 in fuel this week.',
  },
];

export function AIInsights() {
  const router = useRouter();

  return (
    <div className="relative bg-surface rounded-2xl border border-border overflow-hidden h-full">
      {/* Gradient border glow */}
      <div className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,.12) 0%, rgba(236,72,153,.08) 50%, rgba(59,130,246,.10) 100%)',
        }}
      />

      {/* Top strip */}
      <div className="h-1 w-full"
        style={{ background: 'linear-gradient(90deg, #8B5CF6, #EC4899, #4A90E2)' }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(139,92,246,.2), rgba(236,72,153,.15))' }}>
              <Sparkles className="w-4 h-4 text-purple-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">AI Insights</p>
              <p className="text-xs text-text-muted">This week&apos;s analysis</p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full font-medium border"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,.08), rgba(236,72,153,.06))',
              borderColor: 'rgba(139,92,246,.2)',
              color: '#8B5CF6',
            }}>
            3 insights
          </span>
        </div>

        {/* Insight cards */}
        <div className="space-y-3">
          {INSIGHT_ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.35, ease: 'easeOut' }}
                className="flex items-start gap-3 p-3 rounded-xl bg-background/60 border border-border/50
                           hover:border-border transition-colors"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg}`}>
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-text-primary mb-0.5">{item.title}</p>
                  <p className="text-xs text-text-secondary leading-relaxed">{item.message}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push('/dashboard/ai')}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                     text-sm font-semibold transition-all duration-200
                     hover:opacity-90 active:scale-[.98]"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6, #4A90E2)',
            color: 'white',
          }}
        >
          <Sparkles className="w-4 h-4" />
          Ask AI Assistant
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
