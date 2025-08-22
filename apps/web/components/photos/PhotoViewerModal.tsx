'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { photosApi } from '@/lib/api/photos';
import type { Photo } from '@/types';

interface PhotoViewerModalProps {
  isOpen: boolean;
  photoId: string | null;
  onClose: () => void;
}

export function PhotoViewerModal({ isOpen, photoId, onClose }: PhotoViewerModalProps) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!photoId) return;

    const fetchPhoto = async () => {
      try {
        const { data, error } = await photosApi.getPhotoById(photoId);
        if (data) setPhoto(data);
      } catch (err) {
        console.error('Error fetching photo:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPhoto();
  }, [photoId]);

  if (!photoId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0">
        {loading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : photo ? (
          <div>
            <img
              src={photo.url}
              alt={photo.caption || 'Photo'}
              className="w-full max-h-[80vh] object-contain"
            />
            {photo.caption && (
              <div className="p-4">
                <p className="text-gray-700">{photo.caption}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Uploaded {new Date(photo.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 text-center">Photo not found</div>
        )}
      </DialogContent>
    </Dialog>
  );
}
