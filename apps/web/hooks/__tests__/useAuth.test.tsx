import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import React, { ReactNode } from 'react';
import { AuthProvider, useAuth } from '../useAuth';
import { createMockUser } from '../../test/factories';
import type { SignInData, SignUpData } from '../../types';

// Mock the auth API
vi.mock('../../lib/api/auth', () => ({
  getCurrentUser: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}));

describe('useAuth Hook', () => {
  const mockUser = createMockUser();

  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('AuthProvider', () => {
    it('should provide initial loading state', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockImplementation(() => new Promise(() => {})); // Never resolves

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.loading).toBe(true);
      expect(result.current.user).toBeNull();
    });

    it('should load current user on mount', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(getCurrentUser).toHaveBeenCalledTimes(1);
    });

    it('should handle getCurrentUser errors gracefully', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockRejectedValue(new Error('API Error'));

      // Spy on console.error to verify error logging
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Error getting initial session:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });

    it('should set loading to false even when getCurrentUser fails', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockRejectedValue(new Error('API Error'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      consoleSpy.mockRestore();
    });
  });

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      expect(() => {
        renderHook(() => useAuth());
      }).toThrow('useAuth must be used within an AuthProvider');
    });

    it('should provide auth methods', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(typeof result.current.signIn).toBe('function');
      expect(typeof result.current.signUp).toBe('function');
      expect(typeof result.current.signOut).toBe('function');
      expect(typeof result.current.refetchUser).toBe('function');
    });
  });

  describe('signIn', () => {
    it('should sign in user successfully', async () => {
      const { getCurrentUser, signIn } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(null);
      vi.mocked(signIn).mockResolvedValue({ user: mockUser, error: null });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const signInData: SignInData = {
        email: 'test@example.com',
        password: 'password123',
      };

      let signInResult: { error: string | null } | undefined;
      await act(async () => {
        signInResult = await result.current.signIn(signInData);
      });

      expect(signInResult?.error).toBeNull();
      expect(result.current.user).toEqual(mockUser);
      expect(signIn).toHaveBeenCalledWith(signInData);
    });

    it('should handle sign in errors', async () => {
      const { getCurrentUser, signIn } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(null);
      vi.mocked(signIn).mockResolvedValue({ user: null, error: 'Invalid credentials' });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const signInData: SignInData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      let signInResult: { error: string | null } | undefined;
      await act(async () => {
        signInResult = await result.current.signIn(signInData);
      });

      expect(signInResult?.error).toBe('Invalid credentials');
      expect(result.current.user).toBeNull();
    });

    it('should not update user state on sign in error', async () => {
      const { getCurrentUser, signIn } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(mockUser);
      vi.mocked(signIn).mockResolvedValue({ user: null, error: 'Invalid credentials' });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser);
      });

      const signInData: SignInData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      await act(async () => {
        await result.current.signIn(signInData);
      });

      expect(result.current.user).toEqual(mockUser); // Should remain unchanged
    });
  });

  describe('signUp', () => {
    it('should sign up user successfully', async () => {
      const { getCurrentUser, signUp } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(null);
      vi.mocked(signUp).mockResolvedValue({ user: mockUser, error: null });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const signUpData: SignUpData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        description: 'Test description',
      };

      let signUpResult: { error: string | null } | undefined;
      await act(async () => {
        signUpResult = await result.current.signUp(signUpData);
      });

      expect(signUpResult?.error).toBeNull();
      expect(result.current.user).toEqual(mockUser);
      expect(signUp).toHaveBeenCalledWith(signUpData);
    });

    it('should handle sign up errors', async () => {
      const { getCurrentUser, signUp } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(null);
      vi.mocked(signUp).mockResolvedValue({ user: null, error: 'Email already exists' });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const signUpData: SignUpData = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User',
        description: 'Test description',
      };

      let signUpResult: { error: string | null } | undefined;
      await act(async () => {
        signUpResult = await result.current.signUp(signUpData);
      });

      expect(signUpResult?.error).toBe('Email already exists');
      expect(result.current.user).toBeNull();
    });
  });

  describe('signOut', () => {
    it('should sign out user successfully', async () => {
      const { getCurrentUser, signOut } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(mockUser);
      vi.mocked(signOut).mockResolvedValue({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser);
      });

      let signOutResult: { error: string | null } | undefined;
      await act(async () => {
        signOutResult = await result.current.signOut();
      });

      expect(signOutResult?.error).toBeNull();
      expect(result.current.user).toBeNull();
      expect(signOut).toHaveBeenCalled();
    });

    it('should clear user state even if signOut API fails', async () => {
      const { getCurrentUser, signOut } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser).mockResolvedValue(mockUser);
      vi.mocked(signOut).mockResolvedValue({ error: 'Sign out failed' });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser);
      });

      let signOutResult: { error: string | null } | undefined;
      await act(async () => {
        signOutResult = await result.current.signOut();
      });

      expect(signOutResult?.error).toBe('Sign out failed');
      expect(result.current.user).toBeNull(); // User should still be cleared
    });
  });

  describe('refetchUser', () => {
    it('should refetch current user successfully', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser)
        .mockResolvedValueOnce(null) // Initial load
        .mockResolvedValueOnce(mockUser); // Refetch

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeNull();
      });

      await act(async () => {
        await result.current.refetchUser();
      });

      expect(result.current.user).toEqual(mockUser);
      expect(getCurrentUser).toHaveBeenCalledTimes(2);
    });

    it('should handle refetch errors gracefully', async () => {
      const { getCurrentUser } = await import('../../lib/api/auth');
      vi.mocked(getCurrentUser)
        .mockResolvedValueOnce(mockUser) // Initial load
        .mockRejectedValueOnce(new Error('Refetch failed')); // Refetch fails

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toEqual(mockUser);
      });

      await act(async () => {
        await result.current.refetchUser();
      });

      expect(result.current.user).toEqual(mockUser); // Should remain unchanged
      expect(consoleSpy).toHaveBeenCalledWith('Error refetching user:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });
});