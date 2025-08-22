'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useModalRouting } from '@/hooks/useModalRouting';
import type { Spot } from '@/types';

interface SpotCardProps {
  spot: Spot;
}

export function SpotCard({ spot }: SpotCardProps) {
  const { openSpot } = useModalRouting();

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => openSpot(spot.id)}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{spot.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{spot.description}</p>
        <div className="text-xs text-gray-500">
          <p>📸 {spot.photo_count || 0} photos</p>
          <p>📅 {new Date(spot.created_at).toLocaleDateString()}</p>
        </div>
      </CardContent>
    </Card>
  );
}
