'use client';

import React, { useState } from 'react';
import { useDisclosure } from '@heroui/modal';
import { CreatePostModal } from './CreatePostModal';
import { CreatePOIModal } from './CreatePOIModal';

type PostUploadProps = {
  isOpen: boolean;
  onOpenChange: () => void;
  onPostCreated: () => void;
};

export const PostUpload = ({ isOpen, onOpenChange, onPostCreated }: PostUploadProps) => {
  const {
    isOpen: isPOICreateOpen,
    onOpen: onPOICreateOpen,
    onOpenChange: onPOICreateOpenChange,
  } = useDisclosure();
  const [selectedPOIId, setSelectedPOIId] = useState<string>('');

  const handleCreateNewPOI = () => {
    onOpenChange(); // Close post modal
    onPOICreateOpen(); // Open POI modal
  };

  const handlePOICreated = (poiId: string) => {
    setSelectedPOIId(poiId);
    onPOICreateOpenChange(); // Close POI modal
    onOpenChange(); // Reopen post modal with selected POI
  };

  const handleBackToPost = () => {
    onPOICreateOpenChange(); // Close POI modal
    onOpenChange(); // Reopen post modal
  };

  const handlePostModalClose = () => {
    setSelectedPOIId(''); // Reset selected POI when closing
    onOpenChange();
  };

  return (
    <>
      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isOpen}
        onOpenChange={handlePostModalClose}
        onPostCreated={onPostCreated}
        onCreateNewPOI={handleCreateNewPOI}
        selectedPOIId={selectedPOIId}
      />

      {/* Create POI Modal */}
      <CreatePOIModal
        isOpen={isPOICreateOpen}
        onOpenChange={onPOICreateOpenChange}
        onPOICreated={handlePOICreated}
        onBackToPost={handleBackToPost}
      />
    </>
  );
};
