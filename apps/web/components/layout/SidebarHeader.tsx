'use client';

import { Button } from '@heroui/button';
import { Input } from '@heroui/input';
import { Search, User } from 'lucide-react';

interface SidebarHeaderProps {
  onProfileClick: () => void;
}

export function SidebarHeader({ onProfileClick }: SidebarHeaderProps) {
  return (
    <div className="p-4 border-b border-divider">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Snapmap</h1>
        <Button
          isIconOnly
          variant="solid"
          color="primary"
          className="rounded-full"
          onPress={onProfileClick}
        >
          <User className="w-5 h-5" />
        </Button>
      </div>

      {/* Search Bar */}
      <Input
        placeholder="Search points of interest..."
        startContent={<Search className="w-4 h-4 py-10 text-default-500" />}
        classNames={{
          input: 'text-foreground placeholder:text-default-500',
          inputWrapper: 'bg-default-100 border-divider',
        }}
      />
    </div>
  );
}
