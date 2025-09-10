import type { User } from '@supabase/supabase-js';
import type { Tables } from './database.types';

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
