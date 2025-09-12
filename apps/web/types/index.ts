import type { User } from '@supabase/supabase-js';
import type { Tables, TablesInsert, TablesUpdate } from './database.types';

export type Restaurant = {
  id: number;
  name: string;
  location: unknown;
};

// Auth types
export type UserWithProfile = User & {
  profile: Tables<'users'>;
};

export type AuthResponse = {
  user: UserWithProfile | null;
  error: string | null;
};

export type SignUpData = {
  email: string;
  password: string;
  name: string;
  description: string;
  profilePhoto?: File | null;
};

export type SignInData = {
  email: string;
  password: string;
};

export type UpdateUserData = {
  profile_picture?: string;
  name?: string;
  profile_description?: string;
};

// Photo upload types
export type PhotoUploadResponse = {
  url: string | null;
  error: string | null;
};

export type PostFormData = {
  photos: File[];
  selectedPOI: string;
  description: string;
};

export type POIFormData = {
  title: string;
  description: string;
  latitude: string;
  longitude: string;
  category_id: string;
};

// Post types
export type Post = Tables<'posts'>;
export type PostInsert = TablesInsert<'posts'>;
export type PostUpdate = TablesUpdate<'posts'>;
export type Photo = Tables<'photos'>;
export type PhotoInsert = TablesInsert<'photos'>;

export type PostWithPhotos = Post & {
  photos: Photo[];
  point_of_interests?: {
    id: number;
    title: string;
  };
  users?: {
    id: string;
    name: string | null;
    profile_picture: string | null;
  };
};

export type CreatePostData = {
  description?: string;
  poi_id: number;
  photos: File[];
};
