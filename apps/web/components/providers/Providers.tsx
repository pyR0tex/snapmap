import type { ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';
import { AuthProvider } from '../../hooks/useAuth';
import { RestaurantsProvider } from '@/hooks/useRestaurants';
import { POIsProvider } from '@/hooks/usePOIs';
import { PostsProvider } from '@/hooks/usePosts';
import { CategoriesProvider } from '@/hooks/useCategories';

interface ProvidersProps {
  children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <RestaurantsProvider>
          <POIsProvider>
            <CategoriesProvider>
              <PostsProvider>{children}</PostsProvider>
            </CategoriesProvider>
          </POIsProvider>
        </RestaurantsProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
};
