'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PhotoGallery } from '@/components/photos/PhotoGallery';
import { spotsApi } from '@/lib/api/spots';
import { useAuth } from '@/hooks/useAuth';
import { useModalRouting } from '@/hooks/useModalRouting';
import type { Spot } from '@/types';

interface SpotInfoProps {
  spotId: string;
}

export function SpotInfo({ spotId }: SpotInfoProps) {
  const [spot, setSpot] = useState<Spot | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { openUpload } = useModalRouting();

  useEffect(() => {
    const fetchSpot = async () => {
      try {
        const { data, error } = await spotsApi.getSpotById(spotId);
        if (data) setSpot(data);
      } catch (err) {
        console.error('Error fetching spot:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpot();
  }, [spotId]);

  if (loading) return <div>Loading...</div>;
  if (!spot) return <div>Spot not found</div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{spot.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">{spot.description}</p>
          <div className="text-sm text-gray-500">
            <p>
              📍 {spot.latitude.toFixed(6)}, {spot.longitude.toFixed(6)}
            </p>
            <p>📅 Added {new Date(spot.created_at).toLocaleDateString()}</p>
          </div>
        </CardContent>
      </Card>

      <PhotoGallery spotId={spotId} />

      {user && (
        <Button onClick={() => openUpload(spotId)} className="w-full">
          Add Photo to this Spot
        </Button>
      )}
    </div>
  );
}
