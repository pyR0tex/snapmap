'use client';

import React from 'react';
import { POI } from '../../hooks/usePOIs';
import { MapPin } from 'lucide-react';

interface POIResultsProps {
  pois: POI[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  onClearResults: () => void;
}

export const POIResults = ({
  pois,
  loading,
  error,
  searchTerm,
  onClearResults,
}: POIResultsProps) => {
  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-red-600 text-sm">
          <p>Error searching POIs: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Results Header */}
      <div className="flex-none p-4 border-b border-divider">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">
            Search Results {searchTerm && `for "${searchTerm}"`}
          </h3>
          <button onClick={onClearResults} className="text-sm text-blue-600 hover:text-blue-800">
            Clear Results
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {pois.length} {pois.length === 1 ? 'result' : 'results'} found
        </p>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto">
        {pois.length === 0 ? (
          <div className="p-8 text-center">
            <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">
              No points of interest found{searchTerm && ` matching "${searchTerm}"`}
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {pois.map((poi) => (
              <div
                key={poi.id}
                className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="space-y-2">
                  <div>
                    <h4 className="font-medium text-gray-900">{poi.title}</h4>
                    {poi.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{poi.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-2">
                      {(poi as any).lat && (poi as any).lng && (
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          {(poi as any).lat.toFixed(4)}, {(poi as any).lng.toFixed(4)}
                        </span>
                      )}
                    </div>
                    {/* TODO: REMOVE POI ID BEFORE PROD, FOR TESTING PURPOSES ONLY. */}
                    <span>ID: {poi.id}</span>
                  </div>

                  <div className="text-xs text-gray-400">
                    {new Date(poi.created_at).toLocaleDateString()}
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
