'use client';

import { Button } from '@heroui/button';
import { X } from 'lucide-react';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileDrawer({ isOpen, onClose }: ProfileDrawerProps) {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-3/4 z-50 transform transition-transform duration-500 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/50" onClick={onClose} />

      {/* Drawer Content */}
      <div className="relative bg-background text-foreground h-full w-full">
        {/* Header */}
        <div className="flex justify-center items-center p-6 border-b border-divider relative">
          <h2 className="text-2xl font-bold">Profile</h2>
          {/* Close button */}
          <Button
            isIconOnly
            variant="light"
            className="text-default-500 hover:text-foreground absolute right-6"
            onPress={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">{/* Profile content */}</div>
      </div>
    </div>
  );
}
