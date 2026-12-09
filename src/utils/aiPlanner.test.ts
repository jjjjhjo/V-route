import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from '../data/countryRegistry.ts';
import { ALL_PLACES, ALL_PROVINCES, PLACES, PROVINCES, getPlace } from '../data/masterData.ts';
import {
  buildRouteShareUrl,
  extractRouteCodeFromHash,
  generateSmartOfflineItinerary,
  validateAiItineraryDays,
} from './aiPlanner.ts';

test('validateAiItineraryDays keeps only real catalog IDs from placeIds or stops and removes duplicates', async () => {
  await ensureCountryLoaded('KR');
  const days = validateAiItineraryDays(
    [
      { placeIds: ['sl-007', 'FAKE-ID-999', 'sl-cafe-01', 'sl-007'] },
      { stops: [{ placeId: 'sl-cafe-04', note: '' }, { placeId: 'sl-008', note: '' }] },
    ],
    2,
    getPlace,
    PLACES
  );

  assert.equal(days.length, 2);
  assert.ok(!days.flatMap((d) => d.stops).some((s) => s.placeId === 'FAKE-ID-999'));
  const allIds = days.flatMap((d) => d.stops.map((s) => s.placeId));
  assert.equal(new Set(allIds).size, allIds.length);
  assert.ok(allIds.includes('sl-008'));
});

test('generateSmartOfflineItinerary builds regional multi-day plan with cafes and landmarks', async () => {
  await ensureCountryLoaded('KR');
  const result = generateSmartOfflineItinerary('서울 성수 카페랑 경복궁 2박3일', 3, PLACES, PROVINCES, getPlace, 'ko');
  assert.equal(result.source, 'fallback');
  assert.equal(result.days.length, 3);
  for (const day of result.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.ok(getPlace(stop.placeId));
    }
  }
});

test('buildRouteShareUrl and extractRouteCodeFromHash round-trip cleanly', () => {
  const url = buildRouteShareUrl([{ id: 'day-1', stops: [{ placeId: 'sl-007', note: '' }] }], 'https://k-route.example/');
  assert.ok(url.includes('#route=KROUTE-'));
  const hash = url.slice(url.indexOf('#'));
  const code = extractRouteCodeFromHash(hash);
  assert.ok(code.startsWith('KROUTE-'));
});

test('generateSmartOfflineItinerary routes Hong Kong and Macau prompts exclusively within HK and MO catalogs', async () => {
  await ensureCountryLoaded('HK');
  await ensureCountryLoaded('MO');

  const hkResult = generateSmartOfflineItinerary('센트럴 소호 딤섬과 빅토리아 피크 2일', 2, ALL_PLACES, ALL_PROVINCES, getPlace, 'ko', 'HK');
  assert.equal(hkResult.days.length, 2);
  for (const day of hkResult.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.equal(getPlace(stop.placeId)?.countryCode, 'HK');
    }
  }

  const moResult = generateSmartOfflineItinerary('Ruins of St. Paul and Taipa Village 2d', 2, ALL_PLACES, ALL_PROVINCES, getPlace, 'en', 'MO');
  assert.equal(moResult.days.length, 2);
  for (const day of moResult.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.equal(getPlace(stop.placeId)?.countryCode, 'MO');
    }
  }

  await ensureCountryLoaded('TW');
  const twResult = generateSmartOfflineItinerary('타이베이 101 야시장과 지우펀 2일', 2, ALL_PLACES, ALL_PROVINCES, getPlace, 'ko', 'TW');
  assert.equal(twResult.days.length, 2);
  for (const day of twResult.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.equal(getPlace(stop.placeId)?.countryCode, 'TW');
    }
  }

  await ensureCountryLoaded('TH');
  const thResult = generateSmartOfflineItinerary('방콕 왕궁과 치앙마이 카페 2일', 2, ALL_PLACES, ALL_PROVINCES, getPlace, 'ko', 'TH');
  assert.equal(thResult.days.length, 2);
  for (const day of thResult.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.equal(getPlace(stop.placeId)?.countryCode, 'TH');
    }
  }

  await ensureCountryLoaded('VN');
  const vnResult = generateSmartOfflineItinerary('다낭 바나힐과 호이안 카페 2일', 2, ALL_PLACES, ALL_PROVINCES, getPlace, 'ko', 'VN');
  assert.equal(vnResult.days.length, 2);
  for (const day of vnResult.days) {
    assert.ok(day.stops.length >= 2);
    for (const stop of day.stops) {
      assert.equal(getPlace(stop.placeId)?.countryCode, 'VN');
    }
  }
});
