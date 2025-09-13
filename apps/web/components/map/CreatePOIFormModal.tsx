'use client';

import React, { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';
import { Input, Textarea } from '@heroui/input';
import { Autocomplete, AutocompleteItem } from '@heroui/autocomplete';
import { useCategories } from '@/hooks/useCategories';

type CreatePOIFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, categoryId: number) => Promise<{ success: boolean; error?: string }>;
  coordinates: { lat: number; lng: number } | null;
};

export const CreatePOIFormModal = ({ isOpen, onClose, onSubmit, coordinates }: CreatePOIFormModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { categories, loading: categoriesLoading } = useCategories();

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setCategoryId('');
    setError(null);
    setIsCreating(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    setError(null);
    setIsCreating(true);

    try {
      const result = await onSubmit(title.trim(), description.trim(), parseInt(categoryId));
      
      if (result.success) {
        handleClose();
      } else {
        setError(result.error || 'Failed to create POI');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create POI');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={handleClose} placement="center" size="lg">
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Create POI
              {coordinates && (
                <p className="text-sm text-default-500">
                  {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                </p>
              )}
            </ModalHeader>
            <ModalBody className="space-y-4">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}
              
              <Input
                label="Title"
                placeholder="Enter POI title"
                value={title}
                onValueChange={setTitle}
                variant="bordered"
                isRequired
                maxLength={120}
              />
              
              <Textarea
                label="Description"
                placeholder="Optional details about this place..."
                value={description}
                onValueChange={setDescription}
                variant="bordered"
                minRows={3}
                maxRows={6}
                maxLength={600}
              />

              <Autocomplete
                label="Category"
                placeholder={categoriesLoading ? 'Loading categories...' : 'Select a category...'}
                selectedKey={categoryId}
                onSelectionChange={(key) => setCategoryId(String(key || ''))}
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
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onCloseModal} className="rounded-full">
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={handleSubmit}
                isLoading={isCreating}
                disabled={isCreating}
                className="bg-blue-500 rounded-full"
              >
                {isCreating ? 'Creating...' : 'Create POI'}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};