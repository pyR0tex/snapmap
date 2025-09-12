'use client';

import { useState, useEffect } from 'react';
import { usePOIs, type POI } from '../../hooks/usePOIs';
import { POIPopup } from './POIPopup';
import { MapPin } from 'lucide-react';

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

  const { pois, loading, error, getPOIs } = usePOIs();
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  useEffect(() => {
    getPOIs();
  }, [getPOIs]);

  const handlePOIClick = (poi: POI) => {
    setSelectedPOI(poi);
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setSelectedPOI(null);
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
    <div className="w-full h-full bg-gray-200 relative overflow-hidden">
      {/* Map Placeholder Background - Replace with actual map component */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-100 via-blue-50 to-green-50">
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          <div className="text-center">
            <div className="text-6xl mb-4">🗺️</div>
            <p className="text-lg">Interactive Map</p>
            <p className="text-sm">Click on POI markers to view photos</p>
          </div>
        </div>
      </div>

      {/* POI Markers */}
      {!loading && !error && pois.length > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {pois.map((poi) => {
            // For demo purposes, distribute POIs across the map area
            // In a real map, these would be positioned based on actual coordinates
            const x = ((poi.id * 7) % 80) + 10; // 10-90% from left
            const y = ((poi.id * 11) % 70) + 15; // 15-85% from top

            return (
              <button
                key={poi.id}
                className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 
                         bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg 
                         transition-all duration-200 hover:scale-110 z-10"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                }}
                onClick={() => handlePOIClick(poi)}
                title={poi.title}
              >
                <MapPin size={16} />
              </button>
            );
          })}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50">
          <div className="text-gray-500">Loading POIs...</div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute top-4 left-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-20">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* POI Popup */}
      <POIPopup poi={selectedPOI} isOpen={isPopupOpen} onClose={handleClosePopup} />
    </div>
  );
};
