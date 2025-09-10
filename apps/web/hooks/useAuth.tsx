// ***this part is not reviewed yet -- to modify later with sign in sign out piece
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, signIn, signOut, signUp } from '../lib/api/auth';
import type { UserWithProfile, SignInData, SignUpData } from '../types';

type AuthContextType = {
  user: UserWithProfile | null;
  loading: boolean;
  signIn: (data: SignInData) => Promise<{ error: string | null }>;
  signUp: (data: SignUpData) => Promise<{ error: string | null }>;
  signOut: () => Promise<{ error: string | null }>;
  refetchUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<UserWithProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error getting initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();
  }, []);

  const handleSignIn = async (data: SignInData) => {
    const result = await signIn(data);
    if (result.user && !result.error) {
      setUser(result.user);
    }
    return { error: result.error };
  };

  const handleSignUp = async (data: SignUpData) => {
    const result = await signUp(data);
    if (result.user && !result.error) {
      setUser(result.user);
    }
    return { error: result.error };
  };

  const handleSignOut = async () => {
    const result = await signOut();
    setUser(null);
    return { error: result.error };
  };

  const refetchUser = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error refetching user:', error);
    }
  };

  const contextValue: AuthContextType = {
    user,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    refetchUser,
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
