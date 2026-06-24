'use client';

import { Truck } from 'lucide-react';

export default function MapPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 mb-6">
        <Truck className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-text-primary mb-2">Live Fleet Map</h1>
      <p className="text-text-secondary max-w-md">
        The real-time GPS tracking dashboard is under construction. Soon you'll see all your active trucks routing on a live Mapbox interface.
      </p>
    </div>
  );
}
