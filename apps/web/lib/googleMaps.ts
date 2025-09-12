
import { Loader } from '@googlemaps/js-api-loader';

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!;
const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;

// Cache the promise so we only initialize once
let googlePromise: Promise<typeof google> | null = null;

export function loadGoogleMaps(): Promise<typeof google> {
  if (!googlePromise) {
    const loader = new Loader({
      apiKey,
      version: 'weekly', // or 'quarterly'
      // We intentionally do NOT pass `libraries` here; we import exactly what we need below.
    });

    googlePromise = (async () => {
      // First import initializes the global `google` object.
      await loader.importLibrary('maps');

      // Load the specific modules we rely on elsewhere.
      await Promise.all([
        loader.importLibrary('places'),
        loader.importLibrary('marker'),
        loader.importLibrary('geometry'),
      ]);

      return (window as any).google as typeof google;
    })();
  }
  return googlePromise;
}

/** Convenience: pass this when creating new Map to use your map style */
export function mapOptionsCenterZoom(center: google.maps.LatLngLiteral, zoom: number): google.maps.MapOptions {
  return {
    center,
    zoom,
    mapId: mapId || undefined,
  };
}
