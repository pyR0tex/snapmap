'use client';

import { useState } from 'react';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { Search, User } from 'lucide-react';
import { ProfileDrawer } from '../ProfileDrawer';

export function PointsOfInterestSidebar() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <>
      <div className="w-[28rem] bg-background text-foreground h-full overflow-hidden flex flex-col rounded-l-xl">
        {/* Header with Snapmap title and Profile */}
        <div className="p-4 border-b border-divider">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold">Snapmap</h1>
            <Button
              isIconOnly
              variant="solid"
              color="primary"
              className="rounded-full"
              onClick={() => setIsProfileOpen(true)}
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

        {/* Points List Header */}
        <div className="px-4 py-6 border-b border-divider">
          <h2 className="text-lg font-semibold">Points of Interest</h2>
        </div>

        {/* Empty Points List */}
        <div className="flex-1 overflow-y-auto">{/* pois */}</div>
      </div>

      {/* Profile Drawer */}
      {<ProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />}
    </>
  );
}
