// apps/web/components/map/MapView.tsx
'use client';

import { useRef, useEffect } from 'react';
import { Navigation } from 'lucide-react';
import { usePOIs } from '@/hooks/usePOIs';
import { useGoogleMap } from '@/hooks/useGoogleMap';
import { useUserMarker } from '@/hooks/useUserMarker';
import { useMapIdlePOIFetch } from '@/hooks/useMapIdlePOIFetch';
import { usePOIMarkers } from '@/hooks/usePOIMarkers';
import { useClickToCreatePOI } from '@/hooks/useClickToCreatePOI';

type Coords = { lat: number; lng: number };

export type MapViewProps = {
  userCenter?: Coords;
  onRecenter?: () => void;
};

export const MapView = ({ userCenter, onRecenter }: MapViewProps) => {
  const mapDivRef = useRef<HTMLDivElement | null>(null);

  const map = useGoogleMap(
    mapDivRef,
    userCenter ?? { lat: 33.8121, lng: -117.9190 },
    userCenter ? 14 : 12
  );

  const { pois, getPOIsByDistance } = usePOIs();

  // Pan & maintain the user's marker whenever userCenter updates
  useUserMarker(map, userCenter);

  // Fetch POIs when map settles (idle)
  useMapIdlePOIFetch(map, getPOIsByDistance);

  // Render POI markers
  usePOIMarkers(map, (pois as any[]) ?? []);

  // Click-to-create POIs; after saving, refresh near the created point
  useClickToCreatePOI(map, async (pos) => {
    await getPOIsByDistance({ coordinates: pos, radiusMeters: 1500 });
  });

  // NEW: Pan/zoom when a sidebar item requests focus
  useEffect(() => {
    if (!map) return;
    const onFocus = (e: Event) => {
      const { lat, lng } = (e as CustomEvent<{ lat: number; lng: number }>).detail;
      map.panTo({ lat, lng });
      if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
    };
    window.addEventListener('focus-poi', onFocus as EventListener);
    return () => window.removeEventListener('focus-poi', onFocus as EventListener);
  }, [map]);

  const handleRecenter = () => {
    // Immediately pan to the current coords if we have them
    if (map && userCenter) {
      map.panTo(userCenter);
      if ((map.getZoom() ?? 0) < 14) map.setZoom(14);
    }
    // Also ask upstream to try for a more precise fix
    onRecenter?.();
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapDivRef} className="w-full h-full" />

      {/* Recenter button (~1 inch from bottom-right) */}
      <div className="absolute bottom-4 right-[1in] z-10">
        <button
          onClick={handleRecenter}
          aria-label="Recenter on my location"
          title="Recenter on my location"
          className="grid place-items-center w-11 h-11 rounded-full bg-black text-white border border-black shadow-md hover:bg-neutral-900 active:scale-95 transition"
        >
          <Navigation className="w-5 h-5 -rotate-45" />
        </button>
      </div>
    </div>
  );
};
