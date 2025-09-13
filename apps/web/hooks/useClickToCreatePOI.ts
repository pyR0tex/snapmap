// apps/web/hooks/useClickToCreatePOI.ts
'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

type Coords = { lat: number; lng: number };

export function useClickToCreatePOI(
  map: google.maps.Map | null,
  refreshAround: (c: Coords) => Promise<any>,
) {
  const router = useRouter();
  
  // Modal states
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<Coords | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const pendingMarkerRef = useRef<any>(null);
  const pendingPosRef = useRef<Coords | null>(null);

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getUser();
      setIsAuthenticated(!!data?.user);
    };
    
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkAuth();
    });
    
    return () => subscription.unsubscribe();
  }, []);

  // --- GREEN choosing marker (matches POI markers) ---
  const makeMarker = (google: any, opts: { map: any; position: any; title?: string }) => {
    // Create custom marker content
    const markerContent = document.createElement('div');
    markerContent.innerHTML = `
      <div style="
        width: 12px; 
        height: 12px; 
        border: 2px solid #fff; 
        border-radius: 50%; 
        background: #22c55e;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        cursor: pointer;
      "></div>
    `;

    return new google.maps.marker.AdvancedMarkerElement({
      map: opts.map,
      position: opts.position,
      content: markerContent,
      title: opts.title,
    });
  };

  const setMarkerPosition = (marker: any, pos: Coords) => {
    // AdvancedMarkerElement uses .position property
    marker.position = pos;
  };
  const attachMarkerToMap = (marker: any, m: google.maps.Map | null) => {
    // AdvancedMarkerElement uses .map property
    marker.map = m;
  };

  const removePendingMarker = () => {
    if (pendingMarkerRef.current) {
      // Detach regardless of marker type
      if (typeof pendingMarkerRef.current.setMap === 'function') {
        pendingMarkerRef.current.setMap(null);
      } else {
        (pendingMarkerRef.current as any).map = null;
      }
      pendingMarkerRef.current = null;
    }
    pendingPosRef.current = null;
  };

  useEffect(() => {
    if (!map) return;
    const google = (window as any).google;
    if (!google) return;

    const handleMapClick = (e: google.maps.MapMouseEvent) => {
      const ll = e.latLng?.toJSON();
      if (!ll) return;
      
      pendingPosRef.current = ll;
      setSelectedCoords(ll);

      if (!pendingMarkerRef.current) {
        pendingMarkerRef.current = makeMarker(google, { map, position: ll, title: 'New POI' });
      } else {
        setMarkerPosition(pendingMarkerRef.current, ll);
        attachMarkerToMap(pendingMarkerRef.current, map);
      }

      setIsPromptOpen(true);
    };

    const clickL = map.addListener('click', handleMapClick);
    const dragL = map.addListener('dragstart', () => {
      setIsPromptOpen(false);
      setIsCreateFormOpen(false);
    });
    const zoomL = map.addListener('zoom_changed', () => {
      setIsPromptOpen(false);
      setIsCreateFormOpen(false);
    });

    return () => {
      google.maps.event.removeListener(clickL);
      google.maps.event.removeListener(dragL);
      google.maps.event.removeListener(zoomL);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  const handlePromptClose = () => {
    setIsPromptOpen(false);
    removePendingMarker();
  };

  const handleCreatePOI = () => {
    setIsPromptOpen(false);
    setIsCreateFormOpen(true);
  };

  const handleSignIn = () => {
    handlePromptClose();
    // tell the app to open the profile drawer (auth panel)
    window.dispatchEvent(
      new CustomEvent('open-profile-drawer', {
        detail: { source: 'poi-signin' },
      }),
    );
  };

  const handleCreateFormClose = () => {
    setIsCreateFormOpen(false);
    removePendingMarker();
  };

  const createPOI = async (title: string, description: string, categoryId: number) => {
    if (!selectedCoords) return { success: false, error: 'No coordinates selected' };

    const { error } = await supabase.rpc('create_poi', {
      _title: title,
      _lat: selectedCoords.lat,
      _lng: selectedCoords.lng,
      _description: description || null,
      _category_id: categoryId,
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to create POI' };
    }

    setIsCreateFormOpen(false);
    removePendingMarker();
    await refreshAround(selectedCoords);
    return { success: true };
  };

  // Return modal states and handlers for the component to use
  return {
    // Modal states
    isPromptOpen,
    isCreateFormOpen,
    selectedCoords,
    isAuthenticated,
    
    // Handlers
    handlePromptClose,
    handleCreatePOI,
    handleSignIn,
    handleCreateFormClose,
    createPOI,
    
    // Legacy close function for compatibility
    closePOIModal: () => {
      setIsPromptOpen(false);
      setIsCreateFormOpen(false);
      removePendingMarker();
    },
  };
}
