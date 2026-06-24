'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, Calendar as CalIcon, MapPin, Package, Eye } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ShipmentDetailPanel } from '@/components/shipments/ShipmentDetailPanel';
import { getStatusColor, getStatusLabel, formatDateTime } from '@/lib/utils';
import { getTokenFromCookie } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

export default function ShipmentsListPage() {
  const router = useRouter();
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/shipments`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setShipments(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchShipments();
  }, [fetchShipments]);

  const filtered = shipments.filter(s => 
    s.shipmentNumber.toLowerCase().includes(search.toLowerCase()) ||
    s.origin?.city?.toLowerCase().includes(search.toLowerCase()) ||
    s.destination?.city?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedShipment = shipments.find(s => s._id === selectedId);

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Shipments</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage and track your active freight movements</p>
        </div>
        <button
          onClick={() => router.push('/dashboard/shipments/new')}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-accent-dark transition-all shadow-sm hover:shadow-md"
        >
          <Plus className="w-5 h-5" />
          New Shipment
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 bg-surface p-3 rounded-2xl border border-border shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search by ID, Origin, Destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
          <Filter className="w-4 h-4" />
          Status
        </button>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-background text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
          <CalIcon className="w-4 h-4" />
          Date Range
        </button>
      </div>

      {/* Table */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Shipment ID</TableHead>
              <TableHead>Route</TableHead>
              <TableHead>Driver & Truck</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><div className="h-5 w-24 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-8 w-32 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-8 w-24 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" /></TableCell>
                  <TableCell><div className="h-5 w-28 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-8 w-8 bg-slate-100 rounded ml-auto animate-pulse" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center text-text-muted">
                    <Package className="w-12 h-12 mb-3 opacity-20" />
                    <p className="text-sm font-medium">No shipments found</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s._id} className="group cursor-pointer" onClick={() => setSelectedId(s._id)}>
                  <TableCell className="font-mono font-medium text-text-primary">
                    {s.shipmentNumber}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="font-medium text-text-primary truncate max-w-[100px]">{s.origin?.city}</span>
                      <span className="text-text-muted">→</span>
                      <span className="font-medium text-text-primary truncate max-w-[100px]">{s.destination?.city}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium text-text-primary">{s.assignedDriver?.user?.name || 'Unassigned'}</p>
                      <p className="text-xs text-text-muted font-mono">{s.assignedTruck?.registrationNumber || 'No Truck'}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(s.status)} size="sm" dot>
                      {getStatusLabel(s.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-text-secondary whitespace-nowrap">
                    {formatDateTime(s.createdAt).split(',')[0]}
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedId(s._id); }}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-100 text-text-muted hover:text-accent transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ShipmentDetailPanel
        shipmentId={selectedId}
        onClose={() => setSelectedId(null)}
        shipment={selectedShipment}
      />
    </div>
  );
}
