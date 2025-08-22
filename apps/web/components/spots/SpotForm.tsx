'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LocationPicker } from '@/components/map/LocationPicker';
import { spotsApi } from '@/lib/api/spots';
import { useModalRouting } from '@/hooks/useModalRouting';
import { useAuth } from '@/hooks/useAuth';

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
  const { user, loading: authLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('You must be logged in to create a spot');
      return;
    }

    if (!name.trim()) {
      setError('Please enter a spot name');
      return;
    }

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
          maxLength={100}
        />
      </div>
      <div>
        <Textarea
          placeholder="Description of this photogenic spot..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={500}
        />
      </div>
      <LocationPicker onLocationSelect={setLocation} selectedLocation={location} />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button
        type="submit"
        className="w-full"
        disabled={loading || !location || authLoading || !user}
      >
        {loading ? 'Creating spot...' : 'Create Spot'}
      </Button>
    </form>
  );
}
