'use client';

import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';
import { Avatar } from '@heroui/avatar';
import { uploadProfilePhoto } from '@/lib/api/photos';
import { updateUserProfile } from '@/lib/api/auth';
import { useAuth } from '@/hooks/useAuth';
import type { UserWithProfile } from '@/types';

interface UpdateProfilePictureModalProps {
  isOpen: boolean;
  onOpenChange: () => void;
  user: UserWithProfile;
}

export const UpdateProfilePictureModal = ({
  isOpen,
  onOpenChange,
  user,
}: UpdateProfilePictureModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const { refetchUser } = useAuth();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleUpdateProfilePicture = async () => {
    if (!selectedFile || !user) return;

    setUploading(true);
    try {
      // Upload the photo to storage
      const uploadResult = await uploadProfilePhoto(selectedFile, user.id);

      if (uploadResult.error) {
        console.error('Failed to upload profile picture:', uploadResult.error);
        return;
      }

      if (uploadResult.url) {
        // Update the user profile with the new profile picture URL
        const updateResult = await updateUserProfile(user.id, {
          profile_picture: uploadResult.url,
        });

        if (updateResult.error) {
          console.error('Failed to update user profile:', updateResult.error);
          return;
        }

        console.log('Profile picture updated successfully:', uploadResult.url);

        // Refresh the user context to show the new profile picture immediately
        await refetchUser();
      }

      onOpenChange();
      setSelectedFile(null);
    } catch (error) {
      console.error('Failed to update profile picture:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    onOpenChange();
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={handleClose} placement="center">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Update Profile Picture</ModalHeader>
            <ModalBody>
              <div className="space-y-4">
                <div className="flex justify-center">
                  {selectedFile ? (
                    <img
                      src={URL.createObjectURL(selectedFile)}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-full"
                    />
                  ) : (
                    <Avatar
                      src={user.profile.profile_picture || ''}
                      alt={user.profile.name || 'User Name'}
                      className="w-32 h-32 text-large"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Choose Profile Picture</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full p-3 rounded-lg bg-background text-foreground file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90"
                  />
                  {selectedFile && (
                    <div className="text-sm text-foreground-500 mt-2">
                      Selected: {selectedFile.name}
                    </div>
                  )}
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose} className="rounded-full">
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={handleUpdateProfilePicture}
                isDisabled={!selectedFile}
                isLoading={uploading}
                className="bg-blue-500 rounded-full"
              >
                {uploading ? 'Updating...' : 'Update Picture'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
