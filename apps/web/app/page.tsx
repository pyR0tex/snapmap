import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MapView } from '@/components/map/MapView';
import { ModalManager } from '@/components/layout/ModalManager';

interface HomePageProps {
  searchParams: Promise<{
    spot?: string;
    upload?: string;
    create?: string;
    login?: string;
    signup?: string;
    photo?: string;
    spotId?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <MapView
          centerOnSpot={resolvedSearchParams.spot}
          highlightSpot={resolvedSearchParams.spot}
        />
      </div>

      {/* Central modal routing */}
      <Suspense fallback={null}>
        <ModalManager searchParams={resolvedSearchParams} />
      </Suspense>
    </div>
  );
}
