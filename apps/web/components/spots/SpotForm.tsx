'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LocationPicker } from '@/components/map/LocationPicker';
import { spotsApi } from '@/lib/api/spots';
import { useModalRouting } from '@/hooks/useModalRouting';

interface SpotFormProps {
  onSuccess: () => void;
}

export function SpotForm({ onSuccess }: SpotFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { uploadThenShowSpot } = useModalRouting();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!location) {
      setError('Please select a location on the map');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error } = await spotsApi.createSpot({
        name,
        description,
        latitude: location.lat,
        longitude: location.lng,
      });

      if (error) {
        setError(error.message);
      } else if (data) {
        uploadThenShowSpot(data.id);
        onSuccess();
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          placeholder="Spot name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <Textarea
          placeholder="Description of this photogenic spot..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>
      <LocationPicker onLocationSelect={setLocation} selectedLocation={location} />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading || !location}>
        {loading ? 'Creating spot...' : 'Create Spot'}
      </Button>
    </form>
  );
}
