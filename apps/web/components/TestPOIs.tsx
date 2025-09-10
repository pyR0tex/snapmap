'use client';

import { usePOIs, type POIInsertWithCoords, type POIUpdateWithCoords } from '../hooks/usePOIs';

export const TestPOIs = () => {
  const {
    pois,
    loading,
    error,
    createPOI,
    updatePOI,
    deletePOI,
    getPOIsByDistance,
    searchPOIsByTitle,
    refetch,
  } = usePOIs();

  const testCreate = async () => {
    const poiData: POIInsertWithCoords = {
      title: 'Another Test Restaurant',
      description: 'This is the worst restaurant in town.',
      coordinates: { lat: 40.9128, lng: -74.025 },
      category_id: 1,
    };

    const result = await createPOI(poiData);

    if (result.error) {
      alert(`Error creating POI: ${result.error}`);
    } else {
      alert('POI created successfully!');
    }
  };

  const testDistance = async () => {
    const result = await getPOIsByDistance({
      coordinates: { lat: 40.7128, lng: -74.006 },
      radiusMeters: 50000, // 5km radius
    });

    if (result.error) {
      alert(`Error fetching nearby POIs: ${result.error}`);
    } else {
      alert(`Found ${result.data.length} POIs within 5km`);
    }
  };

  const testDistanceWithCategory = async () => {
    const result = await getPOIsByDistance({
      coordinates: { lat: 40.7128, lng: -74.006 },
      radiusMeters: 2000, // 2km radius
      category_id: 1,
    });

    if (result.error) {
      alert(`Error fetching nearby POIs: ${result.error}`);
    } else {
      alert(`Found ${result.data.length} category 1 POIs within 2km`);
    }
  };

  const testUpdate = async (poiId: number) => {
    const updates: POIUpdateWithCoords = {
      title: 'Updated POI Title',
      description: 'This POI has been updated!',
      coordinates: { lat: 40.75, lng: -74.0 },
    };

    const result = await updatePOI(poiId, updates);

    if (result.error) {
      alert(`Error updating POI: ${result.error}`);
    } else {
      alert('POI updated successfully!');
    }
  };

  const testDelete = async (poiId: number) => {
    if (confirm('Are you sure you want to delete this POI?')) {
      const result = await deletePOI(poiId);

      if (result.error) {
        alert(`Error deleting POI: ${result.error}`);
      } else {
        alert('POI deleted successfully!');
      }
    }
  };

  const testSearch = async () => {
    const searchTerm = prompt('Enter search term for POI title:');
    if (!searchTerm) return;

    const result = await searchPOIsByTitle(searchTerm);

    if (result.error) {
      alert(`Error searching POIs: ${result.error}`);
    } else {
      alert(`Found ${result.data.length} POIs matching "${searchTerm}"`);
    }
  };

  if (loading) return <div className="p-4">Loading POIs...</div>;

  return (
    <div className="p-3">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-base font-semibold">POI Testing</h3>
        <button
          onClick={refetch}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Refresh
        </button>
      </div>

      {/* Test Buttons - Compact Grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={testCreate}
          className="px-2 py-2 text-xs bg-green-500 text-white rounded hover:bg-green-600"
        >
          Create POI
        </button>
        <button
          onClick={testSearch}
          className="px-2 py-2 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Search by Title
        </button>
        <button
          onClick={testDistance}
          className="px-2 py-2 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Find (50km) lat: 40.7128, lng: -74.006
        </button>
        <button
          onClick={testDistanceWithCategory}
          className="px-2 py-2 text-xs bg-orange-500 text-white rounded hover:bg-orange-600"
        >
          Find Category (2km) lat: 40.7128, lng: -74.006
        </button>
      </div>

      {/* Error Display - Compact */}
      {error && (
        <div className="mb-3 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-xs">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* POIs List - Sidebar Optimized */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium">POIs ({pois.length})</h4>
        </div>

        {pois.length === 0 ? (
          <p className="text-gray-500 text-xs text-center py-4">No POIs found. Try creating one!</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {pois.map((poi) => (
              <div key={poi.id} className="p-3 border border-gray-200 rounded bg-white">
                <div className="space-y-2">
                  {/* POI Info */}
                  <div>
                    <h5 className="font-medium text-sm text-gray-900 truncate">{poi.title}</h5>
                    {poi.description && (
                      <p className="text-gray-600 text-xs mt-1 line-clamp-2">{poi.description}</p>
                    )}
                  </div>

                  {/* Metadata - Compact */}
                  <div className="text-xs text-gray-500 space-y-1">
                    <div className="flex justify-between">
                      <span>ID: {poi.id}</span>
                      <span>Cat: {poi.category_id}</span>
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {new Date(poi.created_at).toLocaleDateString()}
                    </div>
                    {/* Display coordinates if available */}
                    {(poi as any).lat && (poi as any).lng && (
                      <div className="text-xs text-blue-600">
                        📍 {(poi as any).lat.toFixed(4)}, {(poi as any).lng.toFixed(4)}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-1 pt-1">
                    <button
                      onClick={() => testUpdate(poi.id)}
                      className="flex-1 px-2 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => testDelete(poi.id)}
                      className="flex-1 px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
