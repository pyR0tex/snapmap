'use client';

import React from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from '@heroui/modal';
import { Button } from '@heroui/button';

type CreatePOIAtMarkerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreatePOI: () => void;
  onSignIn: () => void;
  coordinates: { lat: number; lng: number } | null;
  isAuthenticated: boolean;
};

export const CreatePOIAtMarkerModal = ({ 
  isOpen, 
  onClose, 
  onCreatePOI, 
  onSignIn, 
  coordinates, 
  isAuthenticated 
}: CreatePOIAtMarkerModalProps) => (
  <Modal isOpen={isOpen} onOpenChange={onClose} placement="center" size="sm">
    <ModalContent>
      {(onCloseModal) => (
        <>
          <ModalHeader className="flex flex-col gap-1">
            {isAuthenticated ? 'Create POI?' : 'Sign in required'}
            {coordinates && (
              <p className="text-sm text-default-500">
                {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
              </p>
            )}
          </ModalHeader>
          <ModalBody>
            <p className="text-sm">
              {isAuthenticated 
                ? 'Would you like to create a POI at this location?' 
                : 'You must be signed in to create a POI.'}
            </p>
          </ModalBody>
          <ModalFooter>
            <Button color="danger" variant="light" onPress={onCloseModal} className="rounded-full">
              {isAuthenticated ? 'Cancel' : 'Close'}
            </Button>
            <Button 
              color="primary" 
              onPress={isAuthenticated ? onCreatePOI : onSignIn}
              className="bg-blue-500 rounded-full"
            >
              {isAuthenticated ? 'Create' : 'Sign in'}
            </Button>
          </ModalFooter>
        </>
      )}
    </ModalContent>
  </Modal>
);