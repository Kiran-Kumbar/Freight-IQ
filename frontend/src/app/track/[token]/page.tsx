'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Truck, Package, CheckCircle, Clock, Navigation } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { getStatusColor, getStatusLabel, formatDateTime } from '@/lib/utils';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

export default function TrackingPage() {
  const { token } = useParams();
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTracking = async () => {
    try {
      const res = await fetch(`${API}/api/v1/shipments/track/${token}`);
      if (!res.ok) throw new Error('Shipment not found or token invalid');
      setShipment(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
    const interval = setInterval(fetchTracking, 60000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    if (!shipment || !shipment.origin || !shipment.destination) return;
    
    // Initialize Mapbox
    const map = new mapboxgl.Map({
      container: 'tracking-map',
      style: 'mapbox://styles/mapbox/light-v11',
      center: [shipment.origin.lng, shipment.origin.lat],
      zoom: 5,
      interactive: false,
    });

    const bounds = new mapboxgl.LngLatBounds()
      .extend([shipment.origin.lng, shipment.origin.lat])
      .extend([shipment.destination.lng, shipment.destination.lat]);

    // Origin Pin
    new mapboxgl.Marker({ color: '#16A34A' })
      .setLngLat([shipment.origin.lng, shipment.origin.lat])
      .addTo(map);

    // Destination Pin
    new mapboxgl.Marker({ color: '#DC2626' })
      .setLngLat([shipment.destination.lng, shipment.destination.lat])
      .addTo(map);

    // Truck location (latest GPS)
    const truckLocation = shipment.assignedTruck?.currentLocation || shipment.assignedDriver?.currentLocation;
    if (truckLocation) {
      new mapboxgl.Marker({ color: '#2563EB' })
        .setLngLat([truckLocation.lng, truckLocation.lat])
        .addTo(map);
      bounds.extend([truckLocation.lng, truckLocation.lat]);
    }

    map.fitBounds(bounds, { padding: 50 });

    return () => map.remove();
  }, [shipment]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
        <p className="mt-4 text-text-muted font-medium">Loading tracking details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Package className="w-16 h-16 text-text-muted mb-4 opacity-20" />
        <h2 className="text-xl font-bold text-text-primary">Tracking Error</h2>
        <p className="text-text-secondary mt-2 text-center max-w-md">{error}</p>
      </div>
    );
  }

  if (!shipment) return null;

  const isDelivered = shipment.status === 'DELIVERED';
  const driver = shipment.assignedDriver?.user;
  const reversedTimeline = [...(shipment.timeline || [])].reverse();

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="bg-surface border-b border-border sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white">
              <Truck className="w-5 h-5" />
            </div>
            <span className="font-bold text-text-primary">FreightIQ</span>
          </div>
          <p className="text-sm font-semibold text-text-secondary">Track Shipment</p>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-6">
        <AnimatePresence>
          {isDelivered && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center shadow-sm"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.2 }}
                className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white"
              >
                <CheckCircle className="w-8 h-8" />
              </motion.div>
              <h2 className="text-xl font-bold text-green-800 mb-1">Delivered Successfully!</h2>
              <p className="text-green-600 text-sm mb-4">Your shipment has reached its destination safely.</p>
              {shipment.podImage && (
                <button className="bg-white border border-green-200 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-50 transition-colors">
                  Download Receipt (POD)
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-surface rounded-3xl shadow-sm border border-border overflow-hidden">
          <div className="p-5 border-b border-border">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Shipment No.</p>
                <h1 className="text-2xl font-bold font-mono text-text-primary">{shipment.shipmentNumber}</h1>
              </div>
              <Badge variant={getStatusColor(shipment.status)} dot className="px-3 py-1 text-sm">{getStatusLabel(shipment.status)}</Badge>
            </div>

            <div className="flex items-center gap-4 py-3 relative">
              <div className="absolute left-2.5 top-5 bottom-5 w-px bg-border" />
              <div className="flex flex-col gap-6 w-full z-10">
                <div className="flex items-start gap-4">
                  <div className="w-5 h-5 rounded-full bg-blue-100 border-2 border-surface flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{shipment.origin.city}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{shipment.origin.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-5 h-5 rounded-full bg-green-100 border-2 border-surface flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{shipment.destination.city}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{shipment.destination.address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-border flex items-center gap-3">
              <Package className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-sm font-medium text-text-primary">{shipment.cargo?.description}</p>
                <p className="text-xs text-text-secondary">{shipment.cargo?.weight} kg</p>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full bg-slate-100 relative" id="tracking-map">
            {!process.env.NEXT_PUBLIC_MAPBOX_TOKEN && (
              <div className="absolute inset-0 flex items-center justify-center text-text-muted bg-slate-100/80 backdrop-blur-sm z-10">
                Mapbox token not configured
              </div>
            )}
          </div>
        </div>

        {driver && !isDelivered && (
          <div className="bg-surface rounded-2xl shadow-sm border border-border p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                {driver.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-text-primary">{driver.name}</p>
                <p className="text-xs text-text-secondary">Driver on the way</p>
              </div>
            </div>
            <a
              href={`tel:${driver.phone}`}
              className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center hover:bg-accent-dark transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        )}

        <div className="bg-surface rounded-2xl shadow-sm border border-border p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-5 uppercase tracking-wider">Timeline Update</h3>
          <div className="space-y-6">
            {reversedTimeline.map((event: any, i: number) => {
              const isFirst = i === 0;
              const isDeliveredEvent = event.status === 'DELIVERED';
              
              let Icon = Clock;
              let iconColor = 'text-slate-400';
              let bgColor = 'bg-slate-100';

              if (isDeliveredEvent) {
                Icon = CheckCircle; iconColor = 'text-green-600'; bgColor = 'bg-green-100';
              } else if (event.status === 'IN_TRANSIT') {
                Icon = Navigation; iconColor = 'text-blue-600'; bgColor = 'bg-blue-100';
              } else if (event.status === 'AT_PICKUP') {
                Icon = MapPin; iconColor = 'text-amber-600'; bgColor = 'bg-amber-100';
              } else if (isFirst && !isDelivered) {
                Icon = Navigation; iconColor = 'text-accent'; bgColor = 'bg-accent/10';
              }

              return (
                <div key={i} className="flex gap-4 relative">
                  {i !== reversedTimeline.length - 1 && (
                    <div className="absolute left-4 top-10 bottom-[-24px] w-px bg-border" />
                  )}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 relative z-10 ${bgColor} ${isFirst ? 'ring-4 ring-background' : ''}`}>
                    <Icon className={`w-4 h-4 ${iconColor}`} />
                  </div>
                  <div className="pb-2">
                    <p className={`text-sm font-semibold ${isFirst ? 'text-text-primary' : 'text-text-secondary'}`}>
                      {event.note || getStatusLabel(event.status)}
                    </p>
                    <p className="text-xs text-text-muted mt-1">{formatDateTime(event.timestamp)}</p>
                    {event.location && (
                      <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {event.location}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
