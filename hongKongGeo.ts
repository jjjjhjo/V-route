import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const HONG_KONG_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 113.83,
  maxLon: 114.35,
  minLat: 22.17,
  maxLat: 22.48,
};

export const HONG_KONG_OVERVIEW_VIEWBOX = { width: 380, height: 400 };

// Simplified coastal outlines for Hong Kong (Kowloon/NT, Hong Kong Island, Lantau Island, Lamma Island)
export const HONG_KONG_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'kowloon-nt',
    points: [
      [22.47, 114.00], [22.47, 114.12], [22.45, 114.23], [22.43, 114.33],
      [22.37, 114.32], [22.33, 114.28], [22.29, 114.24], [22.295, 114.185],
      [22.292, 114.165], [22.315, 114.155], [22.345, 114.115], [22.365, 114.02],
      [22.41, 113.97],
    ],
  },
  {
    id: 'hk-island',
    points: [
      [22.288, 114.128], [22.288, 114.175], [22.293, 114.225], [22.272, 114.252],
      [22.238, 114.242], [22.208, 114.216], [22.228, 114.178], [22.244, 114.142],
      [22.266, 114.124],
    ],
  },
  {
    id: 'lantau-island',
    points: [
      [22.315, 113.915], [22.326, 113.948], [22.322, 114.015], [22.295, 114.045],
      [22.256, 114.012], [22.226, 113.948], [22.212, 113.868], [22.252, 113.852],
      [22.286, 113.876],
    ],
  },
  {
    id: 'lamma-island',
    points: [
      [22.228, 114.104], [22.224, 114.132], [22.192, 114.138], [22.186, 114.112],
      [22.208, 114.098],
    ],
  },
];

export function buildHongKongRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.008, (maxLat - minLat) * 0.18);
  const lonPad = Math.max(0.008, (maxLon - minLon) * 0.18);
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
