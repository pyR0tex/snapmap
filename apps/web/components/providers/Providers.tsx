import type { ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';
import { AuthProvider } from '../../hooks/useAuth';
import { RestaurantsProvider } from '@/hooks/useRestaurants';
import { PostsProvider } from '@/hooks/usePosts';
import { POIsProvider } from '@/hooks/usePOIs';
import { CategoriesProvider } from '@/hooks/useCategories';

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <RestaurantsProvider>
          <PostsProvider>
            <POIsProvider>
              <CategoriesProvider>{children}</CategoriesProvider>
            </POIsProvider>
          </PostsProvider>
        </RestaurantsProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
};
