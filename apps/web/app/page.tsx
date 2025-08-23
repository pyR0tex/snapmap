import { Header } from '../components/Header';
import { MapView } from '../components/MapView';
import { PointsOfInterestSidebar } from '../components/PointsOfInterestSidebar';

export default function HomePage() {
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
