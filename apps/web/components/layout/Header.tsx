'use client';

import { Button } from '@heroui/button';

export function Header() {
  return (
    <header className="absolute top-4 left-4 z-10">
      {/* Map/Satellite Toggle */}
      <div className="flex bg-white rounded-md shadow-sm overflow-hidden">
        <Button size="sm" variant="solid" color="primary" className="rounded-none rounded-l-md">
          Map
        </Button>
        <Button size="sm" variant="light" className="rounded-none rounded-r-md">
          Satellite
        </Button>
      </div>
    </header>
  );
}
