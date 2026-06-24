'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Loader } from 'lucide-react';

const BELAGAVI: [number, number] = [74.4977, 15.8497];

// Placeholder truck markers (will be replaced with live data)
const DEMO_MARKERS = [
  { id: 'TRK001', coords: [74.52, 15.86] as [number, number], label: 'KA31 AB1234', status: 'In Transit' },
  { id: 'TRK002', coords: [74.48, 15.83] as [number, number], label: 'MH12 CD5678', status: 'At Pickup'  },
  { id: 'TRK003', coords: [74.55, 15.82] as [number, number], label: 'KA31 EF9012', status: 'Loaded'     },
];

export function MapSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'no-token' | 'error'>('loading');

  useEffect(() => {
    if (!containerRef.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) {
      setStatus('no-token');
      return;
    }

    let map: { remove: () => void } | undefined;

    (async () => {
      try {
        // Dynamic import so mapbox-gl doesn't SSR
        const { default: mapboxgl } = await import('mapbox-gl');
        await import('mapbox-gl/dist/mapbox-gl.css' as string);

        mapboxgl.accessToken = token;
        const instance = new mapboxgl.Map({
          container: containerRef.current!,
          style:     'mapbox://styles/mapbox/dark-v11',
          center:    BELAGAVI,
          zoom:      11,
          pitch:     30,
        });

        // Add navigation controls
        instance.addControl(new mapboxgl.NavigationControl(), 'top-right');

        // Add demo truck markers
        instance.on('load', () => {
          DEMO_MARKERS.forEach((m) => {
            const el = document.createElement('div');
            el.className = 'truck-marker';
            el.innerHTML = '🚛';
            el.style.cssText = 'font-size:22px;cursor:pointer;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))';

            new mapboxgl.Marker({ element: el })
              .setLngLat(m.coords)
              .setPopup(
                new mapboxgl.Popup({ offset: 25 }).setHTML(
                  `<div style="font-family:Inter,sans-serif;padding:4px">
                     <p style="font-weight:600;font-size:13px">${m.label}</p>
                     <p style="font-size:11px;color:#64748b">${m.status}</p>
                   </div>`,
                ),
              )
              .addTo(instance);
          });
        });

        map = instance;
        setStatus('ready');
      } catch {
        setStatus('error');
      }
    })();

    return () => { map?.remove(); };
  }, []);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-primary min-h-[320px]">
      {/* Map container */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Loading overlay */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary z-10">
          <Loader className="w-8 h-8 text-white/40 animate-spin" />
          <p className="text-white/40 text-sm mt-3">Loading map…</p>
        </div>
      )}

      {/* No-token placeholder */}
      {status === 'no-token' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary z-10 p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <MapPin className="w-8 h-8 text-[#4A90E2]" />
          </div>
          <p className="text-white font-semibold mb-1">Live Tracking Map</p>
          <p className="text-white/40 text-sm max-w-[240px]">
            Add{' '}
            <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs text-accent">
              NEXT_PUBLIC_MAPBOX_TOKEN
            </code>{' '}
            to your .env to enable the interactive map.
          </p>

          {/* Decorative grid */}
          <div className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(74,144,226,.6) 1px, transparent 1px),' +
                'linear-gradient(90deg, rgba(74,144,226,.6) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          {/* Belagavi label */}
          <div className="mt-6 flex items-center gap-2 bg-white/5 rounded-full px-4 py-2 border border-white/10">
            <MapPin className="w-3.5 h-3.5 text-[#4A90E2]" />
            <span className="text-xs text-white/60">Belagavi, Karnataka</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-primary z-10">
          <p className="text-white/40 text-sm">Failed to load map.</p>
        </div>
      )}

      {/* Overlay header */}
      {status === 'ready' && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2
                        bg-black/50 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white text-xs font-medium">
            {DEMO_MARKERS.length} trucks live
          </span>
        </div>
      )}
    </div>
  );
}
