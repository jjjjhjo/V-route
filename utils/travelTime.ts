import type { CopyDictionary, Place, RouteSegment, RouteStop } from '../types/kroute';

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function calculateRouteSegment(fromPlace: Place, toPlace: Place): RouteSegment {
  const straightKm = haversineDistanceKm(fromPlace.lat, fromPlace.lng, toPlace.lat, toPlace.lng);
  const isIntercity =
    fromPlace.provinceCode !== toPlace.provinceCode || fromPlace.cityCode !== toPlace.cityCode;

  let detourFactor = 1.28;
  let speedKmh = 36;

  if (straightKm < 1.5) {
    detourFactor = 1.25;
    speedKmh = 18;
  } else if (straightKm < 15) {
    detourFactor = 1.32;
    speedKmh = 27;
  } else if (straightKm < 60) {
    detourFactor = 1.28;
    speedKmh = 52;
  } else {
    detourFactor = 1.22;
    speedKmh = 72;
  }

  const roadKm = straightKm * detourFactor;
  const distanceKm = Math.max(0.2, Number(roadKm.toFixed(1)));
  const durationMinutes = Math.max(4, Math.round((roadKm / speedKmh) * 60));

  return {
    fromPlaceId: fromPlace.id,
    toPlaceId: toPlace.id,
    distanceKm,
    durationMinutes,
    isIntercity,
  };
}

export function calculateDaySegments(
  stops: RouteStop[],
  getPlaceFn: (id: string) => Place | undefined
): (RouteSegment | null)[] {
  if (stops.length < 2) return [];
  const segments: (RouteSegment | null)[] = [];
  for (let i = 0; i < stops.length - 1; i += 1) {
    const fromPlace = getPlaceFn(stops[i].placeId);
    const toPlace = getPlaceFn(stops[i + 1].placeId);
    if (!fromPlace || !toPlace) {
      segments.push(null);
    } else {
      segments.push(calculateRouteSegment(fromPlace, toPlace));
    }
  }
  return segments;
}

export function calculateTotalTravel(segments: (RouteSegment | null)[]): {
  totalDistanceKm: number;
  totalMinutes: number;
} {
  let dist = 0;
  let mins = 0;
  for (const seg of segments) {
    if (!seg) continue;
    dist += seg.distanceKm;
    mins += seg.durationMinutes;
  }
  return {
    totalDistanceKm: Number(dist.toFixed(1)),
    totalMinutes: mins,
  };
}

export function formatTravelDuration(
  minutes: number,
  copy: Pick<CopyDictionary, 'hourUnit' | 'minUnit'>
): string {
  const safeMin = Math.max(0, Math.round(minutes));
  if (safeMin === 0) {
    return `0${copy.minUnit}`;
  }
  const hours = Math.floor(safeMin / 60);
  const rem = safeMin % 60;
  if (hours === 0) {
    return `${rem}${copy.minUnit}`;
  }
  if (rem === 0) {
    return `${hours}${copy.hourUnit}`;
  }
  return `${hours}${copy.hourUnit} ${rem}${copy.minUnit}`;
}
