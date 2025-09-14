'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ImageViewerProps {
  isOpen: boolean;
  photos: { id?: string | number; url: string }[];
  initialIndex?: number;
  onClose: () => void;
}

export const ImageViewer = ({ isOpen, photos, initialIndex = 0, onClose }: ImageViewerProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(initialIndex);

  // Update selected index when initialIndex changes
  useEffect(() => {
    setSelectedImageIndex(initialIndex);
  }, [initialIndex]);

  // Reset index when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedImageIndex(0);
    }
  }, [isOpen]);

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % photos.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      } else if (e.key === 'ArrowLeft') {
        prevImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, photos.length]);

  if (!isOpen || photos.length === 0) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm">
      <div className="relative w-full h-full flex items-center justify-center p-4">
        {/* Close button */}
        <button
          className="absolute top-4 left-4 z-50 p-3 bg-black/70 hover:bg-black/90 rounded-full text-white transition-colors cursor-pointer"
          onClick={onClose}
          type="button"
          aria-label="Close image viewer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Navigation buttons - only show if multiple images */}
        {photos.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/70 hover:bg-black/90 rounded-full text-white transition-colors cursor-pointer"
              onClick={prevImage}
              type="button"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 bg-black/70 hover:bg-black/90 rounded-full text-white transition-colors cursor-pointer"
              onClick={nextImage}
              type="button"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Main image */}
        <div className="max-w-full max-h-full flex items-center justify-center">
          <img
            src={photos[selectedImageIndex]?.url || ''}
            alt={`Image ${selectedImageIndex + 1} of ${photos.length}`}
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none"
          />
        </div>

        {/* Image counter - only show if multiple images */}
        {photos.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
            {selectedImageIndex + 1} / {photos.length}
          </div>
        )}

        {/* Thumbnail navigation - only show if multiple images */}
        {photos.length > 1 && (
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex gap-2 max-w-xs overflow-x-auto scrollbar-hide z-50">
            {photos.map((photo, index) => (
              <button
                key={photo.id || index}
                onClick={() => setSelectedImageIndex(index)}
                type="button"
                className={`flex-shrink-0 w-12 h-12 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                  index === selectedImageIndex 
                    ? 'border-white scale-110' 
                    : 'border-white/50 hover:border-white/80'
                }`}
                aria-label={`View image ${index + 1}`}
              >
                <img
                  src={photo.url}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover select-none"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};