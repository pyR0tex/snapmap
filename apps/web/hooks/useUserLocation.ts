'use client';

import { useEffect, useRef, useState } from 'react';

export type Coords = { lat: number; lng: number };
export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported' | 'unknown';

export function useUserLocation(
  opts: { auto?: boolean; desiredAccuracy?: number; maxWaitMs?: number } = {}
) {
  const auto = !!opts.auto;
  const desired = opts.desiredAccuracy ?? 50;   // meters
  const maxWait = opts.maxWaitMs ?? 12000;      // ms

  const [coords, setCoords] = useState<Coords | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [permission, setPermission] = useState<PermissionState>('unknown');
  const [error, setError] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const autoTriggeredRef = useRef(false);

  const stopWatch = () => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  // optional: permission probe
  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!('permissions' in navigator)) { setPermission('unsupported'); return; }
      try {
        const s = await navigator.permissions.query({ name: 'geolocation' });
        if (!ignore) {
          setPermission(s.state as PermissionState);
          s.onchange = () => setPermission(s.state as PermissionState);
        }
      } catch { setPermission('unsupported'); }
    })();
    return () => { ignore = true; };
  }, []);

  // quick coarse reading to pan fast
  const requestCoarseOnce = () => {
    if (!('geolocation' in navigator)) { setError('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords((prev) => prev ?? c);
        if (accuracy == null) setAccuracy(pos.coords.accuracy ?? null);
        setError(null);
      },
      () => {},
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 600_000 }
    );
  };

  // high-accuracy refine; restart each call
  const requestHighAccuracy = () => {
    setError(null);
    if (!('geolocation' in navigator)) { setError('Geolocation not supported'); return; }

    stopWatch();
    requestCoarseOnce();

    const start = Date.now();
    let bestAcc = accuracy ?? Number.POSITIVE_INFINITY;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const acc = pos.coords.accuracy ?? 9999;
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };

        if (acc < bestAcc || coords == null) {
          bestAcc = acc;
          setCoords(c);
          setAccuracy(acc);
          setError(null);
        }
        if (acc <= desired || Date.now() - start > maxWait) {
          stopWatch();
        }
      },
      (err) => {
        if (!coords) setError(err.message || 'Unable to get location');
        stopWatch();
      },
      { enableHighAccuracy: true, maximumAge: 0 } // no timeout; we stop manually
    );
  };

  const request = () => requestHighAccuracy();

  // auto-run after sign-in (parent passes auto: true)
  useEffect(() => {
    if (auto && !autoTriggeredRef.current) {
      autoTriggeredRef.current = true;
      requestHighAccuracy();
    }
  }, [auto]);

  useEffect(() => () => stopWatch(), []);

  return { coords, accuracy, permission, error, request, requestHighAccuracy };
}
