'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Truck, User, Calendar, CheckCircle, IndianRupee, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { getStatusColor, getStatusLabel, formatDateTime, formatCurrency } from '@/lib/utils';

export interface ShipmentDetailPanelProps {
  shipmentId: string | null;
  onClose: () => void;
  // In a real app we would fetch the data or pass the whole object. Let's assume we pass the object.
  shipment?: any;
}

export function ShipmentDetailPanel({ shipmentId, onClose, shipment }: ShipmentDetailPanelProps) {
  if (!shipmentId || !shipment) return null;

  return (
    <AnimatePresence>
      {shipmentId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: '100%', boxShadow: '-4px 0 24px rgba(0,0,0,0)' }}
            animate={{ x: 0, boxShadow: '-4px 0 24px rgba(0,0,0,0.1)' }}
            exit={{ x: '100%', boxShadow: '-4px 0 24px rgba(0,0,0,0)' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-surface z-50 overflow-y-auto border-l border-border"
          >
            <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-surface/80 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-text-primary font-mono">{shipment.shipmentNumber}</h2>
                <Badge variant={getStatusColor(shipment.status)} size="sm" dot>
                  {getStatusLabel(shipment.status)}
                </Badge>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-text-secondary hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* Route */}
              <div className="bg-slate-50 rounded-xl p-4 border border-border">
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">Route Info</h3>
                <div className="relative">
                  <div className="absolute left-2.5 top-3 bottom-3 w-px bg-border" />
                  <div className="flex items-start gap-4 mb-4 relative z-10">
                    <div className="w-5 h-5 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{shipment.origin?.city || 'Origin'}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{shipment.origin?.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 relative z-10">
                    <div className="w-5 h-5 rounded-full bg-green-100 border border-green-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{shipment.destination?.city || 'Destination'}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{shipment.destination?.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-border">
                  <div className="flex items-center gap-2 text-text-muted mb-2">
                    <User className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Customer</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary">{shipment.customer?.name || 'Unknown'}</p>
                  <p className="text-xs text-text-secondary">{shipment.customer?.company}</p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-border">
                  <div className="flex items-center gap-2 text-text-muted mb-2">
                    <FileText className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Cargo</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary truncate">{shipment.cargo?.description}</p>
                  <p className="text-xs text-text-secondary">{shipment.cargo?.weight} kg</p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-border">
                  <div className="flex items-center gap-2 text-text-muted mb-2">
                    <Truck className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Fleet</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary">{shipment.assignedDriver?.user?.name || 'Unassigned'}</p>
                  <p className="text-xs text-text-secondary font-mono">{shipment.assignedTruck?.registrationNumber || 'No Truck'}</p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-border">
                  <div className="flex items-center gap-2 text-text-muted mb-2">
                    <IndianRupee className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Freight Rate</span>
                  </div>
                  <p className="text-sm font-bold text-accent">{formatCurrency(shipment.freightRate || 0)}</p>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">Timeline</h3>
                <div className="space-y-4 pl-1">
                  {(shipment.timeline || []).slice().reverse().map((event: any, i: number) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-accent/10 mt-1.5" />
                        {i !== shipment.timeline.length - 1 && <div className="w-px h-full bg-border mt-2" />}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-medium text-text-primary">{event.note || event.status}</p>
                        <p className="text-xs text-text-muted mt-0.5">{formatDateTime(event.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-border flex flex-col gap-3">
                {shipment.status === 'PENDING_ASSIGNMENT' && (
                  <button className="w-full py-2.5 rounded-xl bg-accent text-white font-medium hover:bg-accent-dark transition-colors">
                    Assign Driver & Truck
                  </button>
                )}
                {shipment.status !== 'DELIVERED' && shipment.status !== 'PENDING_ASSIGNMENT' && (
                  <button className="w-full py-2.5 rounded-xl border border-accent text-accent font-medium hover:bg-accent/5 transition-colors">
                    Update Status
                  </button>
                )}
                {shipment.status === 'DELIVERED' && (
                  <button className="w-full py-2.5 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 transition-colors">
                    Generate Invoice
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
