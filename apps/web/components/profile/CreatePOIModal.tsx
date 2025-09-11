'use client';

import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';
import { Input, Textarea } from '@heroui/input';
import { Autocomplete, AutocompleteItem } from '@heroui/autocomplete';
import { useAuth } from '@/hooks/useAuth';
import { usePOIs } from '@/hooks/usePOIs';
import { useCategories } from '@/hooks/useCategories';
import type { POIFormData } from '@/types';

type CreatePOIModalProps = {
  isOpen: boolean;
  onOpenChange: () => void;
  onPOICreated: (poiId: string) => void;
  onBackToPost: () => void;
};

export const CreatePOIModal = ({
  isOpen,
  onOpenChange,
  onPOICreated,
  onBackToPost,
}: CreatePOIModalProps) => {
  const [poiFormData, setPoiFormData] = useState<POIFormData>({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    category_id: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { createPOI } = usePOIs();
  const { categories, loading: categoriesLoading } = useCategories();

  if (!user) return null;

  const handleClose = () => {
    setPoiFormData({ title: '', description: '', latitude: '', longitude: '', category_id: '' });
    setError(null);
    setIsCreating(false);
    onOpenChange();
  };

  const handlePOIFormChange = (field: keyof POIFormData, value: string) => {
    setPoiFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePOISubmit = async () => {
    if (!user) return;

    setError(null);

    if (!poiFormData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!poiFormData.latitude.trim() || !poiFormData.longitude.trim()) {
      setError('Please enter valid coordinates');
      return;
    }

    if (!poiFormData.category_id) {
      setError('Please select a category');
      return;
    }

    const lat = parseFloat(poiFormData.latitude);
    const lng = parseFloat(poiFormData.longitude);

    if (isNaN(lat) || isNaN(lng)) {
      setError('Please enter valid numeric coordinates');
      return;
    }

    setIsCreating(true);

    try {
      const { data: updatedPOIs, error } = await createPOI({
        title: poiFormData.title,
        description: poiFormData.description || null,
        coordinates: { lat, lng },
        category_id: parseInt(poiFormData.category_id),
      });

      if (error) {
        setError(error);
        return;
      }

      if (updatedPOIs && updatedPOIs.length > 0) {
        const newPOI = updatedPOIs[0];
        newPOI && onPOICreated(newPOI.id.toString());
        setPoiFormData({
          title: '',
          description: '',
          latitude: '',
          longitude: '',
          category_id: '',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create POI');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={handleClose} placement="center" size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Add New Place</ModalHeader>
            <ModalBody className="min-h-[400px]">
              <div className="space-y-6">
                {/* Error Display */}
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                {/* Title */}
                <div>
                  <Input
                    label="Place Name"
                    placeholder="Enter the name of the place..."
                    value={poiFormData.title}
                    onValueChange={(value) => handlePOIFormChange('title', value)}
                    variant="bordered"
                    isRequired
                  />
                </div>

                {/* Description */}
                <div>
                  <Textarea
                    label="Description"
                    placeholder="Describe this place..."
                    value={poiFormData.description}
                    onValueChange={(value) => handlePOIFormChange('description', value)}
                    variant="bordered"
                    minRows={2}
                    maxRows={4}
                  />
                </div>

                {/* Coordinates */}
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Latitude"
                    placeholder="e.g., 40.7128"
                    value={poiFormData.latitude}
                    onValueChange={(value) => handlePOIFormChange('latitude', value)}
                    variant="bordered"
                    type="number"
                    step="any"
                    isRequired
                  />
                  <Input
                    label="Longitude"
                    placeholder="e.g., -74.0060"
                    value={poiFormData.longitude}
                    onValueChange={(value) => handlePOIFormChange('longitude', value)}
                    variant="bordered"
                    type="number"
                    step="any"
                    isRequired
                  />
                </div>

                {/* Category Selection */}
                <div>
                  <Autocomplete
                    label="Category"
                    placeholder={
                      categoriesLoading ? 'Loading categories...' : 'Select a category...'
                    }
                    selectedKey={poiFormData.category_id}
                    onSelectionChange={(key) =>
                      handlePOIFormChange('category_id', String(key || ''))
                    }
                    variant="bordered"
                    isLoading={categoriesLoading}
                    isRequired
                  >
                    {categories.map((category) => (
                      <AutocompleteItem key={category.id.toString()}>
                        {category.name}
                      </AutocompleteItem>
                    ))}
                  </Autocomplete>
                </div>

                <div className="text-sm text-gray-600">
                  <p>
                    💡 Tip: You can find coordinates by searching for a location on Google Maps and
                    right-clicking to get the lat/lng values.
                  </p>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button
                color="secondary"
                variant="light"
                onPress={onBackToPost}
                className="rounded-full"
              >
                Back to Post
              </Button>
              <Button color="danger" variant="light" className="rounded-full" onPress={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                className="bg-blue-500 rounded-full"
                onPress={handlePOISubmit}
                isLoading={isCreating}
                disabled={isCreating}
              >
                {isCreating ? 'Creating Place...' : 'Create Place'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
