'use client';

import { useEffect, useRef, useState } from 'react';

type Coords = { lat: number; lng: number };
type PermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported' | 'unknown';

export function useUserLocation(opts?: { auto?: boolean }) {
  const auto = !!opts?.auto;
  const [coords, setCoords] = useState<Coords | null>(null);
  const [permission, setPermission] = useState<PermissionState>('unknown');
  const [error, setError] = useState<string | null>(null);
  const askedRef = useRef(false);

  // Probe permission (where supported)
  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!('permissions' in navigator)) {
        setPermission('unsupported');
        return;
      }
      try {
        const status = await navigator.permissions.query({ name: 'geolocation' });
        if (!ignore) {
          setPermission(status.state as PermissionState);
          status.onchange = () => setPermission(status.state as PermissionState);
        }
      } catch {
        setPermission('unsupported');
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  const request = () => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setError(null);
      },
      (err) => {
        setError(err.message || 'Unable to get location');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Auto-prompt after sign-in if requested
  useEffect(() => {
    if (auto && !askedRef.current) {
      askedRef.current = true;
      request();
    }
  }, [auto]);

  return { coords, permission, error, request };
}
