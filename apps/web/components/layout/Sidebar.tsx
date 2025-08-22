'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SpotCard } from '@/components/spots/SpotCard';
import { spotsApi } from '@/lib/api/spots';
import { useAuth } from '@/hooks/useAuth';
import type { Spot } from '@/types';

export function Sidebar() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const { data, error } = await spotsApi.getAllSpots();
        if (error) {
          console.error('Error fetching spots:', error);
        } else if (data) {
          setSpots(data);
        }
      } catch (_err) {
        console.error('Error fetching spots:', _err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpots();
  }, []);

  if (isCollapsed) {
    return (
      <div className="w-12 bg-white border-r border-gray-200 p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsCollapsed(false)}
          className="w-full"
        >
          →
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Photogenic Spots</h2>
          <Button variant="outline" size="sm" onClick={() => setIsCollapsed(true)}>
            ←
          </Button>
        </div>

        {user && (
          <Button
            onClick={() => router.push('/?create=true')}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            ➕ Add New Spot
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="text-center text-gray-500">Loading spots...</div>
        ) : spots.length === 0 ? (
          <div className="text-center text-gray-500">
            <p>No spots yet</p>
            <p className="text-sm mt-2">Be the first to add a photogenic spot!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {spots.map((spot) => (
              <SpotCard key={spot.id} spot={spot} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
