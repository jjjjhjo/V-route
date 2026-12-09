import type { CountryCode, LanguageCode, PersistedPlannerState, RouteDay, RouteStop } from '../types/kroute';

export const STORAGE_KEY = 'trip_planner_state_v1';
export const MAX_ROUTE_DAYS = 60;
export const VALID_LANGUAGES: readonly LanguageCode[] = ['ko', 'en', 'ja', 'es', 'zh', 'ru'];

export function getTomorrowDateString(now: Date = new Date()): string {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

export function getDefaultPlannerState(now: Date = new Date()): PersistedPlannerState {
  return {
    lang: 'ko',
    days: [{ id: 'day-1', stops: [] }],
    savedIds: [],
    activeDayIdx: 0,
    nextDayId: 2,
    tripStartDate: getTomorrowDateString(now),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseNumericSuffix(id: string): number {
  const match = /^day-(\d+)$/.exec(id);
  return match ? Number(match[1]) : 0;
}

export function sanitizePlannerState(raw: unknown): PersistedPlannerState {
  const fallback = getDefaultPlannerState();
  if (!isRecord(raw)) {
    return fallback;
  }

  const lang: LanguageCode =
    typeof raw.lang === 'string' && (VALID_LANGUAGES as readonly string[]).includes(raw.lang)
      ? (raw.lang as LanguageCode)
      : fallback.lang;

  let days: RouteDay[] = [];
  if (Array.isArray(raw.days)) {
    const usedDayIds = new Set<string>();
    for (const item of raw.days) {
      if (days.length >= MAX_ROUTE_DAYS) break;
      if (!isRecord(item)) continue;

      const rawId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `day-${days.length + 1}`;
      const id = usedDayIds.has(rawId) ? `day-${days.length + 1}-${usedDayIds.size}` : rawId;
      usedDayIds.add(id);

      const stops: RouteStop[] = [];
      const seenPlaceIds = new Set<string>();
      if (Array.isArray(item.stops)) {
        for (const stop of item.stops) {
          if (!isRecord(stop)) continue;
          if (typeof stop.placeId !== 'string' || !stop.placeId.trim()) continue;
          if (seenPlaceIds.has(stop.placeId)) continue;
          seenPlaceIds.add(stop.placeId);
          stops.push({
            placeId: stop.placeId,
            note: typeof stop.note === 'string' ? stop.note : '',
          });
        }
      }

      days.push({ id, stops });
    }
  }

  if (days.length === 0) {
    days = fallback.days;
  }

  const savedIds: string[] = [];
  if (Array.isArray(raw.savedIds)) {
    const seen = new Set<string>();
    for (const id of raw.savedIds) {
      if (typeof id === 'string' && id.trim() && !seen.has(id)) {
        seen.add(id);
        savedIds.push(id);
      }
    }
  }

  const rawActiveIdx = typeof raw.activeDayIdx === 'number' && Number.isFinite(raw.activeDayIdx)
    ? Math.trunc(raw.activeDayIdx)
    : 0;
  const activeDayIdx = Math.max(0, Math.min(days.length - 1, rawActiveIdx));

  const maxSuffix = days.reduce((max, day) => Math.max(max, parseNumericSuffix(day.id)), days.length);
  const rawNextDayId = typeof raw.nextDayId === 'number' && Number.isFinite(raw.nextDayId)
    ? Math.trunc(raw.nextDayId)
    : maxSuffix + 1;
  const nextDayId = Math.max(maxSuffix + 1, rawNextDayId);

  const tripStartDate = isValidIsoDate(raw.tripStartDate)
    ? raw.tripStartDate
    : fallback.tripStartDate;

  const VALID_COUNTRIES: readonly CountryCode[] = ['KR', 'RU', 'JP', 'SG', 'HK', 'MO', 'TW', 'TH', 'VN', 'PH', 'AU', 'FR', 'IT'];
  const countryField: { country?: CountryCode } =
    typeof raw.country === 'string' && (VALID_COUNTRIES as readonly string[]).includes(raw.country)
      ? { country: raw.country as CountryCode }
      : {};

  return {
    lang,
    ...countryField,
    days,
    savedIds,
    activeDayIdx,
    nextDayId,
    tripStartDate,
  };
}

export function loadPlannerState(storage?: Pick<Storage, 'getItem'> | null): PersistedPlannerState {
  const targetStorage = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) {
    return getDefaultPlannerState();
  }

  try {
    const serialized = targetStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return getDefaultPlannerState();
    }
    const parsed: unknown = JSON.parse(serialized);
    return sanitizePlannerState(parsed);
  } catch {
    return getDefaultPlannerState();
  }
}

export function savePlannerState(
  state: PersistedPlannerState,
  storage?: Pick<Storage, 'setItem'> | null
): boolean {
  const targetStorage = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) {
    return false;
  }

  try {
    const sanitized = sanitizePlannerState(state);
    targetStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

export interface PlannerBackupPayload {
  app: 'V.ROUTE' | 'K-ROUTE';
  version: 1;
  exportedAt: string;
  state: PersistedPlannerState;
}

export function exportPlannerBackupJson(
  state: PersistedPlannerState,
  now: Date = new Date()
): { jsonContent: string; filename: string } {
  const payload: PlannerBackupPayload = {
    app: 'V.ROUTE',
    version: 1,
    exportedAt: now.toISOString(),
    state: sanitizePlannerState(state),
  };
  const datePart = now.toISOString().slice(0, 10);
  return {
    jsonContent: JSON.stringify(payload, null, 2),
    filename: `v-route-backup-${datePart}.json`,
  };
}

export function parsePlannerBackupJson(rawText: string): PersistedPlannerState | null {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!isRecord(parsed)) return null;

    const candidate = isRecord(parsed.state) ? parsed.state : parsed;
    if (!Array.isArray(candidate.days) && !Array.isArray(candidate.savedIds)) {
      return null;
    }

    return sanitizePlannerState(candidate);
  } catch {
    return null;
  }
}

export function downloadJsonFile(jsonContent: string, filename: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return false;
  }

  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 10000);

  return true;
}

export async function purgeAllLocalData(storage?: { clear(): void } | null): Promise<void> {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  try {
    target?.clear?.();
  } catch {}
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.clear();
    }
  } catch {}
  try {
    if (typeof window !== 'undefined' && window.caches && typeof window.caches.keys === 'function') {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {}
}


