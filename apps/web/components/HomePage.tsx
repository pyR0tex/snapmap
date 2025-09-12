'use client';

import { MapView } from './map/MapView';
import { Sidebar } from './layout/Sidebar';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useAuth } from '@/hooks/useAuth';

export const HomePage = () => {
  const { user } = useAuth();
  const { coords, permission, error, requestHighAccuracy: request } =
    useUserLocation({ auto: !!user }); // auto recenter after sign-in

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 flex">
        <div className="flex-1 relative">
          <MapView userCenter={coords ?? undefined} onRecenter={request} />

          {/* Optional error helper */}
          {user && error && (
            <div className="absolute bottom-4 left-4 bg-white/90 p-3 rounded shadow">
              <div className="text-sm text-red-600">{error}</div>
              <button className="mt-2 text-sm underline" onClick={request}>
                Try again
              </button>
            </div>
          )}
          {user && permission === 'denied' && (
            <div className="absolute bottom-4 left-4 bg-black/90 p-3 rounded shadow text-sm text-white">
              Location permission denied. Enable it in your browser settings and retry.
            </div>
          )}
        </div>

        <Sidebar />
      </div>
    </div>
  );
};
