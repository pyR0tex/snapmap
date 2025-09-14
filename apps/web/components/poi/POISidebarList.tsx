'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { usePOIs } from '@/hooks/usePOIs';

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
// meters -> miles (1 mi = 1609.344 m)
const fmt = (m?: number) => (m == null ? '' : `${(m / 1609.344).toFixed(1)} mi`);


export type POI = {
  id: string | number;
  title?: string;
  name?: string;
  description?: string;
  lat?: number;
  lng?: number;
  coordinates?: string; // WKT: POINT(lng lat)
};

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

export function POISidebarList({ limit = 12 }: { limit?: number }) {
  const { pois, loading, error, hasInitialLoad } = usePOIs();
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
    const base = (pois as POI[]) ?? [];
    const mapped = base.map((p) => {
      const ll = getLatLng(p);
      const d = userLoc && ll ? haversine(userLoc, ll) : undefined;
      return { item: p, _latlng: ll, _d: d };
    });
    mapped.sort((a, b) => (a._d ?? Number.POSITIVE_INFINITY) - (b._d ?? Number.POSITIVE_INFINITY));
    return mapped.slice(0, limit);
  }, [pois, userLoc, limit]);

  const focusAndOpen = (poi: POI, ll: LatLng | null) => {
    if (!ll) return;
    window.dispatchEvent(new CustomEvent('focus-poi', { detail: ll }));
    window.dispatchEvent(new CustomEvent('open-poi-modal', { detail: poi }));
  };

  return (
    <aside className="w-full">
      <div className="px-4 py-3">
        <p className="text-sm text-muted-foreground">
          {userLoc ? 'Sorted by distance to you' : 'Showing POIs'}
        </p>
      </div>

      {(loading || !hasInitialLoad) && <div className="px-4 pb-4 text-sm text-foreground/70">Loading POIs…</div>}
      {error && hasInitialLoad && <div className="px-4 pb-4 text-sm text-red-600">Failed to load POIs.</div>}

      <div className="space-y-3 px-3">
        {list.map(({ item, _latlng, _d }) => (
          <div key={item.id} className="bg-background border border-divider rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
            <button
              onClick={() => focusAndOpen(item, _latlng)}
              className="group w-full text-left p-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">
                    {item.title ?? item.name ?? `POI #${item.id}`}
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
        {!loading && hasInitialLoad && !list.length && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">📍</div>
            <p className="text-sm text-muted-foreground">No POIs found nearby</p>
          </div>
        )}
      </div>
    </aside>
  );
}
