import { MapView } from './map/MapView';
import { Sidebar } from './layout/Sidebar';
import { TestPOIs } from './TestPOIs';

export const HomePage = () => {
  return (
    <div className="h-screen flex flex-col">
      {/* Test POIs Component - temporary for testing */}
      <div className="bg-gray-50 border-b">
        <TestPOIs />
      </div>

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
