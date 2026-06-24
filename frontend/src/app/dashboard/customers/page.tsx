'use client';

import { Building2 } from 'lucide-react';

export default function CustomersPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
        <Building2 className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-text-primary mb-2">Customers Directory</h1>
      <p className="text-text-secondary max-w-md">
        This module is currently under construction. Soon you'll be able to manage your clients, view their shipment history, and handle CRM directly from here.
      </p>
      <button className="mt-8 px-6 py-2 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors">
        Notify Me
      </button>
    </div>
  );
}
