'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SpotForm } from './SpotForm';

interface CreateSpotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateSpotModal({ isOpen, onClose }: CreateSpotModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Photogenic Spot</DialogTitle>
        </DialogHeader>
        <SpotForm onSuccess={onClose} />
      </DialogContent>
    </Dialog>
  );
}
