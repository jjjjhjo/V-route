import type { GeoBounds } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';
import type { PlaceItem } from '../types/kroute.ts';

export const SINGAPORE_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 103.58,
  maxLon: 104.05,
  minLat: 1.19,
  maxLat: 1.48,
};

export const SINGAPORE_OVERVIEW_VIEWBOX = { width: 380, height: 400 };

// Simplified outline of Singapore's main island; regional markers use the catalog's coordinates.
export const SINGAPORE_ISLAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'singapore-main-island',
    points: [
      [1.457, 103.79], [1.449, 103.84], [1.432, 103.87], [1.421, 103.93],
      [1.405, 103.96], [1.383, 103.99], [1.354, 103.99], [1.333, 103.97],
      [1.315, 103.96], [1.292, 103.95], [1.274, 103.93], [1.258, 103.90],
      [1.245, 103.86], [1.239, 103.82], [1.253, 103.79], [1.270, 103.77],
      [1.287, 103.75], [1.309, 103.72], [1.336, 103.70], [1.362, 103.71],
      [1.389, 103.73], [1.415, 103.75], [1.439, 103.76],
    ],
  },
];

export function buildSingaporeRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.008, (maxLat - minLat) * 0.16);
  const lonPad = Math.max(0.008, (maxLon - minLon) * 0.16);
  const bounds: GeoBounds = {
    minLat: minLat - latPad,
    maxLat: maxLat + latPad,
    minLon: minLon - lonPad,
    maxLon: maxLon + lonPad,
  };
  return {
    bounds,
    polygons: [[
      [bounds.maxLat, bounds.minLon],
      [bounds.maxLat, bounds.maxLon],
      [bounds.minLat, bounds.maxLon],
      [bounds.minLat, bounds.minLon],
    ]],
  };
}
