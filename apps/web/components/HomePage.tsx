import { MapView } from './map/MapView';
import { Sidebar } from './layout/Sidebar';

export const HomePage = () => {
  return (
    <div className="h-screen flex flex-col">
      {/* Main content area */}
      <div className="flex-1 flex">
        {/* Map takes up remaining space */}
        <div className="flex-1">
          <MapView />
        </div>

        {/* Right sidebar */}
        <Sidebar />
      </div>
    </div>
  );
};
