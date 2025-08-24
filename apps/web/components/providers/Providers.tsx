'use client';

import type { ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';
import { AuthProvider } from '../../hooks/useAuth';
import { SpotsProvider } from '../../hooks/useSpots';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <SpotsProvider>{children}</SpotsProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
}
