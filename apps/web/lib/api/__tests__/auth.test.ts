import { describe, it, expect, vi, beforeEach } from 'vitest';
import { signUp, signIn, signOut, getCurrentUser, updateUserProfile, isAuthenticated } from '../auth';
import { createMockUser, createSupabaseSuccessResponse, createSupabaseErrorResponse } from '../../../test/factories';
import type { SignUpData, SignInData, UpdateUserData } from '../../../types';

// Mock the supabase client
vi.mock('../../supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
    },
    from: vi.fn(() => ({
      insert: vi.fn(),
      update: vi.fn(),
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
      eq: vi.fn(() => ({
        single: vi.fn(),
      })),
    })),
  },
}));

// Mock the photo upload function
vi.mock('../photos', () => ({
  uploadProfilePhoto: vi.fn(() => Promise.resolve({ url: 'https://example.com/photo.jpg', error: null })),
}));

describe('Authentication API', () => {
  const mockUser = createMockUser();
  const mockSession = {
    access_token: 'mock-token',
    refresh_token: 'mock-refresh-token',
    expires_in: 3600,
    expires_at: Date.now() / 1000 + 3600,
    token_type: 'bearer',
    user: mockUser,
  };
  const mockAuthData = { user: mockUser, session: mockSession };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('signUp', () => {
    it('should create user successfully with valid data', async () => {
      const signUpData: SignUpData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        description: 'Test description',
      };

      const { supabase } = await import('../../supabase');
      
      // Mock auth signup
      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: mockAuthData,
        error: null,
      });

      // Mock user insert
      const mockInsert = vi.fn().mockResolvedValue({ error: null });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      // Mock getCurrentUser for the final step
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockUser.profile,
            error: null,
          }),
        }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
      } as any);

      const result = await signUp(signUpData);

      expect(result.error).toBeNull();
      expect(result.user).toBeDefined();
      expect(result.user?.email).toBe(signUpData.email);

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          data: {
            name: signUpData.name,
            description: signUpData.description,
          },
        },
      });

      expect(mockInsert).toHaveBeenCalledWith({
        id: mockUser.id,
        name: signUpData.name,
        profile_description: signUpData.description,
        email: signUpData.email,
        profile_picture: null,
      });
    });

    it('should handle auth signup error', async () => {
      const signUpData: SignUpData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        description: 'Test description',
      };

      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already registered' } as any,
      });

      const result = await signUp(signUpData);

      expect(result.error).toBe('Email already registered');
      expect(result.user).toBeNull();
    });

    it('should handle profile photo upload during signup', async () => {
      const signUpData: SignUpData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        description: 'Test description',
        profilePhoto: new File(['test'], 'test.jpg', { type: 'image/jpeg' }),
      };

      const { supabase } = await import('../../supabase');
      const { uploadProfilePhoto } = await import('../photos');
      
      vi.mocked(supabase.auth.signUp).mockResolvedValue({
        data: mockAuthData,
        error: null,
      });

      vi.mocked(uploadProfilePhoto).mockResolvedValue({
        url: 'https://example.com/profile.jpg',
        error: null,
      });

      const mockInsert = vi.fn().mockResolvedValue({ error: null });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      // Mock getCurrentUser
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockUser.profile,
            error: null,
          }),
        }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
      } as any);

      const result = await signUp(signUpData);

      expect(uploadProfilePhoto).toHaveBeenCalledWith(signUpData.profilePhoto, mockUser.id);
      expect(mockInsert).toHaveBeenCalledWith({
        id: mockUser.id,
        name: signUpData.name,
        profile_description: signUpData.description,
        email: signUpData.email,
        profile_picture: 'https://example.com/profile.jpg',
      });
    });
  });

  describe('signIn', () => {
    it('should sign in user successfully with valid credentials', async () => {
      const signInData: SignInData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: mockAuthData,
        error: null,
      });

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockUser.profile,
            error: null,
          }),
        }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await signIn(signInData);

      expect(result.error).toBeNull();
      expect(result.user).toEqual(expect.objectContaining({
        email: signInData.email,
        profile: mockUser.profile,
      }));

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: signInData.email,
        password: signInData.password,
      });
    });

    it('should handle invalid credentials', async () => {
      const signInData: SignInData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid credentials' } as any,
      });

      const result = await signIn(signInData);

      expect(result.error).toBe('Invalid credentials');
      expect(result.user).toBeNull();
    });
  });

  describe('signOut', () => {
    it('should sign out successfully', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.signOut).mockResolvedValue({
        error: null,
      });

      const result = await signOut();

      expect(result.error).toBeNull();
      expect(supabase.auth.signOut).toHaveBeenCalled();
    });

    it('should handle sign out error', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.signOut).mockResolvedValue({
        error: { message: 'Sign out failed' } as any,
      });

      const result = await signOut();

      expect(result.error).toBe('Sign out failed');
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user with profile', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockUser.profile,
            error: null,
          }),
        }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await getCurrentUser();

      expect(result).toEqual(expect.objectContaining({
        id: mockUser.id,
        email: mockUser.email,
        profile: mockUser.profile,
      }));
    });

    it('should return null when no user is authenticated', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: { message: 'JWT expired', name: 'AuthError' },
      } as any);

      const result = await getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('updateUserProfile', () => {
    it('should update user profile successfully', async () => {
      const userId = 'test-user-id';
      const updates: UpdateUserData = {
        name: 'Updated Name',
        profile_description: 'Updated description',
      };

      const { supabase } = await import('../../supabase');
      
      const mockUpdate = vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await updateUserProfile(userId, updates);

      expect(result.error).toBeNull();
      expect(mockUpdate).toHaveBeenCalledWith(updates);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when user is authenticated', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockSelect = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockUser.profile,
            error: null,
          }),
        }),
      });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await isAuthenticated();

      expect(result).toBe(true);
    });

    it('should return false when user is not authenticated', async () => {
      const { supabase } = await import('../../supabase');
      
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: { message: 'JWT expired', name: 'AuthError' },
      } as any);

      const result = await isAuthenticated();

      expect(result).toBe(false);
    });
  });
});