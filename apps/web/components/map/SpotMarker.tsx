'use client';

import { Button } from '@/components/ui/button';
import { useModalRouting } from '@/hooks/useModalRouting';
import type { Spot } from '@/types';

interface SpotMarkerProps {
  spot: Spot;
  isHighlighted?: boolean;
}

export function SpotMarker({ spot, isHighlighted = false }: SpotMarkerProps) {
  const { openSpot } = useModalRouting();

  return (
    <Button
      variant={isHighlighted ? 'default' : 'outline'}
      size="sm"
      className={`mb-2 text-left text-xs w-full ${isHighlighted ? 'ring-2 ring-blue-500' : ''}`}
      onClick={() => openSpot(spot.id)}
    >
      <div>
        <div className="font-medium">{spot.name}</div>
        <div className="text-gray-500">
          📍 {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
        </div>
      </div>
    </Button>
  );
}
