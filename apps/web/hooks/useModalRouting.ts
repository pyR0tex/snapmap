'use client';

import { useSearchParams } from 'next/navigation';
import { useModalRoutes } from '@/lib/routing/modalRoutes';

export function useModalRouting() {
  const searchParams = useSearchParams();
  const routes = useModalRoutes();

  const currentModal = {
    spot: searchParams.get('spot'),
    upload: searchParams.get('upload'),
    create: searchParams.get('create'),
    login: searchParams.get('login'),
    signup: searchParams.get('signup'),
    photo: searchParams.get('photo'),
    spotId: searchParams.get('spotId'), // for upload modal context
  };

  const hasAnyModal = Object.values(currentModal).some((value) => value !== null);

  return {
    currentModal,
    hasAnyModal,
    ...routes,
  };
}
