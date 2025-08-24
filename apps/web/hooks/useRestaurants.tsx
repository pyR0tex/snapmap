// this is a test component to test supabase connection and should be deleted later
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { getRestaurants } from '../lib/api/restaurants';
import type { Restaurant } from '../types';

interface RestaurantsContextType {
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const RestaurantsContext = createContext<RestaurantsContextType | undefined>(undefined);

interface RestaurantsProviderProps {
  children: ReactNode;
}

export const RestaurantsProvider = ({ children }: RestaurantsProviderProps) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getRestaurants();
      setRestaurants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const contextValue: RestaurantsContextType = {
    restaurants,
    loading,
    error,
    refetch: fetchRestaurants,
  };

  return <RestaurantsContext.Provider value={contextValue}>{children}</RestaurantsContext.Provider>;
};

export const useRestaurants = () => {
  const context = useContext(RestaurantsContext);
  if (context === undefined) {
    throw new Error('useRestaurants must be used within a RestaurantsProvider');
  }
  return context;
};
