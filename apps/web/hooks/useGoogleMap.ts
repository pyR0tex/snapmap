'use client';

import { useEffect, useState, type RefObject } from 'react';
import { loadGoogleMaps, mapOptionsCenterZoom } from '@/lib/googleMaps';

type Coords = { lat: number; lng: number };

export function useGoogleMap(
  divRef: RefObject<HTMLDivElement | null>, // accept nullable ref
  center: Coords,
  zoom = 12
) {
  const [map, setMap] = useState<google.maps.Map | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const google = await loadGoogleMaps();
      if (cancelled || !divRef.current) return;

      const m = new google.maps.Map(divRef.current, mapOptionsCenterZoom(center, zoom));
      setMap(m);
    })();
    return () => {
      cancelled = true;
    };
  }, []); // init once

  return map;
}
