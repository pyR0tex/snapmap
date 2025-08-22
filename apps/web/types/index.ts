// Core application types

export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Spot {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  user_id: string;
  created_at: string;
  updated_at: string;
  photo_count?: number; // Computed field
}

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  spot_id: string;
  user_id: string;
  storage_path: string;
  created_at: string;
  updated_at: string;
}

// Extended types for UI components
export interface SpotWithPhotos extends Spot {
  photos: Photo[];
}

export interface PhotoWithSpot extends Photo {
  spot: Pick<Spot, 'name' | 'latitude' | 'longitude'>;
}

// Map-related types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapViewport {
  latitude: number;
  longitude: number;
  zoom: number;
}

// Form types
export interface CreateSpotForm {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface UploadPhotoForm {
  file: File;
  caption?: string;
  spotId?: string;
}

// Modal routing types
export interface ModalState {
  spot: string | null;
  upload: string | null;
  create: string | null;
  login: string | null;
  signup: string | null;
  photo: string | null;
  spotId: string | null;
}
