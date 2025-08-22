'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PhotoUploadForm } from './PhotoUploadForm';

interface PhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  spotId?: string;
}

export function PhotoUploadModal({ isOpen, onClose, spotId }: PhotoUploadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Photo</DialogTitle>
        </DialogHeader>
        <PhotoUploadForm onSuccess={onClose} spotId={spotId} />
      </DialogContent>
    </Dialog>
  );
}
