import type { GeoBounds } from '../types/kroute.ts';

export interface ProvinceGeoShape {
  bounds: GeoBounds;
  polygons: [number, number][][]; // [lat, lng][]
  cutouts?: [number, number][][];
  rivers?: [number, number][][];
  eastSeaInset?: {
    box: { x: number; y: number; w: number; h: number };
    islands: { id: string; label: string; x: number; y: number; r: number }[];
  };
}

export function projectGeoPoint(
  lat: number,
  lng: number,
  bounds: GeoBounds,
  width: number,
  height: number,
  padding = 18,
  cosLat = 0.809
): { x: number; y: number } {
  const lonSpan = (bounds.maxLon - bounds.minLon) * cosLat;
  const latSpan = bounds.maxLat - bounds.minLat;
  const availW = width - padding * 2;
  const availH = height - padding * 2;
  const scale = Math.min(availW / lonSpan, availH / latSpan);

  const renderedW = lonSpan * scale;
  const renderedH = latSpan * scale;
  const offsetX = (width - renderedW) / 2;
  const offsetY = (height - renderedH) / 2;

  const x = offsetX + (lng - bounds.minLon) * cosLat * scale;
  const y = offsetY + (bounds.maxLat - lat) * scale;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

export function polygonToPath(
  points: [number, number][],
  bounds: GeoBounds,
  width: number,
  height: number,
  padding = 18,
  closed = true,
  cosLat = 0.809
): string {
  if (!points.length) return '';
  const projected = points.map(([lat, lng]) =>
    projectGeoPoint(lat, lng, bounds, width, height, padding, cosLat)
  );
  const cmds = projected.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`);
  return closed ? `${cmds.join(' ')} Z` : cmds.join(' ');
}
