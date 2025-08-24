// this is a test component to test supabase connection and should be deleted later
import { supabase } from '../supabase';
import type { Tables } from '../../types/database.types';

export type PhotoSpot = Tables<'example_restaurants'>;

// Get all photo spots
export async function getPhotoSpots(): Promise<PhotoSpot[]> {
  const { data, error } = await supabase.from('example_restaurants').select();

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
