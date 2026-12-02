import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from '../data/countryRegistry.ts';
import { getPlace } from '../data/masterData.ts';
import { COPY } from '../data/copy.ts';
import {
  calculateDaySegments,
  calculateRouteSegment,
  calculateTotalTravel,
  formatTravelDuration,
  haversineDistanceKm,
} from './travelTime.ts';

test('haversineDistanceKm calculates Seoul to Busan distance accurately', async () => {
  await ensureCountryLoaded('KR');
  const seoul = getPlace('sl-007')!;
  const busan = getPlace('bs-001')!;
  const dist = haversineDistanceKm(seoul.lat, seoul.lng, busan.lat, busan.lng);
  assert.ok(dist > 310 && dist < 345, `Expected ~325km, got ${dist.toFixed(1)}`);
});

test('calculateRouteSegment computes sensible urban and intercity travel estimates', async () => {
  await ensureCountryLoaded('KR');
  const gyeongbokgung = getPlace('sl-007')!;
  const bukchon = getPlace('sl-008')!;
  const haeundae = getPlace('bs-001')!;

  const shortSeg = calculateRouteSegment(gyeongbokgung, bukchon);
  assert.equal(shortSeg.fromPlaceId, gyeongbokgung.id);
  assert.equal(shortSeg.toPlaceId, bukchon.id);
  assert.equal(shortSeg.isIntercity, false);
  assert.ok(shortSeg.durationMinutes >= 4 && shortSeg.durationMinutes <= 20);
  assert.ok(shortSeg.distanceKm >= 0.2 && shortSeg.distanceKm <= 3);

  const longSeg = calculateRouteSegment(gyeongbokgung, haeundae);
  assert.equal(longSeg.isIntercity, true);
  assert.ok(longSeg.distanceKm > 350);
  assert.ok(longSeg.durationMinutes > 200);
});

test('calculateDaySegments and calculateTotalTravel summarize day stops', async () => {
  await ensureCountryLoaded('KR');
  const segments = calculateDaySegments(
    [
      { placeId: 'sl-007', note: '' },
      { placeId: 'sl-008', note: '' },
      { placeId: 'sl-014', note: '' },
    ],
    getPlace
  );
  assert.equal(segments.length, 2);
  const summary = calculateTotalTravel(segments);
  assert.ok(summary.totalDistanceKm > 0);
  assert.ok(summary.totalMinutes >= 8);
});

test('formatTravelDuration formats minutes and hours cleanly in Korean and English', () => {
  assert.equal(formatTravelDuration(18, COPY.ko), '18분');
  assert.equal(formatTravelDuration(60, COPY.ko), '1시간');
  assert.equal(formatTravelDuration(85, COPY.ko), '1시간 25분');
  assert.equal(formatTravelDuration(75, COPY.en), '1h 15m');
});
