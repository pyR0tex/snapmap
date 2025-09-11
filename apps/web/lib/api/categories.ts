import { supabase } from '../supabase';
import type { Tables } from '../../types/database.types';

export type Category = Tables<'categories'>;

export async function getAllCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
