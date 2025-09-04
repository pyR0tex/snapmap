import { supabase } from '../supabase';
import type { PhotoUploadResponse } from '../../types';

export async function uploadProfilePhoto(file: File, userId: string): Promise<PhotoUploadResponse> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `profiles/${fileName}`;

    const { data, error } = await supabase.storage.from('photos').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      return { url: null, error: error.message };
    }

    const { data: publicUrlData } = supabase.storage.from('photos').getPublicUrl(data.path);

    return { url: publicUrlData.publicUrl, error: null };
  } catch (error) {
    return { url: null, error: 'An unexpected error occurred during photo upload' };
  }
}
