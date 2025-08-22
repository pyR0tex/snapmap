'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number }) => void;
  selectedLocation?: { lat: number; lng: number } | null;
}

export function LocationPicker({ onLocationSelect, selectedLocation }: LocationPickerProps) {
  const [isSelecting, setIsSelecting] = useState(false);

  // TODO: Implement actual location picking with map
  const handleMockLocationSelect = () => {
    // Mock location for development
    const mockLocation = {
      lat: 37.7749 + (Math.random() - 0.5) * 0.1,
      lng: -122.4194 + (Math.random() - 0.5) * 0.1,
    };
    onLocationSelect(mockLocation);
    setIsSelecting(false);
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsSelecting(!isSelecting)}
        className="w-full"
      >
        {selectedLocation
          ? `📍 ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
          : '📍 Select location on map'}
      </Button>

      {isSelecting && (
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Click on the map to select location</p>
          <Button type="button" size="sm" onClick={handleMockLocationSelect}>
            Use Random Location (Dev)
          </Button>
        </div>
      )}
    </div>
  );
}
