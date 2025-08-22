'use client';

import { useEffect, useState } from 'react';
import { spotsApi } from '@/lib/api/spots';
import type { Spot } from '@/types';

export function useSpots() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSpots = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await spotsApi.getAllSpots();

      if (error) {
        setError(error.message);
      } else if (data) {
        setSpots(data);
      }
    } catch (err) {
      setError('Failed to fetch spots');
    } finally {
      setLoading(false);
    }
  };

  const addSpot = async (spotData: {
    name: string;
    description: string;
    latitude: number;
    longitude: number;
  }) => {
    try {
      const { data, error } = await spotsApi.createSpot(spotData);

      if (error) {
        throw new Error(error.message);
      } else if (data) {
        setSpots((prev) => [data, ...prev]);
        return data;
      }
    } catch (err) {
      throw err;
    }
  };

  const refreshSpots = () => {
    fetchSpots();
  };

  useEffect(() => {
    fetchSpots();
  }, []);

  return {
    spots,
    loading,
    error,
    addSpot,
    refreshSpots,
  };
}
