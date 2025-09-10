// apps/web/components/HomePage.tsx
'use client';

import { MapView } from './map/MapView';
import { Sidebar } from './layout/Sidebar';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useAuth } from '@/hooks/useAuth'; // your existing auth hook

export const HomePage = () => {
  const { user } = useAuth();
  const { coords, permission, error, request } = useUserLocation({ auto: !!user });

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 flex">
        {/* Map takes remaining space */}
        <div className="flex-1 relative">
          <MapView userCenter={coords ?? undefined} />

          {/* Optional: small helper if location fails */}
          {user && error && (
            <div className="absolute bottom-4 left-4 bg-white/90 p-3 rounded shadow">
              <div className="text-sm text-red-600">{error}</div>
              <button className="mt-2 text-sm underline" onClick={request}>
                Try again
              </button>
            </div>
          )}
          {user && permission === 'denied' && (
            <div className="absolute bottom-4 left-4 bg-black/90 p-3 rounded shadow text-sm">
              Location permission denied. Enable it in your browser settings and retry.
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <Sidebar />
      </div>
    </div>
  );
};
