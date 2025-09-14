'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Tables, TablesInsert } from '../types/database.types';

export type POI = Tables<'point_of_interests'> & {
  lat?: number;
  lng?: number;
};
export type POIInsert = TablesInsert<'point_of_interests'>;

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Filters {
  coordinates: Coordinates;
  radiusMeters: number;
  category_id?: number;
}

// Extend POIInsert to include our custom coordinates type
export interface POIInsertWithCoords extends Omit<POIInsert, 'coordinates'> {
  coordinates: Coordinates;
}

// For updates, make coordinates optional
export interface POIUpdateWithCoords extends Partial<Omit<POIInsert, 'coordinates'>> {
  coordinates?: Coordinates;
}

interface POIsContextType {
  pois: POI[];
  loading: boolean;
  error: string | null;
  hasInitialLoad: boolean;
  createPOI: (poi: POIInsertWithCoords) => Promise<{ data: POI[] | null; error: string | null }>;
  updatePOI: (
    id: number,
    updates: POIUpdateWithCoords,
  ) => Promise<{ data: POI | null; error: string | null }>;
  deletePOI: (id: number) => Promise<{ error: string | null }>;
  getPOIs: (filters?: { category_id?: number }) => Promise<void>;
  getPOIsByDistance: (filters: Filters) => Promise<{ data: POI[]; error: string | null }>;
  searchPOIsByTitle: (title: string, categoryId?: number) => Promise<{ data: POI[]; error: string | null }>;
  refetch: () => Promise<void>;
}

const POIsContext = createContext<POIsContextType | undefined>(undefined);

interface POIsProviderProps {
  children: ReactNode;
}

export const POIsProvider = ({ children }: POIsProviderProps) => {
  const [pois, setPOIs] = useState<POI[]>([]);
  const [loading, setLoading] = useState(false); // Don't show loading initially
  const [error, setError] = useState<string | null>(null);
  const [hasInitialLoad, setHasInitialLoad] = useState(false);

  const fetchPOIs = useCallback(async (filters?: { category_id?: number }) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase.rpc('get_pois_with_coords', {
        category_filter: filters?.category_id || null,
      });

      if (error) throw error;

      setPOIs(data || []);
      setHasInitialLoad(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch POIs');
    } finally {
      setLoading(false);
    }
  }, []);

  const createPOI = useCallback(async (newPOI: POIInsertWithCoords) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('point_of_interests')
        .insert([
          {
            title: newPOI.title,
            description: newPOI.description,
            coordinates: `POINT(${newPOI.coordinates.lng} ${newPOI.coordinates.lat})`,
            category_id: newPOI.category_id,
          },
        ])
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        setPOIs((prev) => [...data, ...prev]);
      }

      return { data, error: null };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create POI';
      setError(errorMsg);
      return { data: null, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const getPOIsByDistance = useCallback(async (filters: Filters) => {
    try {
      setLoading(true);
      setError(null);

      const { coordinates, radiusMeters, category_id } = filters;

      const { data, error } = await supabase.rpc('nearby_pois', {
        lat: coordinates.lat,
        lng: coordinates.lng,
        distance_meters: radiusMeters,
        category_filter: category_id || null,
      });

      if (!error) {
        setPOIs(data || []);
        setHasInitialLoad(true);
        return { data: data || [], error: null };
      }
      if (error) throw error;

      setPOIs(data || []);
      setHasInitialLoad(true);
      return { data: data || [], error: null };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch POIs by distance';
      setError(errorMsg);
      return { data: [], error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePOI = useCallback(async (id: number, updates: POIUpdateWithCoords) => {
    try {
      setLoading(true);
      setError(null);

      // Prepare the update object
      const updateData: any = {
        ...(updates.title && { title: updates.title }),
        ...(updates.description !== undefined && { description: updates.description }),
        ...(updates.category_id && { category_id: updates.category_id }),
      };

      // Handle coordinates if provided
      if (updates.coordinates) {
        updateData.coordinates = `POINT(${updates.coordinates.lng} ${updates.coordinates.lat})`;
      }

      const { data, error } = await supabase
        .from('point_of_interests')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Update the local state
      setPOIs((prev) => prev.map((poi) => (poi.id === id ? data : poi)));

      return { data, error: null };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update POI';
      setError(errorMsg);
      return { data: null, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePOI = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);

      const { error } = await supabase.from('point_of_interests').delete().eq('id', id);

      if (error) throw error;

      // Update the local state
      setPOIs((prev) => prev.filter((poi) => poi.id !== id));

      return { error: null };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete POI';
      setError(errorMsg);
      return { error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  const searchPOIsByTitle = useCallback(async (title: string, categoryId?: number) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase.rpc('search_pois_by_title', {
        search_title: title,
        category_filter: categoryId || null,
      });

      if (error) throw error;

      setPOIs(data || []);
      setHasInitialLoad(true);
      return { data: data || [], error: null };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to search POIs by title';
      setError(errorMsg);
      return { data: [], error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  // Don't automatically fetch POIs on mount - let the map control loading

  const contextValue: POIsContextType = {
    pois,
    loading,
    error,
    hasInitialLoad,
    createPOI,
    updatePOI,
    deletePOI,
    getPOIs: fetchPOIs,
    getPOIsByDistance,
    searchPOIsByTitle,
    refetch: fetchPOIs,
  };

  return <POIsContext.Provider value={contextValue}>{children}</POIsContext.Provider>;
};

export const usePOIs = () => {
  const context = useContext(POIsContext);
  if (context === undefined) {
    throw new Error('usePOIs must be used within a POIsProvider');
  }
  return context;
};
