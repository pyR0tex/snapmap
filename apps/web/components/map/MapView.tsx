'use client';

import { useEffect, useState } from 'react';
import { SpotMarker } from './SpotMarker';
import { spotsApi } from '@/lib/api/spots';
import type { Spot } from '@/types';

interface MapViewProps {
  centerOnSpot?: string;
  highlightSpot?: string;
}

export function MapView({ centerOnSpot, highlightSpot }: MapViewProps) {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const { data, error } = await spotsApi.getAllSpots();
        if (data) setSpots(data);
      } catch (err) {
        console.error('Error fetching spots:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpots();
  }, []);

  // TODO: Implement actual map library (Google Maps, Mapbox, etc.)
  // For now, showing a placeholder
  return (
    <div className="flex-1 bg-gray-100 relative">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">Map View</h2>
          <p className="text-gray-600 mb-4">
            {loading ? 'Loading spots...' : `${spots.length} photogenic spots`}
          </p>
          <div className="text-sm text-gray-500">
            <p>🗺️ Interactive map will be implemented here</p>
            <p>📍 Showing markers for all spots</p>
            {centerOnSpot && <p>🎯 Centered on spot: {centerOnSpot}</p>}
          </div>
        </div>
      </div>

      {/* Temporary spot list for development */}
      <div className="absolute top-4 left-4 bg-white p-4 rounded shadow max-w-xs max-h-60 overflow-y-auto">
        <h3 className="font-semibold mb-2">Spots (temp list)</h3>
        {spots.map((spot) => (
          <SpotMarker key={spot.id} spot={spot} isHighlighted={spot.id === highlightSpot} />
        ))}
      </div>
    </div>
  );
}
