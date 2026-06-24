'use client';

import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 mb-6">
        <Settings className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-text-primary mb-2">Settings & Preferences</h1>
      <p className="text-text-secondary max-w-md">
        System configuration, user roles, billing, and API keys will be manageable from this page in the next release.
      </p>
    </div>
  );
}
