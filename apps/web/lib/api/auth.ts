// ***this part is not reviewed yet -- to modify later with sign in sign out piece
import { supabase } from '../supabase';
import { uploadProfilePhoto } from './photos';
import type {
  UserWithProfile,
  AuthResponse,
  SignUpData,
  SignInData,
  UpdateUserData,
} from '../../types';

// Sign up with email and password
export async function signUp(data: SignUpData): Promise<AuthResponse> {
  try {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          description: data.description,
        },
      },
    });

    if (error) {
      return { user: null, error: error.message };
    }

    // create user record in our users table
    if (authData.user) {
      let profilePictureUrl: string | null = null;

      // Upload profile photo if provided
      if (data.profilePhoto) {
        const uploadResult = await uploadProfilePhoto(data.profilePhoto, authData.user.id);
        if (uploadResult.error) {
          return { user: null, error: `Profile photo upload failed: ${uploadResult.error}` };
        }
        profilePictureUrl = uploadResult.url;
      }

      // Create user record
      const { error: userError } = await supabase.from('users').insert({
        id: authData.user.id, // ✅ Use auth user ID
        name: data.name,
        profile_description: data.description,
        email: data.email,
        profile_picture: profilePictureUrl,
      });

      if (userError) {
        return { user: null, error: userError.message };
      }
    }

    // Get the complete user with profile data
    const userWithProfile = await getCurrentUser();
    return { user: userWithProfile, error: null };
  } catch (error) {
    return { user: null, error: 'An unexpected error occurred' };
  }
}

// Sign in with email and password
export async function signIn(data: SignInData): Promise<AuthResponse> {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    // Check if user exists in users table and get full user data
    if (authData.user) {
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profile) {
        // Sign out the user since they don't have a profile
        await supabase.auth.signOut();
        return { user: null, error: 'User profile not found. Please contact support.' };
      }

      // Combine Supabase user with user data
      const userWithProfile: UserWithProfile = { ...authData.user, profile };
      return { user: userWithProfile, error: null };
    }

    return { user: null, error: 'Authentication failed' };
  } catch (error) {
    return { user: null, error: 'An unexpected error occurred' };
  }
}

// Sign out
export async function signOut(): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.signOut();
    return { error: error?.message || null };
  } catch (error) {
    return { error: 'An unexpected error occurred' };
  }
}

// Get current user with user profile data
export async function getCurrentUser(): Promise<UserWithProfile | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    // Get user profile data from users table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Error getting user profile:', profileError);
      return null;
    }

    // Combine Supabase user with profile data
    return { ...user, profile };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

// Update user profile
export async function updateUserProfile(
  userId: string,
  updates: UpdateUserData,
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.from('users').update(updates).eq('id', userId);

    return { error: error?.message || null };
  } catch (error) {
    return { error: 'An unexpected error occurred' };
  }
}

// Check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return Boolean(user);
}
