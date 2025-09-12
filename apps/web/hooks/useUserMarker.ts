'use client';

import { useEffect, useRef } from 'react';

type Coords = { lat: number; lng: number };

export function useUserMarker(map: google.maps.Map | null, userCenter?: Coords) {
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  useEffect(() => {
    if (!map || !userCenter) return;

    // pan/zoom when user location updates
    map.panTo(userCenter);
    if ((map.getZoom() ?? 0) < 14) map.setZoom(14);

    const google = (window as any).google;
    if (!google) return;

    if (!markerRef.current) {
      // Create custom user location marker
      const markerContent = document.createElement('div');
      markerContent.innerHTML = `
        <div style="
          width: 16px; 
          height: 16px; 
          border: 3px solid #fff; 
          border-radius: 50%; 
          background: #4285f4;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        "></div>
      `;
      
      markerRef.current = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: userCenter,
        content: markerContent,
        title: 'Your location',
        zIndex: 1000,
      });
    } else {
      markerRef.current.position = userCenter;
    }
  }, [map, userCenter]);

  return markerRef;
}
