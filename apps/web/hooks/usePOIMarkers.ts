'use client';

import { useEffect, useRef } from 'react';

export function usePOIMarkers(
  map: google.maps.Map | null,
  pois: any[]
) {
  const markersRef = useRef<Map<number, google.maps.Marker>>(new Map());

  const toLatLngLiteral = (p: any): google.maps.LatLngLiteral | null => {
    if (p?.lat && p?.lng) return { lat: +p.lat, lng: +p.lng };
    if (typeof p?.coordinates === 'string') {
      const m = p.coordinates.match(/POINT\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/);
      if (m) return { lat: parseFloat(m[2]), lng: parseFloat(m[1]) };
    }
    return null;
  };

  useEffect(() => {
    const google = (window as any).google;
    if (!map || !google) return;

    // clear old
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current.clear();

    // add green pins
    (pois ?? []).forEach((p) => {
      const pos = toLatLngLiteral(p);
      if (!pos) return;

      const marker = new google.maps.Marker({
        map,
        position: pos,
        title: p.title ?? 'POI',
        icon: {
          url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
        },
        zIndex: 10,
      });

      markersRef.current.set(Number(p.id), marker);
    });

    return () => {
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current.clear();
    };
  }, [map, pois]);

  return markersRef;
}
