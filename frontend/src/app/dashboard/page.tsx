'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Truck, Package, CheckCircle, IndianRupee, RefreshCw } from 'lucide-react';
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/StatsCard';
import { MapSection }       from '@/components/dashboard/MapSection';
import { ActiveShipments }  from '@/components/dashboard/ActiveShipments';
import { ActivityFeed }     from '@/components/dashboard/ActivityFeed';
import { AIInsights }       from '@/components/dashboard/AIInsights';
import { getTokenFromCookie } from '@/lib/auth';

// ── Types ─────────────────────────────────────────────────────
export interface ActiveShipment {
  _id:            string;
  shipmentNumber: string;
  origin:         string;
  destination:    string;
  status:         string;
  driverName:     string;
  truckNumber:    string;
}

interface DashboardStats {
  activeTrucks:       number;
  shipmentsToday:     number;
  deliveredThisMonth: number;
  revenueThisMonth:   number;
  recentActivity:     Array<{
    id: string; shipmentNumber: string; status: string; description: string; timestamp: string;
  }>;
  activeShipments: ActiveShipment[];
}

// ── Container animation ───────────────────────────────────────
const statsContainer = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.08 } },
};

// ── Fetch helper ──────────────────────────────────────────────
const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

async function fetchStats(): Promise<DashboardStats> {
  const token = getTokenFromCookie();
  const res = await fetch(`${API}/api/v1/dashboard/stats`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to load stats');
  return res.json() as Promise<DashboardStats>;
}

// ── Demo stats (used when API not available) ──────────────────
const DEMO_STATS: DashboardStats = {
  activeTrucks:       14,
  shipmentsToday:      7,
  deliveredThisMonth: 63,
  revenueThisMonth:   2_84_500,
  recentActivity:     [],
  activeShipments:    [
    { _id: '1', shipmentNumber: 'SHP-0043', origin: 'Belagavi', destination: 'Mumbai',  status: 'IN_TRANSIT', driverName: 'Ramesh Kumar', truckNumber: 'KA31AB1234' },
    { _id: '2', shipmentNumber: 'SHP-0044', origin: 'Hubballi', destination: 'Pune',    status: 'AT_PICKUP',  driverName: 'Suresh Patil', truckNumber: 'MH12CD5678' },
    { _id: '3', shipmentNumber: 'SHP-0045', origin: 'Belagavi', destination: 'Bengaluru', status: 'LOADED',  driverName: 'Mahesh Rao',   truckNumber: 'KA31EF9012' },
  ],
};

// ── Page ──────────────────────────────────────────────────────
export default function DashboardPage() {
  const [stats,   setStats]   = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [isDemo,  setIsDemo]  = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStats();
      setStats(data);
      setIsDemo(false);
    } catch {
      // Fall back to demo data so the UI is never empty
      setStats(DEMO_STATS);
      setIsDemo(true);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    // Auto-refresh activity every 30s
    const id = setInterval(() => void load(), 30_000);
    return () => clearInterval(id);
  }, [load]);

  const s = stats ?? DEMO_STATS;

  return (
    <div className="space-y-6">

      {/* ── Page title row ──────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            Welcome back — here&apos;s what&apos;s happening with your fleet.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isDemo && (
            <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200
                             px-3 py-1.5 rounded-full font-medium">
              Demo mode — connect backend to see live data
            </span>
          )}
          <button
            onClick={() => void load()}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary
                       border border-border rounded-xl px-4 py-2 hover:bg-background
                       transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Section 1 — Stats cards ──────────────────────────── */}
      {loading && !stats ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <motion.div
          variants={statsContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <StatsCard
            label="Active Trucks"
            value={s.activeTrucks}
            icon={Truck}
            iconColor="bg-blue-50 text-blue-600"
            trend={{ value: 12, label: 'vs last week' }}
            index={0}
          />
          <StatsCard
            label="Shipments Today"
            value={s.shipmentsToday}
            icon={Package}
            iconColor="bg-amber-50 text-amber-600"
            trend={{ value: 5, label: 'vs yesterday' }}
            index={1}
          />
          <StatsCard
            label="Delivered This Month"
            value={s.deliveredThisMonth}
            icon={CheckCircle}
            iconColor="bg-green-50 text-green-600"
            trend={{ value: 18, label: 'vs last month' }}
            index={2}
          />
          <StatsCard
            label="Revenue This Month"
            value={s.revenueThisMonth}
            icon={IndianRupee}
            iconColor="bg-purple-50 text-purple-600"
            isCurrency
            trend={{ value: 22, label: 'vs last month' }}
            index={3}
          />
        </motion.div>
      )}

      {/* ── Section 2 — Map + Active Shipments ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Live Map (60%) */}
        <div className="lg:col-span-3 bg-surface rounded-2xl border border-border overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h2 className="text-sm font-semibold text-text-primary">Live Tracking Map</h2>
            </div>
            <span className="text-xs text-text-muted">Belagavi, Karnataka</span>
          </div>
          <div className="h-[340px] lg:h-[400px] p-1">
            <MapSection />
          </div>
        </div>

        {/* Active Shipments (40%) */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-text-primary">Active Shipments</h2>
            <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full font-medium">
              {s.activeShipments.length} in transit
            </span>
          </div>
          <div className="p-3 overflow-y-auto max-h-[420px]">
            <ActiveShipments
              shipments={s.activeShipments}
              loading={loading && !stats}
            />
          </div>
        </div>
      </div>

      {/* ── Section 3 — Activity Feed + AI Insights ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Activity Feed */}
        <div className="bg-surface rounded-2xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-text-primary">Recent Activity</h2>
            <span className="text-xs text-text-muted">Auto-refreshes every 30s</span>
          </div>
          <div className="p-5 overflow-y-auto max-h-[380px]">
            <ActivityFeed
              events={s.recentActivity}
              loading={loading && !stats}
            />
          </div>
        </div>

        {/* AI Insights */}
        <AIInsights />
      </div>
    </div>
  );
}
