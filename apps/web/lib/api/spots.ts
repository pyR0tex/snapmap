import { supabase } from '@/lib/supabase';

interface CreateSpotData {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export const spotsApi = {
  // Public - anyone can view spots
  getAllSpots: async () => {
    return await supabase.from('spots').select('*').order('created_at', { ascending: false });
  },

  getSpotById: async (id: string) => {
    return await supabase.from('spots').select('*').eq('id', id).single();
  },

  // Get spots within a bounding box (for map viewport)
  getSpotsByBounds: async (bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  }) => {
    return await supabase
      .from('spots')
      .select('*')
      .gte('latitude', bounds.south)
      .lte('latitude', bounds.north)
      .gte('longitude', bounds.west)
      .lte('longitude', bounds.east);
  },

  // Protected - need authentication
  createSpot: async (spot: CreateSpotData) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    return await supabase
      .from('spots')
      .insert({
        ...spot,
        user_id: user.id,
      })
      .select()
      .single();
  },

  updateSpot: async (id: string, updates: Partial<CreateSpotData>) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    return await supabase
      .from('spots')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id) // Only allow users to update their own spots
      .select()
      .single();
  },

  deleteSpot: async (id: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    return await supabase.from('spots').delete().eq('id', id).eq('user_id', user.id); // Only allow users to delete their own spots
  },
};
