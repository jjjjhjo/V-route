import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToIsoDate,
  buildGoogleCalendarTripUrl,
  buildGoogleCalendarUrl,
  computeStopTimeSlot,
  escapeIcsText,
  foldIcsLine,
  generateIcsCalendar,
} from './calendarExport.ts';
import { ensureCountryLoaded } from '../data/countryRegistry.ts';
import { COPY } from '../data/copy.ts';
import type { RouteDay } from '../types/kroute.ts';

const SAMPLE_DAYS: RouteDay[] = [
  {
    id: 'day-1',
    stops: [
      { placeId: 'sl-007', note: '수문장 교대식 관람; 한복 대여' },
      { placeId: 'sl-014', note: '일몰 30분 전 도착' },
    ],
  },
  {
    id: 'day-2',
    stops: [
      { placeId: 'bs-001', note: '' },
    ],
  },
];

test('addDaysToIsoDate handles month and year rollovers accurately', () => {
  assert.equal(addDaysToIsoDate('2026-11-30', 1), '2026-12-01');
  assert.equal(addDaysToIsoDate('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysToIsoDate('2026-03-01', 0), '2026-03-01');
});

test('computeStopTimeSlot assigns 2-hour sequential slots from 10:00', () => {
  assert.deepEqual(computeStopTimeSlot(0), { startHour: 10, startMinute: 0, endHour: 12, endMinute: 0 });
  assert.deepEqual(computeStopTimeSlot(1), { startHour: 12, startMinute: 0, endHour: 14, endMinute: 0 });
  assert.deepEqual(computeStopTimeSlot(2), { startHour: 14, startMinute: 0, endHour: 16, endMinute: 0 });
  const late = computeStopTimeSlot(8);
  assert.ok(late.startHour < late.endHour || (late.startHour === late.endHour && late.startMinute < late.endMinute));
});

test('escapeIcsText and foldIcsLine follow RFC 5545 escaping and 75-octet UTF-8 folding', () => {
  assert.equal(escapeIcsText('A; B, C\\D\nLine2'), 'A\\; B\\, C\\\\D\\nLine2');
  const longKorean = 'DESCRIPTION:' + '경복궁 서울특별시 대한민국 여행 코스 메모 '.repeat(5);
  const folded = foldIcsLine(longKorean);
  const segments = folded.split('\r\n');
  assert.ok(segments.length > 1);
  const encoder = new TextEncoder();
  segments.forEach((seg, idx) => {
    if (idx > 0) assert.ok(seg.startsWith(' '));
    assert.ok(encoder.encode(seg).length <= 75);
  });
});

test('generateIcsCalendar produces valid RFC 5545 CRLF output with VTIMEZONE, VEVENT details, and scope filtering', async () => {
  await ensureCountryLoaded('KR');
  const full = generateIcsCalendar({
    days: SAMPLE_DAYS,
    activeDayIdx: 0,
    startDate: '2026-12-20',
    scope: 'all',
    lang: 'ko',
    now: new Date('2026-11-28T03:00:00Z'),
  });

  assert.equal(full.eventCount, 3);
  assert.equal(full.filename, 'v-route-2026-12-20-full-route.ics');
  assert.ok(full.icsContent.includes('\r\n'));
  assert.ok(!/[^\r]\n/.test(full.icsContent), 'ICS must strictly use CRLF line breaks');
  assert.ok(full.icsContent.includes('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(full.icsContent.includes('TZID:Asia/Seoul\r\n'));
  assert.ok(full.icsContent.includes('DTSTART;TZID=Asia/Seoul:20261220T100000\r\n'));
  assert.ok(full.icsContent.includes('DTEND;TZID=Asia/Seoul:20261220T120000\r\n'));
  assert.ok(full.icsContent.includes('DTSTART;TZID=Asia/Seoul:20261220T120000\r\n'));
  assert.ok(full.icsContent.includes('DTSTART;TZID=Asia/Seoul:20261221T100000\r\n'));

  const unfolded = full.icsContent.replace(/\r\n /g, '');
  assert.ok(unfolded.includes('SUMMARY:[V.ROUTE · 1일차] 경복궁 (Gyeongbokgung Palace)'));
  assert.ok(unfolded.includes('SUMMARY:[V.ROUTE · 2일차] 해운대 해수욕장 (Haeundae Beach)'));
  assert.ok(unfolded.includes('LOCATION:경복궁\\, 서울특별시\\, South Korea'));
  assert.ok(unfolded.includes('방문 메모: 수문장 교대식 관람\\; 한복 대여'));
  assert.ok(unfolded.includes('https://map.naver.com/p/directions/-/'));
  assert.ok(unfolded.includes('https://map.kakao.com/link/to/'));
  assert.ok(unfolded.includes('https://www.google.com/maps/dir/?api=1&destination='));
  assert.ok(unfolded.includes('37.5796'));

  const day2Only = generateIcsCalendar({
    days: SAMPLE_DAYS,
    activeDayIdx: 1,
    startDate: '2026-12-20',
    scope: 'current',
    lang: 'en',
  });
  assert.equal(day2Only.eventCount, 1);
  assert.equal(day2Only.filename, 'v-route-2026-12-20-day-2.ics');
  const day2Unfolded = day2Only.icsContent.replace(/\r\n /g, '');
  assert.ok(day2Unfolded.includes('SUMMARY:[V.ROUTE · Day 2] Haeundae Beach (해운대 해수욕장)'));
  assert.ok(day2Unfolded.includes('DTSTART;TZID=Asia/Seoul:20261221T100000'));
});

test('buildGoogleCalendarUrl encodes template parameters for first selected stop', async () => {
  await ensureCountryLoaded('KR');
  const urlStr = buildGoogleCalendarUrl({
    days: SAMPLE_DAYS,
    activeDayIdx: 0,
    startDate: '2026-12-20',
    scope: 'current',
    lang: 'ko',
  });
  const parsed = new URL(urlStr);
  assert.equal(parsed.origin + parsed.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(parsed.searchParams.get('action'), 'TEMPLATE');
  assert.equal(parsed.searchParams.get('ctz'), 'Asia/Seoul');
  assert.equal(parsed.searchParams.get('dates'), '20261220T100000/20261220T120000');
  assert.match(parsed.searchParams.get('text') || '', /\[V.ROUTE · 1일차\] 경복궁/);
  assert.match(parsed.searchParams.get('location') || '', /South Korea/);
  assert.match(parsed.searchParams.get('details') || '', /map\.naver\.com/);
});

test('buildGoogleCalendarTripUrl encodes multi-day trip range (end = last day + 1) and per-day links', async () => {
  await ensureCountryLoaded('KR');
  const fullTrip = new URL(
    buildGoogleCalendarTripUrl({
      days: SAMPLE_DAYS,
      startDate: '2026-12-20',
      lang: 'ko',
    })
  );
  assert.equal(fullTrip.origin + fullTrip.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(fullTrip.searchParams.get('action'), 'TEMPLATE');
  assert.equal(fullTrip.searchParams.get('ctz'), 'Asia/Seoul');
  assert.equal(fullTrip.searchParams.get('dates'), '20261220/20261222');
  assert.match(fullTrip.searchParams.get('text') || '', /V\.ROUTE/);
  assert.match(fullTrip.searchParams.get('details') || '', /경복궁/);
  assert.match(fullTrip.searchParams.get('details') || '', /해운대 해수욕장/);

  const day2 = new URL(
    buildGoogleCalendarTripUrl({
      days: SAMPLE_DAYS,
      startDate: '2026-12-20',
      lang: 'ko',
      dayIdx: 1,
    })
  );
  assert.equal(day2.searchParams.get('dates'), '20261221/20261222');
  assert.match(day2.searchParams.get('text') || '', /2일차/);
});

test('all 6 languages include calendar export copy keys', () => {
  const langs = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
  for (const lang of langs) {
    assert.ok(COPY[lang].addToCalendar.length > 0);
    assert.ok(COPY[lang].exportIcsButton.length > 0);
    assert.ok(COPY[lang].openGoogleCalendar.length > 0);
    assert.ok(COPY[lang].calendarExportDone.includes('{count}'));
    assert.ok(COPY[lang].calendarGoogleFullTrip.length > 0);
    assert.ok(COPY[lang].calendarDownloadIcsShort.length > 0);
  }
});
