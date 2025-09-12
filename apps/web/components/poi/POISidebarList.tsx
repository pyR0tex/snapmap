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
  const { pois, loading, error } = usePOIs();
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

  const focusAndOpen = (id: string | number, ll: LatLng | null) => {
    if (!ll) return;
    window.dispatchEvent(new CustomEvent('focus-poi', { detail: ll }));
    window.dispatchEvent(new CustomEvent('open-poi-card', { detail: { id: String(id) } }));
  };

  return (
    <aside className="w-full">
      <div className="px-4 py-3">
        <p className="text-sm text-muted-foreground">
          {userLoc ? 'Sorted by distance to you' : 'Showing POIs'}
        </p>
      </div>

      {loading && <div className="px-4 pb-4 text-sm">Loading POIs…</div>}
      {error && <div className="px-4 pb-4 text-sm text-red-600">Failed to load POIs.</div>}

      <ul className="divide-y">
        {list.map(({ item, _latlng, _d }) => (
          <li key={item.id} className="px-2">
            <button
              onClick={() => focusAndOpen(item.id, _latlng)}
              className="group w-full text-left px-3 py-3 my-1 rounded-lg cursor-pointer
                         transition hover:bg-muted hover:shadow-sm hover:ring-1 hover:ring-border
                         focus:bg-muted focus:outline-none"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium truncate group-hover:translate-x-px transition">
                  {item.title ?? item.name ?? `POI #${item.id}`}
                </span>
                {_d != null && <span className="text-xs text-muted-foreground shrink-0">{fmt(_d)}</span>}
              </div>
              {item.description && (
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {item.description}
                </div>
              )}
            </button>
          </li>
        ))}
        {!loading && !list.length && (
          <li className="px-4 py-3 text-sm text-muted-foreground">No POIs found.</li>
        )}
      </ul>
    </aside>
  );
}
