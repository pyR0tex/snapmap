'use client';

import React from 'react';
import { POI } from '../../hooks/usePOIs';
import { MapPin } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

type LatLng = { lat: number; lng: number };

const toRad = (d: number) => (d * Math.PI) / 180;
const haversine = (a: LatLng, b: LatLng) => {
  const R = 6371e3;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)); // meters
};
const fmt = (m?: number) => (m == null ? '' : `${(m / 1609.344).toFixed(1)} mi`);

function getLatLng(item: POI): LatLng | null {
  if (typeof item?.lat === 'number' && typeof item?.lng === 'number') {
    return { lat: item.lat, lng: item.lng };
  }
  const w: unknown = item?.coordinates;
  if (typeof w === 'string') {
    const m = /POINT\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/.exec(w);
    if (m) {
      const lng = Number(m[1]); const lat = Number(m[2]);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) return { lat, lng };
    }
  }
  return null;
}

interface POIResultsProps {
  pois: POI[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  onClearResults: () => void;
}

export const POIResults = ({
  pois,
  loading,
  error,
  searchTerm,
  onClearResults,
}: POIResultsProps) => {
  const [userLoc, setUserLoc] = useState<LatLng | null>(null);

  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLoc(null),
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 }
    );
  }, []);

  const list = useMemo(() => {
    const base = pois ?? [];
    const mapped = base.map((p) => {
      const ll = getLatLng(p);
      const d = userLoc && ll ? haversine(userLoc, ll) : undefined;
      return { item: p, _latlng: ll, _d: d };
    });
    mapped.sort((a, b) => (a._d ?? Number.POSITIVE_INFINITY) - (b._d ?? Number.POSITIVE_INFINITY));
    return mapped;
  }, [pois, userLoc]);

  const focusAndOpen = (poi: POI, ll: LatLng | null) => {
    if (!ll) return;
    window.dispatchEvent(new CustomEvent('focus-poi', { detail: ll }));
    window.dispatchEvent(new CustomEvent('open-poi-modal', { detail: poi }));
  };
  if (loading) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-none px-4 py-6 border-b border-divider">
          <h3 className="text-lg font-medium">
            Search Results {searchTerm && `for "${searchTerm}"`}
          </h3>
        </div>
        <div className="px-4 pb-4 text-sm text-foreground/70">Loading search results…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-none px-4 py-6 border-b border-divider">
          <h3 className="text-lg font-medium">
            Search Results {searchTerm && `for "${searchTerm}"`}
          </h3>
        </div>
        <div className="px-4 pb-4 text-sm text-red-600">
          Error searching POIs: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Results Header */}
      <div className="flex-none px-4 py-6 border-b border-divider">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">
            Search Results {searchTerm && `for "${searchTerm}"`}
          </h3>
          <button onClick={onClearResults} className="text-sm text-primary hover:text-primary/80 transition-colors">
            Clear Results
          </button>
        </div>
        <p className="text-sm text-foreground/60 mt-1">
          {pois.length} {pois.length === 1 ? 'result' : 'results'} found
          {userLoc && pois.length > 0 && ' • Sorted by distance'}
        </p>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto">
        {pois.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-sm text-muted-foreground">
              No points of interest found{searchTerm && ` matching "${searchTerm}"`}
            </p>
          </div>
        ) : (
          <div className="space-y-3 px-3 pt-4 pb-4">
            {list.map(({ item, _latlng, _d }) => (
              <div key={item.id} className="bg-background border border-divider rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
                <button
                  onClick={() => focusAndOpen(item, _latlng)}
                  className="group w-full text-left p-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-foreground/70 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                    {_d != null && (
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-xs text-foreground/60 font-medium">{fmt(_d)}</span>
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-1"></div>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
