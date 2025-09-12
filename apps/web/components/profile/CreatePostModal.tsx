'use client';

import React, { useState, useEffect } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';
import { Textarea } from '@heroui/input';
import { Autocomplete, AutocompleteItem } from '@heroui/autocomplete';
import { useAuth } from '@/hooks/useAuth';
import { usePOIs } from '@/hooks/usePOIs';
import { usePosts } from '@/hooks/usePosts';
import type { PostFormData } from '@/types';

type CreatePostModalProps = {
  isOpen: boolean;
  onOpenChange: () => void;
  onPostCreated: () => void;
  onCreateNewPOI: () => void;
  selectedPOIId?: string;
  lockPOISelection?: boolean;
};

export const CreatePostModal = ({
  isOpen,
  onOpenChange,
  onPostCreated,
  onCreateNewPOI,
  selectedPOIId,
  lockPOISelection = false,
}: CreatePostModalProps) => {
  const [formData, setFormData] = useState<PostFormData>({
    photos: [],
    selectedPOI: '',
    description: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { pois, loading: poisLoading } = usePOIs();
  const { createPost } = usePosts();

  // Set selected POI when coming from POI creation flow
  useEffect(() => {
    if (selectedPOIId && selectedPOIId !== formData.selectedPOI) {
      setFormData((prev) => ({ ...prev, selectedPOI: selectedPOIId }));
    }
  }, [selectedPOIId, formData.selectedPOI]);

  const handleClose = () => {
    setFormData({ photos: [], selectedPOI: '', description: '' });
    setError(null);
    setIsCreating(false);
    onOpenChange();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const maxSizeInKB = 500;
    const maxSizeInBytes = maxSizeInKB * 1024;

    const validFiles: File[] = [];
    const rejectedFiles: string[] = [];

    files.forEach((file) => {
      if (file.size > maxSizeInBytes) {
        rejectedFiles.push(`${file.name} (${(file.size / 1024).toFixed(0)}KB)`);
      } else {
        validFiles.push(file);
      }
    });

    if (rejectedFiles.length > 0) {
      setError(`Files too large (max ${maxSizeInKB}KB): ${rejectedFiles.join(', ')}`);
    } else {
      setError(null);
    }

    setFormData((prev) => ({ ...prev, photos: [...prev.photos, ...validFiles] }));
  };

  const handleRemovePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleDescriptionChange = (value: string) => {
    setFormData((prev) => ({ ...prev, description: value }));
  };

  const handlePOISelect = (key: React.Key | null) => {
    if (lockPOISelection) return; // Don't allow changes when locked
    
    const value = String(key);
    if (value === 'create_new') {
      onCreateNewPOI();
    } else {
      setFormData((prev) => ({ ...prev, selectedPOI: value }));
    }
  };

  // Get the selected POI title for display when locked
  const selectedPOITitle = selectedPOIId ? 
    pois.find(poi => poi.id.toString() === selectedPOIId)?.title || `POI #${selectedPOIId}` 
    : '';

  const handleSubmit = async () => {
    if (!user) return;

    setError(null);

    const poiIdToUse = lockPOISelection && selectedPOIId ? selectedPOIId : formData.selectedPOI;
    
    if (!poiIdToUse || poiIdToUse === 'create_new') {
      setError('Please select a location');
      return;
    }

    if (formData.photos.length === 0) {
      setError('Please select at least one photo');
      return;
    }

    setIsCreating(true);

    try {
      const { error } = await createPost(
        {
          description: formData.description || '',
          poi_id: parseInt(poiIdToUse),
          photos: formData.photos,
        },
        user.id,
      );

      if (error) {
        setError(error);
        return;
      }

      onPostCreated();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsCreating(false);
    }
  };

  // Don't render the modal if user is not authenticated
  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onOpenChange={handleClose} placement="center" size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Create New Post</ModalHeader>
            <ModalBody className="min-h-[400px]">
              <div className="space-y-6">
                {/* Error Display */}
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                {/* Photo Upload Section */}
                <div>
                  <div className="border-2 border-gray-500 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label htmlFor="photo-upload" className="cursor-pointer">
                      <div className="text-4xl mb-2">📸</div>
                      <p className="text-gray-600">Click to select photos (max 500KB each)</p>
                    </label>
                  </div>
                  {/* Photo Previews */}
                  {formData.photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {formData.photos.map((photo, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(photo)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <button
                            onClick={() => handleRemovePhoto(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* POI Selection */}
                <div>
                  {lockPOISelection && selectedPOIId ? (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Location</label>
                      <div className="flex items-center gap-2 p-3 border border-divider rounded-lg bg-content2">
                        <span className="text-foreground">{selectedPOITitle}</span>
                        <span className="text-xs text-foreground/60 ml-auto">(locked)</span>
                      </div>
                    </div>
                  ) : (
                    <Autocomplete
                      label="Choose Location"
                      placeholder={
                        poisLoading ? 'Loading places...' : 'Type to search for a place...'
                      }
                      selectedKey={formData.selectedPOI}
                      onSelectionChange={handlePOISelect}
                      variant="bordered"
                      isLoading={poisLoading}
                      allowsCustomValue
                      menuTrigger="focus"
                    >
                      <>
                        <AutocompleteItem key="create_new" textValue="+ Create New Place">
                          + Create New Place
                        </AutocompleteItem>
                        {pois.map((poi) => (
                          <AutocompleteItem key={poi.id.toString()}>{poi.title}</AutocompleteItem>
                        ))}
                      </>
                    </Autocomplete>
                  )}
                </div>

                {/* Description */}
                <div>
                  <Textarea
                    label="Description"
                    placeholder="Share your experience at this place..."
                    value={formData.description}
                    onValueChange={handleDescriptionChange}
                    variant="bordered"
                    minRows={3}
                    maxRows={6}
                  />
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" className="rounded-full" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                className="bg-blue-500 rounded-full"
                onPress={handleSubmit}
                isLoading={isCreating}
                disabled={isCreating}
              >
                {isCreating ? 'Creating Post...' : 'Create Post'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
