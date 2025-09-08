import type { ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';
import { AuthProvider } from '../../hooks/useAuth';
import { RestaurantsProvider } from '@/hooks/useRestaurants';
import { PostsProvider } from '@/hooks/usePosts';

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <RestaurantsProvider>
          <PostsProvider>{children}</PostsProvider>
        </RestaurantsProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
};
