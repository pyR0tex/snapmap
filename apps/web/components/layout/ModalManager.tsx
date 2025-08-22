'use client';

import { LoginModal } from '@/components/auth/LoginModal';
import { SignupModal } from '@/components/auth/SignupModal';
import { SpotDetailsModal } from '@/components/spots/SpotDetailsModal';
import { CreateSpotModal } from '@/components/spots/CreateSpotModal';
import { PhotoUploadModal } from '@/components/photos/PhotoUploadModal';
import { PhotoViewerModal } from '@/components/photos/PhotoViewerModal';
import { useModalRouting } from '@/hooks/useModalRouting';

interface ModalManagerProps {
  searchParams: {
    spot?: string;
    upload?: string;
    create?: string;
    login?: string;
    signup?: string;
    photo?: string;
    spotId?: string;
  };
}

export function ModalManager({ searchParams }: ModalManagerProps) {
  const { closeModal } = useModalRouting();

  return (
    <>
      {/* Authentication Modals */}
      <LoginModal isOpen={!!searchParams.login} onClose={closeModal} />

      <SignupModal isOpen={!!searchParams.signup} onClose={closeModal} />

      {/* Spot Modals */}
      <SpotDetailsModal
        isOpen={!!searchParams.spot}
        spotId={searchParams.spot || null}
        onClose={closeModal}
      />

      <CreateSpotModal isOpen={!!searchParams.create} onClose={closeModal} />

      {/* Photo Modals */}
      <PhotoUploadModal
        isOpen={!!searchParams.upload}
        onClose={closeModal}
        spotId={searchParams.spotId}
      />

      <PhotoViewerModal
        isOpen={!!searchParams.photo}
        photoId={searchParams.photo || null}
        onClose={closeModal}
      />
    </>
  );
}
