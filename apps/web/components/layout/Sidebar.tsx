'use client';

import { useState, useEffect, useCallback } from 'react';
import { SidebarHeader } from './SidebarHeader';
import { ProfileDrawer } from '../profile/ProfileDrawer';
import { POISidebarList } from '../poi/POISidebarList';
import { POIResults } from '../poi/POIResults';
import { usePOIs } from '../../hooks/usePOIs';

type MapBounds = {
  center: { lat: number; lng: number };
  radiusMeters: number;
};

export const Sidebar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [clearSearchFn, setClearSearchFn] = useState<(() => void) | null>(null);
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);

  const { loading, error, searchPOIsByTitle, refetch, getPOIsByDistance } = usePOIs();

  const handleSearch = async (term: string, categoryId?: number) => {
    setSearchTerm(term);
    setIsSearchActive(true);

    const result = await searchPOIsByTitle(term, categoryId);
    if (!result.error) {
      setSearchResults(result.data);
    }
  };

  const handleClearResults = useCallback(async () => {
    setIsSearchActive(false);
    setSearchResults([]);
    setSearchTerm('');
    clearSearchFn?.(); // Clear the search input
    
    // If we have map bounds, fetch POIs within map boundaries
    // Otherwise, fall back to fetching all POIs
    if (mapBounds) {
      await getPOIsByDistance({
        coordinates: mapBounds.center,
        radiusMeters: mapBounds.radiusMeters,
      });
    } else {
      refetch();
    }
  }, [clearSearchFn, refetch, getPOIsByDistance, mapBounds]);

  const handleSetClearFunction = useCallback((clearFn: () => void) => {
    setClearSearchFn(() => clearFn);
  }, []);

  // Open the auth/profile drawer when the map prompt requests sign-in
  useEffect(() => {
    const onOpen = () => setIsProfileOpen(true);
    window.addEventListener('open-profile-drawer', onOpen as EventListener);
    return () => window.removeEventListener('open-profile-drawer', onOpen as EventListener);
  }, []);

  // Listen for map bounds updates
  useEffect(() => {
    const onMapBoundsUpdate = (event: CustomEvent<MapBounds>) => {
      setMapBounds(event.detail);
    };
    window.addEventListener('map-bounds-update', onMapBoundsUpdate as EventListener);
    return () => window.removeEventListener('map-bounds-update', onMapBoundsUpdate as EventListener);
  }, []);

  return (
    <>
      <div className="w-[28rem] bg-background text-foreground h-screen overflow-hidden flex flex-col rounded-l-xl">
        {/* Header */}
        <SidebarHeader
          onProfileClick={() => setIsProfileOpen(true)}
          onSearch={handleSearch}
          onClearSearch={handleSetClearFunction}
        />

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          {isSearchActive ? (
            /* Search Results */
            <div className="flex-1 flex flex-col overflow-hidden">
              <POIResults
                pois={searchResults}
                loading={loading}
                error={error}
                searchTerm={searchTerm}
                onClearResults={handleClearResults}
              />
            </div>
          ) : (
            <>
              {/* Points List Header */}
              <div className="px-4 py-6 border-b border-divider">
                <h2 className="text-lg font-semibold">Points of Interest</h2>
              </div>

              {/* Points List Content */}
              <div className="flex-1 overflow-y-auto">
                <POISidebarList limit={12} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Profile Drawer */}
      <ProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};
