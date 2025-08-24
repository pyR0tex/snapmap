// this is a test component to test supabase connection and should be deleted later
'use client';

import { useRestaurants } from '@/hooks/useRestaurants';

export const TestComponent = () => {
  const { restaurants, loading, error, refetch } = useRestaurants();

  if (loading) return <div className="p-4">Loading restaurants...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold">Test Restaurants ({restaurants.length})</h3>
        <button onClick={refetch} className="text-sm text-primary hover:underline">
          Refresh
        </button>
      </div>
      <div className="space-y-2">
        {restaurants.map((restaurant) => (
          <div key={restaurant.id} className="p-2 border border-divider rounded">
            <div className="font-medium">{restaurant.name}</div>
            <div className="text-sm text-foreground-500">ID: {restaurant.id}</div>
            {restaurant.name && (
              <div className="text-sm text-foreground-400">{restaurant.name}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
