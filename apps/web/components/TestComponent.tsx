// this is a test component to test supabase connection and should be deleted later
'use client';

import { useSpots } from '../hooks/useSpots';

export const TestComponent = () => {
  const { spots, loading, error, refetch } = useSpots();

  if (loading) return <div className="p-4">Loading spots...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold">Test Spots ({spots.length})</h3>
        <button onClick={refetch} className="text-sm text-primary hover:underline">
          Refresh
        </button>
      </div>
      <div className="space-y-2">
        {spots.map((spot) => (
          <div key={spot.id} className="p-2 border border-divider rounded">
            <div className="font-medium">{spot.name}</div>
            <div className="text-sm text-foreground-500">ID: {spot.id}</div>
            {spot.name && <div className="text-sm text-foreground-400">{spot.name}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};
