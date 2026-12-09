import { COPY, formatDayLabel } from '../data/copy';
import {
  getCountryCodeForPlace,
  getHubLabel,
  getPlace,
  getPlaceCategory,
  getPlaceHighlight,
  getPlaceName,
  getPlaceSecondaryName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import type { CountryCode, LanguageCode, PlaceItem, RouteDay, RouteStop } from '../types/kroute';
import { buildExternalMapUrl } from './mapGeometry';
import { getTomorrowDateString, isValidIsoDate } from './storage';

export type CalendarExportScope = 'current' | 'all';

export interface CalendarExportParams {
  days: RouteDay[];
  activeDayIdx: number;
  startDate: string;
  scope: CalendarExportScope;
  lang: LanguageCode;
  now?: Date;
}

export interface ScheduledCalendarEvent {
  dayIndex: number;
  stopIndex: number;
  dayId: string;
  dateIso: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  dtStart: string;
  dtEnd: string;
  summary: string;
  location: string;
  description: string;
  googleMapsUrl: string;
  place: PlaceItem;
  stop: RouteStop;
}

const UTF8_ENCODER = new TextEncoder();

export function addDaysToIsoDate(isoDate: string, daysToAdd: number): string {
  const safeBase = isValidIsoDate(isoDate) ? isoDate : getTomorrowDateString();
  const [y, m, d] = safeBase.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dt.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeStopTimeSlot(stopIdx: number): {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
} {
  const safeIdx = Math.max(0, Math.trunc(stopIdx));
  const rawStartHour = 10 + safeIdx * 2;
  if (rawStartHour <= 21) {
    const rawEndHour = rawStartHour + 2;
    return {
      startHour: rawStartHour,
      startMinute: 0,
      endHour: rawEndHour >= 24 ? 23 : rawEndHour,
      endMinute: rawEndHour >= 24 ? 59 : 0,
    };
  }
  const extraIdx = safeIdx - 6;
  const startMinute = Math.min(50, extraIdx * 10);
  return {
    startHour: 22,
    startMinute,
    endHour: 23,
    endMinute: 59,
  };
}

export function formatIcsLocalDateTime(isoDate: string, hour: number, minute = 0): string {
  const compactDate = isoDate.replace(/-/g, '');
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${compactDate}T${hh}${mm}00`;
}

export function formatIcsUtcTimestamp(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hour = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  const sec = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}${month}${day}T${hour}${min}${sec}Z`;
}

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function foldIcsLine(line: string, maxOctets = 75): string {
  if (UTF8_ENCODER.encode(line).length <= maxOctets) {
    return line;
  }

  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = maxOctets;

  for (const ch of line) {
    const chBytes = UTF8_ENCODER.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      parts.push(current);
      current = ch;
      currentBytes = chBytes;
      limit = maxOctets - 1; // subsequent folded lines begin with a single space octet
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) {
    parts.push(current);
  }

  return parts.join('\r\n ');
}

export function buildScheduledEvents({
  days,
  activeDayIdx,
  startDate,
  scope,
  lang,
}: Omit<CalendarExportParams, 'now'>): ScheduledCalendarEvent[] {
  const safeStartDate = isValidIsoDate(startDate) ? startDate : getTomorrowDateString();
  const copy = COPY[lang];
  const events: ScheduledCalendarEvent[] = [];

  const targetIndices =
    scope === 'current'
      ? [Math.max(0, Math.min(days.length - 1, activeDayIdx))]
      : days.map((_, idx) => idx);

  for (const dayIndex of targetIndices) {
    const day = days[dayIndex];
    if (!day || day.stops.length === 0) continue;

    const dateIso = addDaysToIsoDate(safeStartDate, dayIndex);
    const dayLabel = formatDayLabel(lang, dayIndex + 1);

    day.stops.forEach((stop, stopIndex) => {
      const place = getPlace(stop.placeId);
      if (!place) return;

      const slot = computeStopTimeSlot(stopIndex);
      const dtStart = formatIcsLocalDateTime(dateIso, slot.startHour, slot.startMinute);
      const dtEnd = formatIcsLocalDateTime(dateIso, slot.endHour, slot.endMinute);

      const primaryName = getPlaceName(place, lang);
      const secondaryName = getPlaceSecondaryName(place, lang);
      const secondarySuffix =
        secondaryName && secondaryName !== primaryName ? ` (${secondaryName})` : '';
      const summary = `[V.ROUTE · ${dayLabel}] ${primaryName}${secondarySuffix}`;

      const province = getProvince(place.city);
      const provinceLabel = getProvinceLabel(province, lang);
      const hubLabel = getHubLabel(place.city, place.district, lang);
      const categoryLabel = getPlaceCategory(place, lang);
      const highlight = getPlaceHighlight(place, lang);
      const countryCode = getCountryCodeForPlace(place);
      const countryNameEn =
        countryCode === 'JP' ? 'Japan' : countryCode === 'RU' ? 'Russia' : 'South Korea';

      const location = `${primaryName}, ${provinceLabel}, ${countryNameEn}`;

      const googleUrl = buildExternalMapUrl('google', place, lang);
      const descriptionLines = [
        `${copy.calendarCategoryPrefix}: ${categoryLabel} (${hubLabel})`,
        highlight,
      ];
      if (stop.note.trim()) {
        descriptionLines.push(`${copy.calendarMemoPrefix}: ${stop.note.trim()}`);
      }
      if (countryCode === 'RU') {
        const yandexUrl = buildExternalMapUrl('yandex', place, lang);
        const osmUrl = buildExternalMapUrl('osm', place, lang);
        descriptionLines.push(
          `${copy.yandex}: ${yandexUrl}`,
          `${copy.google}: ${googleUrl}`,
          `${copy.osm}: ${osmUrl}`
        );
      } else if (countryCode === 'JP') {
        const appleUrl = buildExternalMapUrl('apple', place, lang);
        const osmUrl = buildExternalMapUrl('osm', place, lang);
        descriptionLines.push(
          `${copy.google}: ${googleUrl}`,
          `${copy.apple}: ${appleUrl}`,
          `${copy.osm}: ${osmUrl}`
        );
      } else {
        const naverUrl = buildExternalMapUrl('naver', place, lang);
        const kakaoUrl = buildExternalMapUrl('kakao', place, lang);
        descriptionLines.push(
          `${copy.naver}: ${naverUrl}`,
          `${copy.kakao}: ${kakaoUrl}`,
          `${copy.google}: ${googleUrl}`
        );
      }

      events.push({
        dayIndex,
        stopIndex,
        dayId: day.id,
        dateIso,
        startHour: slot.startHour,
        startMinute: slot.startMinute,
        endHour: slot.endHour,
        endMinute: slot.endMinute,
        dtStart,
        dtEnd,
        summary,
        location,
        description: descriptionLines.join('\n'),
        googleMapsUrl: googleUrl,
        place,
        stop,
      });
    });
  }

  return events;
}

export function generateIcsCalendar(params: CalendarExportParams): {
  icsContent: string;
  eventCount: number;
  filename: string;
} {
  const events = buildScheduledEvents(params);
  const dtStamp = formatIcsUtcTimestamp(params.now);
  const safeStartDate = isValidIsoDate(params.startDate)
    ? params.startDate
    : getTomorrowDateString(params.now);

  const rawLines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//V.ROUTE//Korea Trip Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(COPY[params.lang].appTitle)}`,
    'X-WR-TIMEZONE:Asia/Seoul',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Seoul',
    'X-LIC-LOCATION:Asia/Seoul',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0900',
    'TZOFFSETTO:+0900',
    'TZNAME:KST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const ev of events) {
    rawLines.push(
      'BEGIN:VEVENT',
      `UID:${ev.dayId}-${ev.place.id}-${ev.dayIndex}-${ev.stopIndex}@k-route.app`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=Asia/Seoul:${ev.dtStart}`,
      `DTEND;TZID=Asia/Seoul:${ev.dtEnd}`,
      `SUMMARY:${escapeIcsText(ev.summary)}`,
      `LOCATION:${escapeIcsText(ev.location)}`,
      `DESCRIPTION:${escapeIcsText(ev.description)}`,
      `GEO:${ev.place.lat.toFixed(6)};${ev.place.lng.toFixed(6)}`,
      `URL:${ev.googleMapsUrl}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    );
  }

  rawLines.push('END:VCALENDAR');

  const folded = rawLines.map((line) => foldIcsLine(line));
  const icsContent = `${folded.join('\r\n')}\r\n`;
  const scopeSlug =
    params.scope === 'current' ? `day-${params.activeDayIdx + 1}` : 'full-route';
  const filename = `v-route-${safeStartDate}-${scopeSlug}.ics`;

  return {
    icsContent,
    eventCount: events.length,
    filename,
  };
}

export function buildGoogleCalendarUrl(params: Omit<CalendarExportParams, 'now'>): string {
  const events = buildScheduledEvents(params);
  if (events.length === 0) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  }

  const primary = events[0];
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', primary.summary);
  url.searchParams.set('dates', `${primary.dtStart}/${primary.dtEnd}`);
  url.searchParams.set('ctz', 'Asia/Seoul');
  url.searchParams.set('location', primary.location);
  url.searchParams.set('details', primary.description);
  return url.toString();
}

export function formatShortDateLabel(isoDate: string): string {
  const safe = isValidIsoDate(isoDate) ? isoDate : getTomorrowDateString();
  const [, m, d] = safe.split('-');
  return `${m}/${d}`;
}

export function buildGoogleCalendarTripUrl(params: {
  days: RouteDay[];
  startDate: string;
  lang: LanguageCode;
  dayIdx?: number;
}): string {
  const { days, startDate, lang, dayIdx } = params;
  const safeStartDate = isValidIsoDate(startDate) ? startDate : getTomorrowDateString();
  const copy = COPY[lang];

  const nonEmptyEntries = days
    .map((day, idx) => ({ day, idx }))
    .filter(({ day }) => day.stops.some((s) => Boolean(getPlace(s.placeId))));

  if (nonEmptyEntries.length === 0) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  }

  const targetEntries =
    typeof dayIdx === 'number'
      ? nonEmptyEntries.filter((entry) => entry.idx === dayIdx)
      : nonEmptyEntries;

  if (targetEntries.length === 0) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  }

  const firstIdx = targetEntries[0].idx;
  const lastIdx = targetEntries[targetEntries.length - 1].idx;
  const startIso = addDaysToIsoDate(safeStartDate, firstIdx);
  const endIso = addDaysToIsoDate(safeStartDate, lastIdx + 1);
  const datesParam = `${startIso.replace(/-/g, '')}/${endIso.replace(/-/g, '')}`;

  const firstPlace = targetEntries[0].day.stops
    .map((s) => getPlace(s.placeId))
    .find((p): p is PlaceItem => Boolean(p));

  const provinceLabel = firstPlace ? getProvinceLabel(getProvince(firstPlace.city), lang) : 'Korea';
  const shortProvince =
    lang === 'ko'
      ? provinceLabel.replace(/특별시|광역시|특별자치시|특별자치도|도$/g, '')
      : provinceLabel;

  const spanDays = lastIdx - firstIdx + 1;
  const nights = Math.max(0, spanDays - 1);

  let title = `[V.ROUTE] ${shortProvince}`;
  if (typeof dayIdx === 'number') {
    title = `[V.ROUTE · ${formatDayLabel(lang, dayIdx + 1)}] ${shortProvince}`;
  } else if (lang === 'ko') {
    const durationText = nights > 0 ? `${nights}박 ${spanDays}일` : `${spanDays}일`;
    title = `[V.ROUTE] ${shortProvince} ${durationText} 여행 코스`;
  } else if (lang === 'ja') {
    title = `[V.ROUTE] ${shortProvince} ${spanDays}日間プラン`;
  } else if (lang === 'zh') {
    title = `[V.ROUTE] ${shortProvince} ${spanDays}天行程`;
  } else if (lang === 'es') {
    title = `[V.ROUTE] ${shortProvince} (${spanDays} días)`;
  } else if (lang === 'ru') {
    title = `[V.ROUTE] ${shortProvince} (${spanDays} дн.)`;
  } else {
    title = `[V.ROUTE] ${shortProvince} ${spanDays}-Day Itinerary`;
  }

  const COUNTRY_NAME_EN: Record<CountryCode, string> = {
    KR: 'South Korea',
    JP: 'Japan',
    RU: 'Russia',
    SG: 'Singapore',
    HK: 'Hong Kong',
    MO: 'Macau',
    TW: 'Taiwan',
    TH: 'Thailand',
    VN: 'Vietnam',
    PH: 'Philippines',
    AU: 'Australia',
    FR: 'France',
    IT: 'Italy',
  };
  const firstCountryCode: CountryCode = firstPlace ? getCountryCodeForPlace(firstPlace) : 'KR';
  const firstCountryNameEn = COUNTRY_NAME_EN[firstCountryCode] ?? 'South Korea';
  const location = firstPlace
    ? `${getPlaceName(firstPlace, lang)}, ${provinceLabel}, ${firstCountryNameEn}`
    : firstCountryNameEn;

  const detailBlocks: string[] = [];
  for (const entry of targetEntries) {
    const dayDate = addDaysToIsoDate(safeStartDate, entry.idx);
    const dayLabel = formatDayLabel(lang, entry.idx + 1);
    const lines: string[] = [`[${dayLabel} · ${dayDate}]`];

    entry.day.stops.forEach((stop, sIdx) => {
      const place = getPlace(stop.placeId);
      if (!place) return;
      const addr = lang === 'ko' ? place.address : place.addressEn;
      lines.push(`${sIdx + 1}. ${getPlaceName(place, lang)} — ${addr}`);
      if (stop.note.trim()) {
        lines.push(`   ${copy.calendarMemoPrefix}: ${stop.note.trim()}`);
      }
    });

    detailBlocks.push(lines.join('\n'));
  }

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', title);
  url.searchParams.set('dates', datesParam);
  url.searchParams.set('ctz', 'Asia/Seoul');
  url.searchParams.set('location', location);
  url.searchParams.set('details', detailBlocks.join('\n\n'));
  return url.toString();
}

export function downloadIcsFile(icsContent: string, filename: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return false;
  }

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Delay revocation for iOS Safari / Android Chrome async file handoff
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 10000);

  return true;
}
