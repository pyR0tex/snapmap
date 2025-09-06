'use client';

import { usePOIs, type POIInsertWithCoords, type POIUpdateWithCoords } from '../hooks/usePOIs';

export const TestPOIs = () => {
  const { pois, loading, error, createPOI, updatePOI, deletePOI, getPOIsByDistance, refetch } =
    usePOIs();

  const testCreate = async () => {
    const poiData: POIInsertWithCoords = {
      title: 'Second Test Restaurant',
      description: 'This is the second best restaurant in town.',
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

  if (loading) return <div className="p-4">Loading POIs...</div>;

  return;
};
