// this is a test component to test supabase connection and should be deleted later
import { supabase } from '../supabase';
import type { Tables } from '../../types/database.types';

export type Restaurant = Tables<'example_restaurants'>;

// Get all restaurants
export async function getRestaurants(): Promise<Restaurant[]> {
  const { data, error } = await supabase.from('example_restaurants').select();

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
