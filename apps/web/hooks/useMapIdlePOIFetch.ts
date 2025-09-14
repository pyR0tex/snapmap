'use client';

import { useEffect } from 'react';

type Coords = { lat: number; lng: number };

export function useMapIdlePOIFetch(
  map: google.maps.Map | null,
  fetcher: (args: { coordinates: Coords; radiusMeters: number }) => Promise<any>
) {
  useEffect(() => {
    if (!map) return;
    let timer: number | null = null;

    const refresh = async () => {
      const b = map.getBounds();
      const c = map.getCenter();
      if (!b || !c) return;

      const ne = b.getNorthEast();
      // `geometry` module is loaded via importLibrary, so this is safe:
      const dist = google.maps.geometry.spherical.computeDistanceBetween(c, ne);
      const radiusMeters = Math.max(250, Math.min(50000, Math.round(dist)));
      const coordinates = { lat: c.lat(), lng: c.lng() };

      // Emit map bounds update for sidebar
      window.dispatchEvent(new CustomEvent('map-bounds-update', { 
        detail: { center: coordinates, radiusMeters } 
      }));

      await fetcher({ coordinates, radiusMeters });
    };

    const onIdle = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 200);
    };

    google.maps.event.addListener(map, 'idle', onIdle);
    refresh();

    return () => {
      if (timer) window.clearTimeout(timer);
      google.maps.event.clearListeners(map, 'idle');
    };
  }, [map, fetcher]);
}
