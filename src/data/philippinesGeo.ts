import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const PHILIPPINES_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 116.5,
  maxLon: 127.0,
  minLat: 4.5,
  maxLat: 21.5,
};

export const PHILIPPINES_OVERVIEW_VIEWBOX = { width: 340, height: 420 };

// Simplified coastal polygons for the Philippine Archipelago
export const PHILIPPINES_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  // Luzon Mainland
  {
    id: 'luzon-mainland',
    points: [
      [18.62, 120.65],
      [18.52, 122.18],
      [16.92, 122.45],
      [15.82, 121.72],
      [14.75, 121.98],
      [14.22, 122.78],
      [13.68, 123.82],
      [12.58, 124.08],
      [12.98, 123.68],
      [13.78, 122.82],
      [13.62, 121.98],
      [13.75, 121.05],
      [14.28, 120.62],
      [14.78, 120.32],
      [15.82, 119.82],
      [16.42, 120.35],
      [17.58, 120.35],
    ],
  },
  // Mindoro Island
  {
    id: 'mindoro-island',
    points: [
      [13.52, 120.88],
      [13.25, 121.48],
      [12.35, 121.42],
      [12.22, 121.12],
      [12.82, 120.82],
    ],
  },
  // Palawan Island & Calamianes
  {
    id: 'palawan-island',
    points: [
      [11.45, 119.55],
      [10.95, 119.32],
      [10.15, 118.88],
      [9.25, 118.05],
      [8.52, 117.25],
      [8.65, 117.48],
      [9.75, 118.65],
      [10.45, 119.22],
      [11.32, 119.78],
    ],
  },
  // Panay Island (including Boracay tip)
  {
    id: 'panay-island',
    points: [
      [11.95, 121.92],
      [11.58, 123.12],
      [11.12, 123.05],
      [10.65, 122.25],
      [10.48, 121.98],
      [11.15, 122.05],
    ],
  },
  // Negros Island
  {
    id: 'negros-island',
    points: [
      [11.02, 123.02],
      [10.82, 123.55],
      [9.95, 123.15],
      [9.05, 123.12],
      [9.35, 122.42],
      [10.35, 122.85],
    ],
  },
  // Cebu Island
  {
    id: 'cebu-island',
    points: [
      [11.28, 124.02],
      [10.78, 124.05],
      [10.32, 123.95],
      [9.82, 123.58],
      [9.48, 123.32],
      [9.85, 123.35],
      [10.48, 123.68],
      [11.05, 123.82],
    ],
  },
  // Bohol Island
  {
    id: 'bohol-island',
    points: [
      [10.15, 124.28],
      [9.88, 124.58],
      [9.62, 124.25],
      [9.55, 123.78],
      [9.92, 123.85],
    ],
  },
  // Samar & Leyte
  {
    id: 'samar-leyte',
    points: [
      [12.55, 124.65],
      [11.98, 125.45],
      [11.15, 125.55],
      [10.58, 125.02],
      [9.98, 124.98],
      [10.85, 124.68],
      [11.45, 124.42],
      [12.15, 124.35],
    ],
  },
  // Mindanao Mainland
  {
    id: 'mindanao-mainland',
    points: [
      [9.82, 125.48],
      [9.02, 126.22],
      [7.85, 126.42],
      [6.75, 126.25],
      [5.62, 125.42],
      [6.15, 124.58],
      [6.95, 122.05],
      [7.85, 122.25],
      [8.65, 123.25],
      [8.48, 124.62],
      [9.05, 125.25],
    ],
  },
];

export function buildPhilippinesRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.016, (maxLat - minLat) * 0.18);
  const lonPad = Math.max(0.016, (maxLon - minLon) * 0.18);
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
