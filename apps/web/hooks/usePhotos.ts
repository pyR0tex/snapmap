'use client';

import { useEffect, useState } from 'react';
import { photosApi } from '@/lib/api/photos';
import type { Photo } from '@/types';

export function usePhotos(spotId?: string) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPhotos = async () => {
    if (!spotId) return;

    try {
      setLoading(true);
      setError(null);
      const { data, error } = await photosApi.getPhotosBySpot(spotId);

      if (error) {
        setError(error.message);
      } else if (data) {
        setPhotos(data);
      }
    } catch (err) {
      setError('Failed to fetch photos');
    } finally {
      setLoading(false);
    }
  };

  const uploadPhoto = async (photoData: { file: File; caption?: string; spotId?: string }) => {
    try {
      const { data, error } = await photosApi.uploadPhoto(photoData);

      if (error) {
        throw new Error(error instanceof Error ? error.message : 'Upload failed');
      } else if (data) {
        setPhotos((prev) => [data, ...prev]);
        return data;
      }
    } catch (err) {
      throw err;
    }
  };

  const deletePhoto = async (photoId: string) => {
    try {
      const { error } = await photosApi.deletePhoto(photoId);

      if (error) {
        throw new Error(error instanceof Error ? error.message : 'Delete failed');
      } else {
        setPhotos((prev) => prev.filter((photo) => photo.id !== photoId));
      }
    } catch (err) {
      throw err;
    }
  };

  const refreshPhotos = () => {
    fetchPhotos();
  };

  useEffect(() => {
    fetchPhotos();
  }, [spotId]);

  return {
    photos,
    loading,
    error,
    uploadPhoto,
    deletePhoto,
    refreshPhotos,
  };
}
