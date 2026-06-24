'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Truck as TruckIcon, Settings, CheckCircle, AlertTriangle, MapPin, Trash2, Edit2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/StatsCard';
import { useToast } from '@/components/ui/Toast';
import { getTokenFromCookie } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

const truckSchema = z.object({
  registrationNumber: z.string().min(1, 'Required'),
  make: z.string().min(1, 'Required'),
  model: z.string().min(1, 'Required'),
  capacityTons: z.number().min(0, 'Must be positive'),
  status: z.enum(['AVAILABLE', 'IN_USE', 'MAINTENANCE', 'RETIRED']).default('AVAILABLE'),
});
type TruckFormValues = z.infer<typeof truckSchema>;

export default function TrucksPage() {
  const [trucks, setTrucks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { success, error } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TruckFormValues>({
    resolver: zodResolver(truckSchema),
    defaultValues: { capacityTons: 10 }
  });

  const fetchTrucks = useCallback(async () => {
    setLoading(true);
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/trucks`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setTrucks(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchTrucks(); }, [fetchTrucks]);

  const onSubmit = async (data: TruckFormValues) => {
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/trucks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to add truck');
      success('Truck added successfully');
      setIsModalOpen(false);
      reset();
      fetchTrucks();
    } catch (e: any) {
      error(e.message || 'Error');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/trucks/${deleteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete truck');
      success('Truck deleted');
      fetchTrucks();
    } catch (e: any) {
      error(e.message || 'Error');
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = trucks.filter(t => 
    t.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
    t.model.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: trucks.length,
    available: trucks.filter(t => t.status === 'AVAILABLE').length,
    inUse: trucks.filter(t => t.status === 'IN_USE').length,
    maintenance: trucks.filter(t => t.status === 'MAINTENANCE').length,
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'AVAILABLE': return <Badge variant="success" size="sm" dot>Available</Badge>;
      case 'IN_USE': return <Badge variant="info" size="sm" dot>In Use</Badge>;
      case 'MAINTENANCE': return <Badge variant="warning" size="sm" dot>Maintenance</Badge>;
      default: return <Badge size="sm" dot>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Fleet Trucks</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage and track your vehicles</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-accent-dark transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Truck
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Fleet" value={stats.total} icon={TruckIcon} iconColor="bg-slate-100 text-slate-600" />
          <StatsCard label="Available" value={stats.available} icon={CheckCircle} iconColor="bg-green-50 text-green-600" />
          <StatsCard label="In Transit" value={stats.inUse} icon={TruckIcon} iconColor="bg-blue-50 text-blue-600" />
          <StatsCard label="Maintenance" value={stats.maintenance} icon={Settings} iconColor="bg-amber-50 text-amber-600" />
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search by registration or model..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md pl-9 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:ring-2 focus:ring-accent/30 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-surface rounded-2xl border border-border p-5 h-40 animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-12 text-center text-text-muted bg-surface rounded-2xl border border-border">
            <TruckIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No trucks found.</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((t, i) => (
              <motion.div
                key={t._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface rounded-2xl border border-border p-5 hover:shadow-card-md transition-all group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-2xl font-bold font-mono text-text-primary tracking-tight">{t.registrationNumber}</h3>
                  {getStatusBadge(t.status)}
                </div>
                <p className="text-sm text-text-secondary font-medium mb-4">{t.make} {t.model} • {t.capacityTons} Tons</p>
                
                <div className="space-y-2 mt-auto">
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <div className="w-6 h-6 rounded-full bg-blue-50 flex flex-shrink-0 items-center justify-center text-blue-600 font-bold">D</div>
                    <span className="truncate">{t.assignedDriver?.user?.name || 'No driver assigned'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{t.currentLocation?.address || 'Location unknown'}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 text-text-muted hover:text-accent rounded-lg hover:bg-accent/10"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(t._id)} className="p-1.5 text-text-muted hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Truck">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-text-secondary">Registration Number</label>
            <input {...register('registrationNumber')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1 uppercase" placeholder="MH12AB1234" />
            {errors.registrationNumber && <p className="text-xs text-red-500 mt-1">{errors.registrationNumber.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-text-secondary">Make</label>
              <input {...register('make')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" placeholder="TATA" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary">Model</label>
              <input {...register('model')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" placeholder="LPS 4018" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-text-secondary">Capacity (Tons)</label>
              <input type="number" {...register('capacityTons', { valueAsNumber: true })} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-text-secondary">Initial Status</label>
              <select {...register('status')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1">
                <option value="AVAILABLE">Available</option>
                <option value="IN_USE">In Use</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>Save Truck</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Truck"
        message="Are you sure you want to remove this truck from the fleet?"
      />
    </div>
  );
}
