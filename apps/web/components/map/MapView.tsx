'use client';
import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '@/lib/googleMaps';

export type Coords = { lat: number; lng: number };
export type MapViewProps = { userCenter?: Coords };

export const MapView = ({ userCenter }: MapViewProps) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const google = await loadGoogleMaps();
      if (cancelled || !divRef.current) return;
      const m = new google.maps.Map(divRef.current, {
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        mapId: process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || undefined,
      });
      setMap(m);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!map || !userCenter) return;
    map.panTo(userCenter);
    map.setZoom(Math.max(map.getZoom() ?? 12, 14));
    if (!userMarkerRef.current) {
      userMarkerRef.current = new google.maps.Marker({ map, position: userCenter, title: 'Your location' });
    } else {
      userMarkerRef.current.setPosition(userCenter);
    }
  }, [map, userCenter]);

  return <div ref={divRef} className="w-full h-full" />;
};
