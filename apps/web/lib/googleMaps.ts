import { Loader } from '@googlemaps/js-api-loader';

let promise: Promise<typeof google> | null = null;

export function loadGoogleMaps() {
  if (!promise) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) throw new Error('Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY');

    const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;
    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places'],
      ...(mapId ? { mapIds: [mapId] } : {}),
    });

    promise = loader.load();
  }
  return promise;
}
