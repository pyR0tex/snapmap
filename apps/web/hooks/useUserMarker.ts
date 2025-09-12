'use client';

import { useEffect, useRef } from 'react';

type Coords = { lat: number; lng: number };

export function useUserMarker(map: google.maps.Map | null, userCenter?: Coords) {
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    if (!map || !userCenter) return;

    // pan/zoom when user location updates
    map.panTo(userCenter);
    if ((map.getZoom() ?? 0) < 14) map.setZoom(14);

    const google = (window as any).google;
    if (!google) return;

    if (!markerRef.current) {
      // Default red Google Maps pin
      markerRef.current = new google.maps.Marker({
        map,
        position: userCenter,
        title: 'Your location',
        zIndex: 1000,
      });
    } else {
      markerRef.current.setPosition(userCenter);
    }
  }, [map, userCenter]);

  return markerRef;
}
