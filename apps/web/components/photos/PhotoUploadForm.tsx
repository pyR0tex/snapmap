'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { photosApi } from '@/lib/api/photos';
import { useModalRouting } from '@/hooks/useModalRouting';

interface PhotoUploadFormProps {
  onSuccess: () => void;
  spotId?: string;
}

export function PhotoUploadForm({ onSuccess, spotId }: PhotoUploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { uploadThenShowSpot } = useModalRouting();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a photo');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error } = await photosApi.uploadPhoto({
        file,
        caption,
        spotId,
      });

      if (error) {
        setError(error instanceof Error ? error.message : 'Upload failed');
      } else if (data) {
        // If uploaded to existing spot, show that spot
        // If new spot created, show the new spot
        uploadThenShowSpot(data.spot_id);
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
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          required
        />
      </div>
      <div>
        <Textarea
          placeholder="Photo caption (optional)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={3}
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading || !file}>
        {loading ? 'Uploading...' : 'Upload Photo'}
      </Button>
    </form>
  );
}
