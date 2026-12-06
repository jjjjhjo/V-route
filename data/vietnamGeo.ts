import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const VIETNAM_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 102.0,
  maxLon: 109.8,
  minLat: 8.4,
  maxLat: 23.5,
};

export const VIETNAM_OVERVIEW_VIEWBOX = { width: 340, height: 420 };

// Simplified coastal and border outlines for Vietnam mainland and Phu Quoc Island
export const VIETNAM_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'vietnam-mainland',
    points: [
      [23.38, 105.32],
      [22.85, 106.75],
      [21.88, 106.78],
      [21.52, 107.98],
      [20.92, 107.18],
      [20.68, 106.75],
      [19.80, 105.92],
      [18.75, 105.75],
      [17.48, 106.62],
      [16.88, 107.18],
      [16.08, 108.25],
      [15.38, 108.82],
      [14.22, 109.18],
      [13.08, 109.32],
      [12.24, 109.22],
      [11.58, 109.15],
      [10.92, 108.28],
      [10.35, 107.08],
      [9.65, 106.58],
      [8.60, 104.78],
      [9.35, 104.72],
      [10.38, 104.45],
      [10.95, 105.12],
      [11.58, 106.05],
      [11.98, 107.22],
      [12.68, 107.58],
      [13.85, 107.45],
      [14.88, 107.55],
      [16.25, 107.18],
      [16.82, 106.55],
      [17.95, 105.72],
      [18.92, 104.88],
      [19.72, 104.05],
      [20.72, 104.62],
      [21.38, 102.98],
      [22.38, 102.18],
      [22.72, 103.85],
      [22.85, 104.92],
    ],
  },
  {
    id: 'phu-quoc-island',
    points: [
      [10.45, 103.88],
      [10.42, 104.05],
      [10.12, 104.04],
      [10.01, 103.98],
      [10.16, 103.84],
    ],
  },
  {
    id: 'cat-ba-island',
    points: [
      [20.86, 106.95],
      [20.85, 107.10],
      [20.72, 107.08],
      [20.74, 106.94],
    ],
  },
];

export function buildVietnamRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.014, (maxLat - minLat) * 0.18);
  const lonPad = Math.max(0.014, (maxLon - minLon) * 0.18);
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
