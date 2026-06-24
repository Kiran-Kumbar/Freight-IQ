'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Truck, MapPin, Package, CheckCircle, Navigation, Map as MapIcon, Camera, Upload } from 'lucide-react';
import { motion } from 'framer-motion';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

export default function DriverHomePage() {
  const { user, token } = useAuth();
  const [activeShipment, setActiveShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const locationInterval = useRef<any>(null);

  // Status flow definition
  const getNextStatus = (current: string) => {
    switch (current) {
      case 'ASSIGNED': return { val: 'ACCEPTED', label: 'Accept Trip', color: 'bg-blue-600' };
      case 'ACCEPTED': return { val: 'AT_PICKUP', label: 'Arrived at Pickup', color: 'bg-indigo-600' };
      case 'AT_PICKUP': return { val: 'LOADED', label: 'Cargo Loaded', color: 'bg-purple-600' };
      case 'LOADED': return { val: 'IN_TRANSIT', label: 'Start Trip', color: 'bg-accent' };
      case 'IN_TRANSIT': return { val: 'AT_DESTINATION', label: 'Arrived at Destination', color: 'bg-amber-500' };
      case 'AT_DESTINATION': return { val: 'DELIVERED', label: 'Upload POD & Mark Delivered', color: 'bg-green-600' };
      default: return null;
    }
  };

  useEffect(() => {
    if (token) fetchActiveShipment();
    return () => stopLocationSharing();
  }, [token]);

  // Handle auto location sharing based on status
  useEffect(() => {
    if (activeShipment?.status === 'IN_TRANSIT' && !isSharingLocation) {
      startLocationSharing();
    } else if (activeShipment?.status === 'DELIVERED' || !activeShipment) {
      stopLocationSharing();
    }
  }, [activeShipment?.status]);

  const fetchActiveShipment = async () => {
    try {
      // In a real app we'd query by driverId, for demo we just fetch all and find the first active one
      // If we had a driver ID we'd do: /shipments?assignedDriver=XYZ
      const res = await fetch(`${API}/api/v1/shipments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const active = data.find((s: any) => 
        ['ASSIGNED', 'ACCEPTED', 'AT_PICKUP', 'LOADED', 'IN_TRANSIT', 'AT_DESTINATION'].includes(s.status)
      );
      setActiveShipment(active || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (nextStatus: string, podImage?: string) => {
    if (!activeShipment) return;
    setUpdating(true);
    try {
      const payload: any = { status: nextStatus };
      if (podImage) payload.podImage = podImage;
      // Get current location to stamp the timeline
      if (navigator.geolocation) {
         navigator.geolocation.getCurrentPosition(async (pos) => {
           payload.location = `${pos.coords.latitude},${pos.coords.longitude}`;
           await updateBackend(payload);
         }, async () => {
           await updateBackend(payload); // proceed without location if denied
         });
      } else {
        await updateBackend(payload);
      }
    } catch (e) {
      console.error(e);
      setUpdating(false);
    }
  };

  const updateBackend = async (payload: any) => {
    try {
      const res = await fetch(`${API}/api/v1/shipments/${activeShipment._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        if (payload.status === 'DELIVERED') {
          setActiveShipment(null); // Clear trip from screen
        } else {
          setActiveShipment({ ...activeShipment, status: payload.status });
        }
      }
    } finally {
      setUpdating(false);
    }
  };

  const handlePodUpload = () => {
    // In a real app, this would open camera, upload to Cloudinary, and pass the URL
    // We will mock this by directly jumping to Delivered with a placeholder image.
    const fakePodUrl = 'https://res.cloudinary.com/demo/image/upload/sample.jpg';
    if (confirm('Simulate POD upload? (This would normally open your camera)')) {
      handleStatusUpdate('DELIVERED', fakePodUrl);
    }
  };

  const startLocationSharing = () => {
    setIsSharingLocation(true);
    // Mock sending GPS to Socket.IO every 30s
    locationInterval.current = setInterval(() => {
      navigator.geolocation.getCurrentPosition((pos) => {
        console.log(`📡 Sending GPS to server: ${pos.coords.latitude}, ${pos.coords.longitude}`);
        // socket.emit('driver_location', { shipmentId: activeShipment._id, lat, lng })
      });
    }, 30000);
  };

  const stopLocationSharing = () => {
    setIsSharingLocation(false);
    if (locationInterval.current) clearInterval(locationInterval.current);
  };

  const nextAction = activeShipment ? getNextStatus(activeShipment.status) : null;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {/* ── Greeting ── */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-border flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Good morning, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-sm text-text-secondary mt-1">Ready for your next trip?</p>
        </div>
        
        {/* Big Toggle */}
        <button 
          onClick={() => setIsAvailable(!isAvailable)}
          className={`flex flex-col items-center justify-center w-20 h-20 rounded-2xl transition-all shadow-inner border-4 ${
            isAvailable ? 'bg-green-50 border-green-500 text-green-700' : 'bg-slate-100 border-slate-300 text-slate-500'
          }`}
        >
          <span className="text-sm font-bold block">{isAvailable ? 'ONLINE' : 'OFFLINE'}</span>
          <span className="w-3 h-3 rounded-full mt-2" style={{ backgroundColor: isAvailable ? '#16A34A' : '#94A3B8' }} />
        </button>
      </div>

      {/* ── Active Trip ── */}
      <h2 className="text-lg font-bold text-text-primary px-1">Current Assignment</h2>
      
      {loading ? (
        <div className="h-64 bg-slate-100 animate-pulse rounded-2xl" />
      ) : activeShipment ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg border border-border overflow-hidden"
        >
          {/* Header Map Graphic placeholder */}
          <div className="h-32 bg-slate-800 relative flex items-center justify-center overflow-hidden">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\\"20\\" height=\\"20\\" viewBox=\\"0 0 20 20\\" xmlns=\\"http://www.w3.org/2000/svg\\"%3E%3Cg fill=\\"%239C92AC\\" fill-opacity=\\"0.4\\" fill-rule=\\"evenodd\\"%3E%3Ccircle cx=\\"3\\" cy=\\"3\\" r=\\"3\\"%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")' }} />
             {isSharingLocation && (
               <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-2 shadow-lg animate-pulse">
                 <Navigation className="w-3 h-3" /> Sharing Location
               </div>
             )}
             <Truck className="w-16 h-16 text-white/20 absolute -left-4 -bottom-4" />
             <div className="z-10 text-center">
               <span className="px-3 py-1 bg-white/20 backdrop-blur text-white rounded-full text-xs font-bold tracking-wider mb-2 inline-block">
                 {activeShipment.shipmentNumber}
               </span>
             </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Route */}
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center mt-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <div className="w-0.5 h-10 bg-slate-200 my-1" />
                <div className="w-3 h-3 rounded-full bg-red-500" />
              </div>
              <div className="flex-1 space-y-5">
                <div>
                  <p className="text-sm text-text-secondary">Pickup Location</p>
                  <p className="font-bold text-text-primary text-lg">{activeShipment.origin.city}</p>
                  <p className="text-xs text-text-muted mt-0.5">{activeShipment.origin.address}</p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Drop Location</p>
                  <p className="font-bold text-text-primary text-lg">{activeShipment.destination.city}</p>
                  <p className="text-xs text-text-muted mt-0.5">{activeShipment.destination.address}</p>
                </div>
              </div>
            </div>

            {/* Cargo & ETA */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
              <div className="bg-slate-50 p-3 rounded-xl">
                <Package className="w-5 h-5 text-slate-400 mb-1" />
                <p className="text-xs text-text-secondary">Cargo</p>
                <p className="font-bold text-sm text-text-primary">{activeShipment.cargo.weight}kg {activeShipment.cargo.description}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl">
                <CheckCircle className="w-5 h-5 text-slate-400 mb-1" />
                <p className="text-xs text-text-secondary">Status</p>
                <p className="font-bold text-sm text-text-primary">{activeShipment.status.replace('_', ' ')}</p>
              </div>
            </div>

            {/* Action Button */}
            {nextAction && (
              <button
                onClick={() => nextAction.val === 'DELIVERED' ? handlePodUpload() : handleStatusUpdate(nextAction.val)}
                disabled={updating}
                className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${nextAction.color} ${updating ? 'opacity-70' : ''}`}
              >
                {updating ? 'Updating...' : (
                  <>
                    {nextAction.val === 'DELIVERED' ? <Camera className="w-6 h-6" /> : <Navigation className="w-6 h-6" />}
                    {nextAction.label}
                  </>
                )}
              </button>
            )}

            {/* Map Link */}
            <a href={`https://www.google.com/maps/dir/?api=1&origin=${activeShipment.origin.lat},${activeShipment.origin.lng}&destination=${activeShipment.destination.lat},${activeShipment.destination.lng}`} 
               target="_blank" rel="noreferrer"
               className="w-full py-3 rounded-xl text-accent font-semibold flex items-center justify-center gap-2 bg-accent/10">
              <MapIcon className="w-5 h-5" /> Open Google Maps
            </a>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-border text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
            <Package className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">No Active Trips</h3>
          <p className="text-text-secondary mt-2">You don't have any ongoing shipments right now. We'll notify you when a dispatcher assigns a load to you.</p>
        </div>
      )}
    </div>
  );
}
