'use client';

import { Header } from './layout/Header';
import { MapView } from './MapView';
import { PointsOfInterestSidebar } from './layout/Sidebar';

export function HomePage() {
  return (
    <div className="h-screen flex flex-col">
      {/* Header overlay */}
      <Header />

      {/* Main content area */}
      <div className="flex-1 flex">
        {/* Map takes up remaining space */}
        <div className="flex-1">
          <MapView />
        </div>

        {/* Right sidebar */}
        <PointsOfInterestSidebar />
      </div>
    </div>
  );
}
