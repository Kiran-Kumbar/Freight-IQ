'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Package, Search, Calendar, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

export default function TripsPage() {
  const { token } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  useEffect(() => {
    if (token) fetchTrips();
  }, [token]);

  const fetchTrips = async () => {
    try {
      const res = await fetch(`${API}/api/v1/shipments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setTrips(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrips = trips.filter(trip => {
    if (filter === 'ACTIVE') return !['DELIVERED', 'INVOICED', 'PAID'].includes(trip.status);
    if (filter === 'COMPLETED') return ['DELIVERED', 'INVOICED', 'PAID'].includes(trip.status);
    return true;
  });

  const totalEarnings = trips
    .filter(t => ['DELIVERED', 'INVOICED', 'PAID'].includes(t.status))
    .reduce((acc, curr) => acc + (curr.freightRate || 0), 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Trip History</h1>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-border">
          <p className="text-sm text-text-secondary">Total Trips</p>
          <p className="text-3xl font-bold text-text-primary mt-1">{trips.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-border">
          <p className="text-sm text-text-secondary">Estimated Earnings</p>
          <p className="text-3xl font-bold text-green-600 mt-1">
            ₹{totalEarnings.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
        {['ALL', 'ACTIVE', 'COMPLETED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              'flex-1 py-2 text-sm font-semibold rounded-lg transition-colors',
              filter === f ? 'bg-white shadow text-primary' : 'text-slate-500 hover:bg-slate-200'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* ── List ── */}
      <div className="space-y-4">
        {loading ? (
          <div className="h-32 bg-slate-100 animate-pulse rounded-2xl" />
        ) : filteredTrips.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center border border-border">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-text-secondary font-medium">No trips found for this filter.</p>
          </div>
        ) : (
          filteredTrips.map((trip) => (
            <div key={trip._id} className="bg-white p-5 rounded-2xl shadow-sm border border-border flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-bold font-mono">
                    {trip.shipmentNumber}
                  </span>
                  <span className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-bold",
                    trip.status === 'DELIVERED' || trip.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                  )}>
                    {trip.status.replace('_', ' ')}
                  </span>
                </div>
                
                <div>
                  <p className="text-sm font-bold text-text-primary truncate">
                    {trip.origin.city} → {trip.destination.city}
                  </p>
                  <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(trip.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between self-stretch border-l border-border pl-4">
                <p className="font-bold text-text-primary">₹{trip.freightRate?.toLocaleString('en-IN')}</p>
                <Link href={`/track/${trip.trackingToken}`} className="p-2 bg-slate-50 text-accent rounded-full hover:bg-slate-100">
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
