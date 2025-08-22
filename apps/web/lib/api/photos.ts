import { supabase } from '@/lib/supabase';

interface UploadPhotoData {
  file: File;
  caption?: string;
  spotId?: string;
}

export const photosApi = {
  // Public - anyone can view photos
  getPhotosBySpot: async (spotId: string) => {
    return await supabase
      .from('photos')
      .select('*')
      .eq('spot_id', spotId)
      .order('created_at', { ascending: false });
  },

  getPhotoById: async (id: string) => {
    return await supabase.from('photos').select('*').eq('id', id).single();
  },

  // Get recent photos across all spots
  getRecentPhotos: async (limit: number = 20) => {
    return await supabase
      .from('photos')
      .select(
        `
        *,
        spots (
          name,
          latitude,
          longitude
        )
      `,
      )
      .order('created_at', { ascending: false })
      .limit(limit);
  },

  // Protected - need authentication
  uploadPhoto: async (photoData: UploadPhotoData) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    try {
      // 1. Upload file to Supabase Storage
      const fileExt = photoData.file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('photos')
        .upload(fileName, photoData.file);

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('photos').getPublicUrl(fileName);

      // 3. Save photo record to database
      const { data: photoRecord, error: dbError } = await supabase
        .from('photos')
        .insert({
          url: publicUrl,
          caption: photoData.caption,
          spot_id: photoData.spotId,
          user_id: user.id,
          storage_path: fileName,
        })
        .select()
        .single();

      if (dbError) {
        // Cleanup uploaded file if database insert fails
        await supabase.storage.from('photos').remove([fileName]);
        throw dbError;
      }

      return { data: photoRecord, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  deletePhoto: async (id: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    // Get photo record to get storage path
    const { data: photo, error: fetchError } = await supabase
      .from('photos')
      .select('storage_path')
      .eq('id', id)
      .eq('user_id', user.id) // Only allow users to delete their own photos
      .single();

    if (fetchError) return { data: null, error: fetchError };

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('photos')
      .remove([photo.storage_path]);

    if (storageError) return { data: null, error: storageError };

    // Delete from database
    return await supabase.from('photos').delete().eq('id', id).eq('user_id', user.id);
  },
};
