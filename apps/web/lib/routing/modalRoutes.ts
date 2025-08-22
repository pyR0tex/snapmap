'use client';

import { useRouter } from 'next/navigation';

export const useModalRoutes = () => {
  const router = useRouter();

  return {
    // Navigation methods
    openSpot: (spotId: string) => router.push(`/?spot=${spotId}`),
    openCreateSpot: () => router.push('/?create=true'),
    openUpload: (spotId?: string) => {
      const params = new URLSearchParams({ upload: 'true' });
      if (spotId) params.set('spotId', spotId);
      router.push(`/?${params.toString()}`);
    },
    openLogin: () => router.push('/?login=true'),
    openSignup: () => router.push('/?signup=true'),
    openPhoto: (photoId: string) => router.push(`/?photo=${photoId}`),
    closeModal: () => router.push('/'),

    // Combined actions for complex flows
    uploadThenShowSpot: (spotId: string) => router.push(`/?spot=${spotId}`),

    // Utility to build URLs
    buildUrl: (params: Record<string, string>) => {
      const searchParams = new URLSearchParams(params);
      return `/?${searchParams.toString()}`;
    },
  };
};
