import type { Place, RouteStop } from '../types/kroute.ts';
import { calculateDaySegments, calculateRouteSegment, calculateTotalTravel } from './travelTime.ts';

export interface RouteOptimizationResult {
  stops: RouteStop[];
  changed: boolean;
  savedMinutes: number;
  savedDistanceKm: number;
}

function measureOrderCost(
  stops: RouteStop[],
  getPlaceFn: (id: string) => Place | undefined
): { totalMinutes: number; totalDistanceKm: number } {
  const segments = calculateDaySegments(stops, getPlaceFn);
  return calculateTotalTravel(segments);
}

/**
 * Optimizes an ordered list of stops while keeping index 0 (starting spot) fixed.
 * Combines Nearest-Neighbor construction with open-path 2-opt refinement.
 */
export function optimizeDayStops(
  stops: RouteStop[],
  getPlaceFn: (id: string) => Place | undefined
): RouteOptimizationResult {
  if (stops.length < 3) {
    return { stops, changed: false, savedMinutes: 0, savedDistanceKm: 0 };
  }

  const validPairs = stops.map((stop) => ({
    stop,
    place: getPlaceFn(stop.placeId),
  }));

  if (validPairs.some((entry) => !entry.place)) {
    return { stops, changed: false, savedMinutes: 0, savedDistanceKm: 0 };
  }

  const originalCost = measureOrderCost(stops, getPlaceFn);

  // Step 1: Nearest-Neighbor starting from index 0
  const remaining = validPairs.slice(1);
  const ordered = [validPairs[0]];

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestScore = Infinity;

    for (let i = 0; i < remaining.length; i += 1) {
      const seg = calculateRouteSegment(current.place!, remaining[i].place!);
      const score = seg.durationMinutes * 100 + seg.distanceKm;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
  }

  let candidateStops = ordered.map((item) => item.stop);

  // Step 2: Open-path 2-opt local refinement (keep index 0 fixed)
  let improved = true;
  let guard = 0;
  while (improved && guard < 32) {
    improved = false;
    guard += 1;
    const currentCost = measureOrderCost(candidateStops, getPlaceFn);

    for (let i = 1; i < candidateStops.length - 1; i += 1) {
      for (let j = i + 1; j < candidateStops.length; j += 1) {
        const reversedSlice = candidateStops.slice(i, j + 1).reverse();
        const trial = [
          ...candidateStops.slice(0, i),
          ...reversedSlice,
          ...candidateStops.slice(j + 1),
        ];
        const trialCost = measureOrderCost(trial, getPlaceFn);
        if (
          trialCost.totalMinutes < currentCost.totalMinutes ||
          (trialCost.totalMinutes === currentCost.totalMinutes &&
            trialCost.totalDistanceKm + 0.05 < currentCost.totalDistanceKm)
        ) {
          candidateStops = trial;
          improved = true;
        }
      }
    }
  }

  const finalCost = measureOrderCost(candidateStops, getPlaceFn);
  const orderChanged = candidateStops.some(
    (stop, idx) => stop.placeId !== stops[idx].placeId
  );
  const savedMinutes = Math.max(0, originalCost.totalMinutes - finalCost.totalMinutes);
  const savedDistanceKm = Math.max(
    0,
    Number((originalCost.totalDistanceKm - finalCost.totalDistanceKm).toFixed(1))
  );

  if (!orderChanged || (savedMinutes === 0 && savedDistanceKm < 0.2)) {
    return { stops, changed: false, savedMinutes: 0, savedDistanceKm: 0 };
  }

  return {
    stops: candidateStops,
    changed: true,
    savedMinutes,
    savedDistanceKm,
  };
}
