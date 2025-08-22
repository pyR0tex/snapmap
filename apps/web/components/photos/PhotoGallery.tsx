'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { photosApi } from '@/lib/api/photos';
import { useModalRouting } from '@/hooks/useModalRouting';
import type { Photo } from '@/types';

interface PhotoGalleryProps {
  spotId: string;
}

export function PhotoGallery({ spotId }: PhotoGalleryProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const { openPhoto } = useModalRouting();

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const { data, error } = await photosApi.getPhotosBySpot(spotId);
        if (data) setPhotos(data);
      } catch (err) {
        console.error('Error fetching photos:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, [spotId]);

  if (loading) return <div>Loading photos...</div>;
  if (photos.length === 0) return <div className="text-gray-500">No photos yet</div>;

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Photos ({photos.length})</h3>
      <div className="grid grid-cols-2 gap-2">
        {photos.map((photo) => (
          <Card key={photo.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-2">
              <img
                src={photo.url}
                alt={photo.caption || 'Photo'}
                className="w-full h-24 object-cover rounded"
                onClick={() => openPhoto(photo.id)}
              />
              {photo.caption && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{photo.caption}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
