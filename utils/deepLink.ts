import type { CuratedRoute, PlaceItem } from '../types/kroute';
import { decodeRouteShareCode } from './routeShareCode';
import { extractRouteCodeFromHash } from './aiPlanner';

export type DirectEntry =
  | {
      kind: 'route' | 'course';
      days: string[][];
      provinceId?: string;
    }
  | {
      kind: 'place';
      placeId: string;
      provinceId: string;
    }
  | {
      kind: 'privacy';
    };

function normalizeLookup(value: string): string {
  return value.trim().toLocaleLowerCase().replace(/[\s\-_.()[\]{}'"“”‘’·,]/g, '');
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function decodeCourseCode(value: string, places: PlaceItem[]): string[][] | null {
  const decoded = decodeRouteShareCode(value, (id) => places.find((place) => place.id === id));
  return decoded?.days.map((day) => day.placeIds) ?? null;
}

function findPlace(value: string, places: PlaceItem[]): PlaceItem | undefined {
  const normalized = normalizeLookup(value);
  if (!normalized) return undefined;

  return places.find((place) => {
    if (place.id.toLocaleLowerCase() === value.toLocaleLowerCase()) return true;
    const searchableNames = [
      place.nameKo,
      place.nameEn,
      ...Object.values(place.name),
      place.searchQuery,
      place.searchQueryEn,
    ];
    return searchableNames.some((name) => normalizeLookup(name) === normalized);
  });
}

function findCuratedCourse(value: string, routes: CuratedRoute[]): CuratedRoute | undefined {
  const normalized = normalizeLookup(value);
  return routes.find((route) => {
    if (route.id.toLocaleLowerCase() === value.toLocaleLowerCase()) return true;
    return Object.values(route.title).some((title) => normalizeLookup(title) === normalized);
  });
}

/**
 * Resolves supported direct-entry URLs before the first React render.
 * Priority: route hash > course query > place query > privacy page query.
 */
export function resolveDirectEntry(
  search: string,
  hash: string,
  places: PlaceItem[],
  routes: CuratedRoute[]
): DirectEntry | null {
  let routeCode = '';
  try {
    routeCode = extractRouteCodeFromHash(hash);
  } catch {
    routeCode = '';
  }

  if (routeCode) {
    const days = decodeCourseCode(routeCode, places);
    if (days?.length) {
      const firstPlace = places.find((place) => place.id === days[0]?.[0]);
      return { kind: 'route', days, provinceId: firstPlace?.city };
    }
  }

  const params = new URLSearchParams(search);
  const courseValue = safeDecodeURIComponent(params.get('course') ?? '').trim();
  if (courseValue) {
    const sharedDays = decodeCourseCode(courseValue, places);
    if (sharedDays?.length) {
      const firstPlace = places.find((place) => place.id === sharedDays[0]?.[0]);
      return { kind: 'course', days: sharedDays, provinceId: firstPlace?.city };
    }

    const course = findCuratedCourse(courseValue, routes);
    if (course) {
      const days = course.days
        .map((day) => day.placeIds.filter((id) => places.some((place) => place.id === id)))
        .filter((ids) => ids.length > 0);
      if (days.length) {
        return { kind: 'course', days, provinceId: course.regionKey };
      }
    }
  }

  const placeValue = safeDecodeURIComponent(params.get('place') ?? '').trim();
  if (placeValue) {
    const place = findPlace(placeValue, places);
    if (place) {
      return { kind: 'place', placeId: place.id, provinceId: place.city };
    }
  }

  const pageValue = safeDecodeURIComponent(params.get('page') ?? '').trim().toLowerCase();
  if (pageValue === 'privacy') {
    return { kind: 'privacy' };
  }

  return null;
}
