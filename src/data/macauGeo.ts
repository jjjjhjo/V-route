import type { GeoBounds, PlaceItem } from '../types/kroute.ts';
import type { ProvinceGeoShape } from '../utils/geoProjector.ts';

export const MACAU_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 113.515,
  maxLon: 113.600,
  minLat: 22.105,
  maxLat: 22.222,
};

export const MACAU_OVERVIEW_VIEWBOX = { width: 380, height: 400 };

// Simplified coastal outlines for Macau (Macau Peninsula, Taipa, Cotai & Coloane)
export const MACAU_LAND_POLYS: { id: string; points: [number, number][] }[] = [
  {
    id: 'macau-peninsula',
    points: [
      [22.216, 113.538], [22.214, 113.556], [22.202, 113.562], [22.186, 113.554],
      [22.180, 113.542], [22.184, 113.530], [22.198, 113.532], [22.210, 113.534],
    ],
  },
  {
    id: 'taipa-cotai-coloane',
    points: [
      [22.167, 113.546], [22.166, 113.575], [22.155, 113.584], [22.142, 113.579],
      [22.132, 113.586], [22.117, 113.583], [22.110, 113.564], [22.116, 113.549],
      [22.136, 113.547], [22.153, 113.543],
    ],
  },
];

export function buildMacauRegionShape(places: PlaceItem[]): ProvinceGeoShape | undefined {
  const valid = places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
  if (!valid.length) return undefined;
  const minLat = Math.min(...valid.map((place) => place.lat));
  const maxLat = Math.max(...valid.map((place) => place.lat));
  const minLon = Math.min(...valid.map((place) => place.lng));
  const maxLon = Math.max(...valid.map((place) => place.lng));
  const latPad = Math.max(0.005, (maxLat - minLat) * 0.22);
  const lonPad = Math.max(0.005, (maxLon - minLon) * 0.22);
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
