import { COPY, formatDayLabel } from '../data/copy';
import {
  getHubLabel,
  getPlace,
  getPlaceCategory,
  getPlaceHighlight,
  getPlaceName,
  getPlaceSecondaryName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import type { LanguageCode, PlaceItem, RouteDay, RouteStop } from '../types/kroute';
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

      const location = `${primaryName}, ${provinceLabel}, South Korea`;

      const naverUrl = buildExternalMapUrl('naver', place, lang);
      const kakaoUrl = buildExternalMapUrl('kakao', place, lang);
      const googleUrl = buildExternalMapUrl('google', place, lang);

      const descriptionLines = [
        `${copy.calendarCategoryPrefix}: ${categoryLabel} (${hubLabel})`,
        highlight,
      ];
      if (stop.note.trim()) {
        descriptionLines.push(`${copy.calendarMemoPrefix}: ${stop.note.trim()}`);
      }
      descriptionLines.push(
        `${copy.naver}: ${naverUrl}`,
        `${copy.kakao}: ${kakaoUrl}`,
        `${copy.google}: ${googleUrl}`
      );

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
