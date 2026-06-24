'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Camera, Phone, Mail, Shield, Upload } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();

  const initials = (user?.name ?? 'D')
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-text-primary mb-6">Profile Settings</h1>

      {/* ── Profile Header ── */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-3xl font-bold text-white shadow-inner">
            {initials}
          </div>
          <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg border border-slate-100 text-slate-600 hover:text-accent">
            <Camera className="w-4 h-4" />
          </button>
        </div>
        
        <div className="text-center md:text-left flex-1">
          <h2 className="text-xl font-bold text-text-primary">{user?.name}</h2>
          <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
            Verified Driver
          </span>
        </div>
      </div>

      {/* ── Contact Details ── */}
      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-border flex items-center gap-2">
          <Shield className="w-5 h-5 text-slate-500" />
          <h3 className="font-bold text-text-primary">Contact & Security</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-text-secondary uppercase">Phone Number</label>
            <div className="flex items-center gap-3 mt-1 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <Phone className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-text-primary">{user?.phone || '+91 9876543210'}</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-text-secondary uppercase">Email Address</label>
            <div className="flex items-center gap-3 mt-1 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <Mail className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-text-primary">{user?.email}</span>
            </div>
          </div>
          <button className="text-accent text-sm font-semibold hover:underline mt-2">
            Change Password
          </button>
        </div>
      </div>

      {/* ── Documents ── */}
      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-border flex items-center gap-2">
          <Upload className="w-5 h-5 text-slate-500" />
          <h3 className="font-bold text-text-primary">Documents</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-xl">
            <div>
              <p className="font-bold text-text-primary">Driving License</p>
              <p className="text-xs text-text-secondary mt-1">Uploaded on 12 Jan 2026</p>
            </div>
            <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-full">
              Valid
            </span>
          </div>
          
          <button className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-accent transition-colors">
            <Upload className="w-5 h-5" />
            Upload New Document
          </button>
        </div>
      </div>
    </div>
  );
}
