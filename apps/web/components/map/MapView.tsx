'use client';

import { useState, useEffect, useRef } from 'react';
import { Navigation } from 'lucide-react';
import { usePOIs, type POI } from '../../hooks/usePOIs';
import { useGoogleMap } from '@/hooks/useGoogleMap';
import { useUserMarker } from '@/hooks/useUserMarker';
import { useMapIdlePOIFetch } from '@/hooks/useMapIdlePOIFetch';
import { useClickToCreatePOI } from '@/hooks/useClickToCreatePOI';
import { POIPopup } from './POIPopup';
import { CreatePostModal } from '../profile/CreatePostModal';
import { CreatePOIAtMarkerModal } from './CreatePOIAtMarkerModal';
import { CreatePOIFormModal } from './CreatePOIFormModal';
import AuthForms from '../auth/AuthForms';
import { Modal, ModalContent } from '@heroui/modal';

type Coords = { lat: number; lng: number };

export type MapViewProps = {
  userCenter?: Coords;
  onRecenter?: () => void;
};

export const MapView = ({ userCenter, onRecenter }: MapViewProps) => {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedPOIForPost, setSelectedPOIForPost] = useState<number | null>(null);
  const [poiRefreshTrigger, setPOIRefreshTrigger] = useState(0);

  // Google Maps integration
  const map = useGoogleMap(
    mapDivRef,
    userCenter ?? { lat: 33.8121, lng: -117.919 },
    userCenter ? 14 : 12,
  );

  const { pois, getPOIsByDistance } = usePOIs();

  // Pan & maintain the user's marker whenever userCenter updates
  useUserMarker(map, userCenter);

  // Fetch POIs when map settles (idle)
  useMapIdlePOIFetch(map, getPOIsByDistance);

  // Custom POI markers implementation using usePOIs
  useEffect(() => {
    if (!map || !pois || pois.length === 0) return;

    const markers: google.maps.marker.AdvancedMarkerElement[] = [];

    // Add click listener to map to close modal
    const mapClickListener = map.addListener('click', () => {
      if (isPopupOpen) {
        handleClosePopup();
      }
    });

    pois.forEach((poi) => {
      // Extract coordinates from the POI
      let lat: number, lng: number;

      if (typeof poi.lat === 'number' && typeof poi.lng === 'number') {
        lat = poi.lat;
        lng = poi.lng;
      } else if (typeof poi.coordinates === 'string') {
        // Parse WKT format: POINT(lng lat)
        const match = /POINT\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/.exec(poi.coordinates);
        if (match) {
          lng = Number(match[1]);
          lat = Number(match[2]);
        } else {
          return; // Skip this POI if coordinates can't be parsed
        }
      } else {
        return; // Skip this POI if no valid coordinates
      }

      // Create custom marker content
      const markerContent = document.createElement('div');
      markerContent.style.cursor = 'pointer';
      markerContent.innerHTML = `
        <svg width="36" height="48" viewBox="0 0 24 32" style="pointer-events: none;">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" 
                fill="#22c55e" stroke="#ffffff" stroke-width="2"/>
        </svg>
      `;
      markerContent.title = poi.title || `POI #${poi.id}`;

      // Add click listener to open POIPopup
      markerContent.addEventListener('click', (e) => {
        e.stopPropagation();

        // Close Create POI modal if it's open
        createPOIControls?.closePOIModal();

        setSelectedPOI(poi);
        setIsPopupOpen(true);
      });

      // Create marker with AdvancedMarkerElement
      const marker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat, lng },
        map,
        content: markerContent,
        title: poi.title || `POI #${poi.id}`,
      });

      markers.push(marker);
    });

    // Cleanup function to remove markers and listeners when component unmounts or pois change
    return () => {
      markers.forEach((marker) => (marker.map = null));
      google.maps.event.removeListener(mapClickListener);
    };
  }, [map, pois, isPopupOpen]);

  // Click-to-create POIs; after saving, refresh near the created point
  const createPOIControls = useClickToCreatePOI(map, async (pos) => {
    await getPOIsByDistance({ coordinates: pos, radiusMeters: 1500 });
  });

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setSelectedPOI(null);
  };

  const handleCreatePost = (poiId: number) => {
    setSelectedPOIForPost(poiId);
    setIsCreatePostModalOpen(true);
  };

  const handleSignUp = () => {
    setIsAuthModalOpen(true);
  };

  const handleCloseCreatePostModal = () => {
    setIsCreatePostModalOpen(false);
    setSelectedPOIForPost(null);
  };

  const handlePostCreated = () => {
    // Close the create post modal
    setIsCreatePostModalOpen(false);
    setSelectedPOIForPost(null);

    // Trigger a refresh of the POI popup data
    setPOIRefreshTrigger((prev) => prev + 1);
  };

  const handleCreateNewPOI = () => {
    // Handle POI creation flow if needed
    console.log('Create new POI requested from post modal');
  };

  const handleCenterToLocation = (lat: number, lng: number) => {
    if (map) {
      map.panTo({ lat, lng });
      if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
    }
  };

  // Listen for POI focus events from sidebar
  useEffect(() => {
    if (!map) return;

    const onFocusPOI = (e: Event) => {
      const { lat, lng } = (e as CustomEvent<{ lat: number; lng: number }>).detail;
      map.panTo({ lat, lng });
      if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
    };

    const onOpenPOIModal = (e: Event) => {
      const poi = (e as CustomEvent<POI>).detail;
      setSelectedPOI(poi);
      setIsPopupOpen(true);
    };

    window.addEventListener('focus-poi', onFocusPOI as EventListener);
    window.addEventListener('open-poi-modal', onOpenPOIModal as EventListener);

    return () => {
      window.removeEventListener('focus-poi', onFocusPOI as EventListener);
      window.removeEventListener('open-poi-modal', onOpenPOIModal as EventListener);
    };
  }, [map]);

  const handleRecenter = () => {
    // Immediately pan to the current coords if we have them
    if (map && userCenter) {
      map.panTo(userCenter);
      if ((map.getZoom() ?? 0) < 14) map.setZoom(14);
    }
    // Also ask upstream to try for a more precise fix
    onRecenter?.();
  };

  return (
    <div className="relative w-full h-full">
      {/* Google Maps container */}
      <div ref={mapDivRef} className="w-full h-full" />

      {/* Recenter button (~1 inch from bottom-right) */}
      <div className="absolute bottom-4 right-[1in] z-10">
        <button
          onClick={handleRecenter}
          aria-label="Recenter on my location"
          title="Recenter on my location"
          className="grid place-items-center w-11 h-11 rounded-full bg-black text-white border border-black shadow-md hover:bg-neutral-900 active:scale-95 transition"
        >
          <Navigation className="w-5 h-5 -rotate-45" />
        </button>
      </div>

      {/* POI Popup */}
      <POIPopup
        poi={selectedPOI}
        isOpen={isPopupOpen}
        onClose={handleClosePopup}
        onCreatePost={handleCreatePost}
        onCenterToLocation={handleCenterToLocation}
        onSignUp={handleSignUp}
        refreshTrigger={poiRefreshTrigger}
      />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreatePostModalOpen}
        onOpenChange={handleCloseCreatePostModal}
        onPostCreated={handlePostCreated}
        onCreateNewPOI={handleCreateNewPOI}
        selectedPOIId={selectedPOIForPost?.toString()}
        lockPOISelection={!!selectedPOIForPost}
      />

      {/* Auth Modal */}
      <Modal
        isOpen={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        placement="center"
        size="lg"
        classNames={{
          body: 'p-0',
          base: 'bg-transparent shadow-none',
          backdrop: 'bg-black/50',
        }}
      >
        <ModalContent>
          <div className="p-0">
            <AuthForms />
          </div>
        </ModalContent>
      </Modal>

      {/* POI Creation Prompt Modal */}
      <CreatePOIAtMarkerModal
        isOpen={createPOIControls.isPromptOpen}
        onClose={createPOIControls.handlePromptClose}
        onCreatePOI={createPOIControls.handleCreatePOI}
        onSignIn={createPOIControls.handleSignIn}
        coordinates={createPOIControls.selectedCoords}
        isAuthenticated={createPOIControls.isAuthenticated}
      />

      {/* POI Creation Form Modal */}
      <CreatePOIFormModal
        isOpen={createPOIControls.isCreateFormOpen}
        onClose={createPOIControls.handleCreateFormClose}
        onSubmit={createPOIControls.createPOI}
        coordinates={createPOIControls.selectedCoords}
      />
    </div>
  );
};
