import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const TAIWAN_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 119.3,
  maxLon: 122.25,
  minLat: 21.8,
  maxLat: 25.4,
};

export const TAIWAN_OVERVIEW_VIEWBOX = { width: 380, height: 400 };

// Simplified coastal outlines for Taiwan main island and Penghu archipelago
export const TAIWAN_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'taiwan-main-island',
    points: [
      [25.29, 121.53],
      [25.18, 121.74],
      [25.12, 121.92],
      [25.00, 122.00],
      [24.83, 121.83],
      [24.60, 121.86],
      [24.30, 121.76],
      [24.00, 121.63],
      [23.60, 121.55],
      [23.12, 121.40],
      [22.76, 121.15],
      [22.35, 120.90],
      [22.00, 120.89],
      [21.90, 120.85],
      [21.92, 120.71],
      [22.26, 120.64],
      [22.46, 120.44],
      [22.62, 120.27],
      [22.98, 120.14],
      [23.22, 120.06],
      [23.56, 120.15],
      [23.95, 120.32],
      [24.30, 120.53],
      [24.68, 120.84],
      [24.85, 120.92],
      [25.08, 121.18],
      [25.18, 121.41],
    ],
  },
  {
    id: 'penghu-islands',
    points: [
      [23.68, 119.55],
      [23.65, 119.66],
      [23.54, 119.67],
      [23.50, 119.54],
      [23.58, 119.50],
    ],
  },
];

export function buildTaiwanRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.012, (maxLat - minLat) * 0.18);
  const lonPad = Math.max(0.012, (maxLon - minLon) * 0.18);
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
