'use client';

import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '@/lib/googleMaps';

export const MapView = () => {
  const divRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const google = await loadGoogleMaps();
      if (cancelled || !divRef.current) return;

      const m = new google.maps.Map(divRef.current, {
        center: { lat: 37.7749, lng: -122.4194 }, // default center
        zoom: 12,
        mapId: process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || undefined,
        disableDefaultUI: false,
      });

      new google.maps.Marker({
        map: m,
        position: { lat: 37.7749, lng: -122.4194 },
        title: 'Hello, Snapmap!',
      });

      setMap(m);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return <div ref={divRef} className="w-full h-full" />;
};
