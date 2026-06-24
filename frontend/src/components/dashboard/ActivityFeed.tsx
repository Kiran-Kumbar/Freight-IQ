'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatRelativeTime } from '@/lib/utils';
import { RotateCw, CheckCircle, Truck, Package, AlertCircle } from 'lucide-react';

export interface ActivityEvent {
  id:             string;
  shipmentNumber: string;
  status:         string;
  description:    string;
  timestamp:      string | Date;
}

const statusIcon: Record<string, typeof CheckCircle> = {
  DELIVERED:      CheckCircle,
  IN_TRANSIT:     Truck,
  LOADED:         Package,
  AT_PICKUP:      Package,
  default:        AlertCircle,
};

const statusDot: Record<string, string> = {
  DELIVERED:      'bg-green-500',
  IN_TRANSIT:     'bg-blue-500',
  AT_PICKUP:      'bg-amber-500',
  LOADED:         'bg-amber-500',
  AT_DESTINATION: 'bg-orange-500',
};

function ActivityItem({ event, index }: { event: ActivityEvent; index: number }) {
  const Icon = statusIcon[event.status] ?? statusIcon.default;
  const dot  = statusDot[event.status] ?? 'bg-slate-400';

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ delay: index * 0.04, duration: 0.3, ease: 'easeOut' }}
      className="flex items-start gap-3 group"
    >
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center pt-1">
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
        <div className="w-px flex-1 bg-border mt-1 min-h-[24px]" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-4 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm text-text-primary leading-snug">
              <span className="font-mono font-semibold text-accent">{event.shipmentNumber}</span>
              {' — '}
              <span>{event.description}</span>
            </p>
          </div>
          <span className="text-xs text-text-muted flex-shrink-0 whitespace-nowrap">
            {formatRelativeTime(new Date(event.timestamp))}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ── Demo data for when API has no activity ────────────────────
const DEMO_ACTIVITY: ActivityEvent[] = [
  { id: '1', shipmentNumber: 'SHP-001', status: 'DELIVERED',  description: 'Delivered to consignee at Mumbai', timestamp: new Date(Date.now() - 15 * 60_000) },
  { id: '2', shipmentNumber: 'SHP-002', status: 'IN_TRANSIT', description: 'Truck departed Belagavi yard',    timestamp: new Date(Date.now() - 45 * 60_000) },
  { id: '3', shipmentNumber: 'SHP-003', status: 'LOADED',     description: 'Cargo loaded — 12.5 T steel',    timestamp: new Date(Date.now() - 2 * 3600_000) },
  { id: '4', shipmentNumber: 'SHP-004', status: 'AT_PICKUP',  description: 'Driver arrived at pickup point',  timestamp: new Date(Date.now() - 3 * 3600_000) },
  { id: '5', shipmentNumber: 'SHP-005', status: 'DELIVERED',  description: 'ePOD captured successfully',     timestamp: new Date(Date.now() - 5 * 3600_000) },
];

export function ActivityFeed({ events, loading }: {
  events:  ActivityEvent[];
  loading: boolean;
}) {
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const displayEvents = events.length > 0 ? events : DEMO_ACTIVITY;

  // Tick relative times every minute
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="flex flex-col items-center pt-1">
              <div className="w-2 h-2 rounded-full bg-slate-200" />
              <div className="w-px flex-1 bg-slate-100 mt-1 h-8" />
            </div>
            <div className="flex-1 pb-4">
              <div className="h-4 bg-slate-100 rounded w-3/4 mb-1" />
              <div className="h-3 bg-slate-100 rounded w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <AnimatePresence mode="popLayout">
        {displayEvents.slice(0, 8).map((ev, i) => (
          <ActivityItem key={ev.id} event={ev} index={i} />
        ))}
      </AnimatePresence>

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <p className="text-xs text-text-muted">
          Last updated {formatRelativeTime(lastRefresh)}
        </p>
        <button
          onClick={() => setLastRefresh(new Date())}
          className="flex items-center gap-1.5 text-xs text-accent hover:text-accent-dark
                     transition-colors font-medium"
        >
          <RotateCw className="w-3 h-3" />
          Refresh
        </button>
      </div>
    </div>
  );
}
