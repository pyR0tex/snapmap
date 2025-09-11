'use client';

import { useState, useEffect } from 'react';
import { SidebarHeader } from './SidebarHeader';
import { TestComponent } from '../TestComponent';
import { ProfileDrawer } from '../profile/ProfileDrawer';
import { TestPOIs } from '../TestPOIs';

export const Sidebar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // NEW: open drawer when the map prompt requests sign-in
  useEffect(() => {
    const onOpen = () => setIsProfileOpen(true);
    window.addEventListener('open-profile-drawer', onOpen as EventListener);
    return () => window.removeEventListener('open-profile-drawer', onOpen as EventListener);
  }, []);

  return (
    <>
      <div className="w-[28rem] bg-background text-foreground h-full overflow-hidden flex flex-col rounded-l-xl">
        {/* Header */}
        <SidebarHeader onProfileClick={() => setIsProfileOpen(true)} />

        {/* Points List Header */}
        <div className="px-4 py-6 border-b border-divider">
          <h2 className="text-lg font-semibold">Points of Interest</h2>
        </div>

        {/* Points List Content */}
        <div className="flex-1 overflow-y-auto">
          <TestComponent />
        </div>

        {/* POI Testing Component TODO: REMOVE AFTER TESTING */}
        <TestPOIs />
      </div>

      {/* Profile Drawer */}
      <ProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};
