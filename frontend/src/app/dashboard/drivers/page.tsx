'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Users, Star, Navigation, MapPin, Trash2, Edit2, Key, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/StatsCard';
import { useToast } from '@/components/ui/Toast';
import { getTokenFromCookie } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

const driverSchema = z.object({
  fullName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Invalid phone'),
  licenseNumber: z.string().min(1, 'Required'),
  experienceYears: z.number().min(0, 'Must be positive'),
});
type DriverFormValues = z.infer<typeof driverSchema>;

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const { success, error } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: { experienceYears: 2 }
  });

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/drivers`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setDrivers(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchDrivers(); }, [fetchDrivers]);

  const onSubmit = async (data: DriverFormValues) => {
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/drivers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to add driver');
      }
      const result = await res.json();
      success('Driver created successfully');
      setCreatedPassword(result.password); // Show generated password once
      reset();
      fetchDrivers();
    } catch (e: any) {
      error(e.message || 'Error');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/drivers/${deleteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete driver');
      success('Driver deleted');
      fetchDrivers();
    } catch (e: any) {
      error(e.message || 'Error');
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = drivers.filter(d => 
    d.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.licenseNumber.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: drivers.length,
    available: drivers.filter(d => d.isAvailable).length,
    onTrip: drivers.filter(d => !d.isAvailable).length,
    avgRating: drivers.length ? (drivers.reduce((acc, d) => acc + (d.rating || 0), 0) / drivers.length).toFixed(1) : '0.0',
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} className={`text-sm ${i < rating ? 'text-amber-400' : 'text-slate-300'}`}>★</span>
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Drivers</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage your driver fleet and accounts</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-accent text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-accent-dark transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Driver
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Drivers" value={stats.total} icon={Users} iconColor="bg-slate-100 text-slate-600" />
          <StatsCard label="Available" value={stats.available} icon={MapPin} iconColor="bg-green-50 text-green-600" />
          <StatsCard label="On Trip" value={stats.onTrip} icon={Navigation} iconColor="bg-blue-50 text-blue-600" />
          <StatsCard label="Avg Rating" value={stats.avgRating} icon={Star} iconColor="bg-amber-50 text-amber-600" />
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search by name or license..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md pl-9 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:ring-2 focus:ring-accent/30 outline-none"
        />
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Driver</TableHead>
              <TableHead>License No.</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead>Trips</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><div className="h-10 w-32 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-5 w-24 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell colSpan={5} />
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-48 text-center text-text-muted">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  No drivers found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((d) => (
                <TableRow key={d._id} className="group cursor-pointer">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                        {d.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-text-primary">{d.user?.name}</p>
                        <p className="text-xs text-text-secondary">{d.user?.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-text-secondary">{d.licenseNumber}</TableCell>
                  <TableCell className="text-sm text-text-secondary">{d.experienceYears} yrs</TableCell>
                  <TableCell className="text-sm text-text-secondary">{d.totalTrips}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">{renderStars(d.rating || 0)}</div>
                  </TableCell>
                  <TableCell>
                    {d.isAvailable ? (
                      <Badge variant="success" size="sm" dot>Available</Badge>
                    ) : (
                      <Badge variant="info" size="sm" dot>On Trip</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-text-muted hover:text-accent rounded-lg hover:bg-slate-100"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(d._id)} className="p-2 text-text-muted hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Modal open={isModalOpen} onClose={() => { setIsModalOpen(false); setCreatedPassword(null); }} title="Add New Driver">
        {createdPassword ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold">Driver Account Created!</h3>
            <p className="text-sm text-text-secondary px-4">
              Please securely share these credentials with the driver. <br/>
              They will need this password to log into the driver app.
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-border inline-flex items-center gap-3">
              <Key className="w-5 h-5 text-accent" />
              <span className="font-mono text-xl font-bold tracking-wider">{createdPassword}</span>
            </div>
            <div className="pt-4">
              <Button onClick={() => { setIsModalOpen(false); setCreatedPassword(null); }}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-text-secondary">Full Name</label>
              <input {...register('fullName')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" />
              {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-text-secondary">Email</label>
                <input {...register('email')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-text-secondary">Phone Number</label>
                <input {...register('phone')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" />
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-text-secondary">License Number</label>
                <input {...register('licenseNumber')} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1 uppercase" />
                {errors.licenseNumber && <p className="text-xs text-red-500 mt-1">{errors.licenseNumber.message}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-text-secondary">Experience (Years)</label>
                <input type="number" {...register('experienceYears', { valueAsNumber: true })} className="w-full p-2.5 rounded-xl border border-border bg-background mt-1" />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>Create Driver</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Driver"
        message="Are you sure you want to delete this driver? Their associated user account will also be permanently deleted."
      />
    </div>
  );
}
