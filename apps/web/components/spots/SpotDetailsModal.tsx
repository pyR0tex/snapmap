'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SpotInfo } from './SpotInfo';

interface SpotDetailsModalProps {
  isOpen: boolean;
  spotId: string | null;
  onClose: () => void;
}

export function SpotDetailsModal({ isOpen, spotId, onClose }: SpotDetailsModalProps) {
  if (!spotId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Photogenic Spot</DialogTitle>
        </DialogHeader>
        <SpotInfo spotId={spotId} />
      </DialogContent>
    </Dialog>
  );
}
