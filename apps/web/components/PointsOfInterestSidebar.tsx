'use client';

import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { Search, User } from 'lucide-react';

export function PointsOfInterestSidebar() {
  return (
    <div className="w-[28rem] bg-black text-white h-full overflow-hidden flex flex-col rounded-l-xl">
      {/* Header with Snapmap title and Profile */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold">Snapmap</h1>
          <Button isIconOnly variant="solid" color="primary" className="rounded-full">
            <User className="w-5 h-5" />
          </Button>
        </div>

        {/* Search Bar */}
        <Input
          placeholder="Search points of interest..."
          startContent={<Search className="w-4 h-4 py-10 text-gray-400" />}
          classNames={{
            input: 'text-white placeholder:text-gray-400',
            inputWrapper: 'bg-gray-900 border-gray-700',
          }}
        />
      </div>

      {/* Points List Header */}
      <div className="px-4 py-6 border-b border-gray-800">
        <h2 className="text-lg font-semibold">Points of Interest</h2>
      </div>

      {/* Empty Points List */}
      <div className="flex-1 overflow-y-auto">{/* Content will be added by your team */}</div>
    </div>
  );
}
