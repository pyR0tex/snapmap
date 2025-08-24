// this is a test component to test supabase connection and should be deleted later
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { getPhotoSpots, type PhotoSpot } from '../lib/api/spots';

interface SpotsContextType {
  spots: PhotoSpot[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const SpotsContext = createContext<SpotsContextType | undefined>(undefined);

interface SpotsProviderProps {
  children: ReactNode;
}

export const SpotsProvider = ({ children }: SpotsProviderProps) => {
  const [spots, setSpots] = useState<PhotoSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSpots = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPhotoSpots();
      setSpots(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch spots');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpots();
  }, []);

  const contextValue: SpotsContextType = {
    spots,
    loading,
    error,
    refetch: fetchSpots,
  };

  return <SpotsContext.Provider value={contextValue}>{children}</SpotsContext.Provider>;
};

export const useSpots = () => {
  const context = useContext(SpotsContext);
  if (context === undefined) {
    throw new Error('useSpots must be used within a SpotsProvider');
  }
  return context;
};
