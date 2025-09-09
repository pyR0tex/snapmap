import type { ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';
import { AuthProvider } from '../../hooks/useAuth';
import { RestaurantsProvider } from '@/hooks/useRestaurants';
import { POIsProvider } from '@/hooks/usePOIs';
import { PostsProvider } from '@/hooks/usePosts';

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <RestaurantsProvider>
          <POIsProvider>
            <PostsProvider>{children}</PostsProvider>
          </POIsProvider>
        </RestaurantsProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
};
