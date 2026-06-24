'use client';

import { useRouter } from 'next/navigation';
import { Package, ArrowRight, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';
import type { BadgeVariant } from '@/components/ui/Badge';
import type { ActiveShipment } from '@/app/dashboard/page';

const statusVariant: Record<string, BadgeVariant> = {
  IN_TRANSIT:     'info',
  AT_PICKUP:      'warning',
  LOADED:         'warning',
  AT_DESTINATION: 'warning',
  DELIVERED:      'success',
};

export function ActiveShipments({ shipments, loading }: {
  shipments: ActiveShipment[];
  loading:   boolean;
}) {
  const router = useRouter();

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (shipments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-accent/8 flex items-center justify-center mb-4">
          <Package className="w-7 h-7 text-accent/40" />
        </div>
        <p className="text-sm font-medium text-text-secondary">No active shipments</p>
        <p className="text-xs text-text-muted mt-1">
          In-transit shipments will appear here
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <div className="space-y-2">
        {shipments.map((s, i) => (
          <motion.button
            key={s._id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.3, ease: 'easeOut' }}
            onClick={() => router.push(`/dashboard/shipments/${s._id}`)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-border
                       bg-surface hover:bg-background hover:border-accent/30
                       transition-all duration-150 text-left group"
          >
            {/* Icon */}
            <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
              <Package className="w-4 h-4 text-accent" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-semibold text-text-primary font-mono">
                  {s.shipmentNumber}
                </span>
                <Badge variant={statusVariant[s.status] ?? 'default'} size="sm" dot>
                  {s.status.replace(/_/g, ' ')}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{s.origin}</span>
                <span>→</span>
                <span className="truncate">{s.destination}</span>
              </div>
            </div>

            {/* Arrow */}
            <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-accent
                                   group-hover:translate-x-1 transition-all flex-shrink-0" />
          </motion.button>
        ))}
      </div>
    </AnimatePresence>
  );
}
