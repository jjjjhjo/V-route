import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const THAILAND_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 97.2,
  maxLon: 105.8,
  minLat: 5.4,
  maxLat: 20.6,
};

export const THAILAND_OVERVIEW_VIEWBOX = { width: 340, height: 420 };

// Simplified coastal and border outlines for Thailand mainland, Phuket, and Koh Samui
export const THAILAND_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'thailand-mainland',
    points: [
      [20.46, 99.88],
      [20.22, 100.42],
      [19.45, 100.88],
      [18.18, 101.25],
      [17.90, 102.75],
      [18.36, 103.65],
      [17.40, 104.78],
      [16.15, 105.05],
      [15.32, 105.58],
      [14.34, 105.20],
      [14.20, 103.10],
      [13.45, 102.35],
      [12.02, 102.78],
      [12.56, 101.95],
      [12.66, 101.18],
      [13.38, 100.92],
      [13.52, 100.52],
      [13.36, 100.02],
      [12.52, 99.96],
      [11.78, 99.80],
      [10.50, 99.26],
      [9.35, 99.22],
      [8.45, 99.98],
      [7.20, 100.62],
      [6.42, 101.85],
      [5.64, 101.14],
      [6.45, 100.08],
      [7.48, 99.32],
      [8.02, 98.76],
      [8.86, 98.26],
      [9.96, 98.58],
      [11.68, 99.62],
      [13.45, 99.22],
      [14.88, 98.35],
      [16.70, 98.52],
      [17.85, 97.74],
      [19.42, 97.86],
      [19.86, 99.02],
    ],
  },
  {
    id: 'phuket-island',
    points: [
      [8.18, 98.32],
      [8.12, 98.42],
      [7.86, 98.43],
      [7.75, 98.31],
      [7.95, 98.27],
    ],
  },
  {
    id: 'samui-island',
    points: [
      [9.59, 99.98],
      [9.57, 100.08],
      [9.44, 100.06],
      [9.43, 99.94],
      [9.52, 99.92],
    ],
  },
];

export function buildThailandRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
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
