import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySolarPhase,
  computeSkyLayerWeights,
  computeSolarPosition,
  computeTimeTransition,
  computeVisualSolarAltitude,
  formatMinutesHHMM,
  formatUtcOffset,
  getSkyRibbonGradient,
  getSkyThemeBucket,
  getTimezoneOffsetMinutes,
  getWindowCityById,
  getWindowCityForCountry,
  isPlaceRecommendedForAtmosphere,
  resolveCountrySkyTheme,
  WINDOW_COUNTRIES,
} from './aircraftWindowSolar.ts';
import type { PlaceItem } from '../types/kroute.ts';

test('WINDOW_COUNTRIES covers all 13 active countries and 77 provinces with valid timezones and coordinates', () => {
  assert.equal(WINDOW_COUNTRIES.length, 13);
  const totalCities = WINDOW_COUNTRIES.reduce((sum, c) => sum + c.cities.length, 0);
  assert.equal(totalCities, 77);

  for (const country of WINDOW_COUNTRIES) {
    const def = getWindowCityForCountry(country.code);
    assert.equal(def.cc, country.code);
    for (const city of country.cities) {
      assert.ok(city.lat >= -90 && city.lat <= 90);
      assert.ok(city.lng >= -180 && city.lng <= 180);
      assert.ok(city.defaultPlaces > 0);
      const offset = getTimezoneOffsetMinutes(city.tz, new Date('2026-06-01T12:00:00Z'));
      assert.ok(Number.isFinite(offset));
    }
  }
});

test('computeSolarPosition places Seoul midday above horizon and midnight well below horizon', () => {
  const seoul = getWindowCityById('SEOUL');
  const summerDate = new Date('2026-06-21T03:30:00Z'); // ~12:30 KST
  const noon = computeSolarPosition(summerDate, 12 * 60 + 30, seoul.lat, seoul.lng, 9 * 60);
  assert.ok(noon.alt > 65, `expected Seoul summer noon alt > 65, got ${noon.alt}`);
  assert.equal(classifySolarPhase(noon.alt, noon.ha), 'day');

  const midnight = computeSolarPosition(summerDate, 0, seoul.lat, seoul.lng, 9 * 60);
  assert.ok(midnight.alt < -15, `expected Seoul summer midnight alt < -15, got ${midnight.alt}`);
  assert.equal(classifySolarPhase(midnight.alt, midnight.ha), 'night');

  const noonWeights = computeSkyLayerWeights(noon, 12 * 60 + 30);
  assert.equal(noonWeights.day, 1);
  assert.equal(noonWeights.night, 0);

  const nightWeights = computeSkyLayerWeights(midnight, 0);
  assert.equal(nightWeights.night, 1);
  assert.equal(nightWeights.day, 0);
  assert.ok(nightWeights.moonOpacity > 0.8);
});

test('classifySolarPhase aligns 05-07 dawn, 08-16 day, 17-19 sunset, 20-04 night when localMinutes provided', () => {
  assert.equal(classifySolarPhase(14, 1.5, 18 * 60 + 10), 'sunset');
  assert.equal(classifySolarPhase(-2, -1.5, 5 * 60 + 30), 'dawn');
  assert.equal(classifySolarPhase(35, 0.1, 12 * 60), 'day');
  assert.equal(classifySolarPhase(1, 2.0, 20 * 60), 'night');
  assert.equal(classifySolarPhase(-15, 0, 3 * 60 + 45), 'night');

  assert.equal(getSkyThemeBucket('day'), 'day');
  assert.equal(getSkyThemeBucket('dawn'), 'twilight');
  assert.equal(getSkyThemeBucket('sunset'), 'twilight');
  assert.equal(getSkyThemeBucket('night'), 'night');

  const alt1810 = computeVisualSolarAltitude(15, 18 * 60 + 10);
  assert.ok(alt1810 >= -4 && alt1810 <= 6, `expected 18:10 visual alt in twilight range, got ${alt1810}`);
  const alt2200 = computeVisualSolarAltitude(-5, 22 * 60);
  assert.ok(alt2200 <= -10, `expected 22:00 visual alt <= -10, got ${alt2200}`);
  const alt1200 = computeVisualSolarAltitude(68, 12 * 60);
  assert.ok(alt1200 >= 60, `expected 12:00 visual alt >= 60, got ${alt1200}`);
});

test('computeTimeTransition chooses shortest wrap-around delta and soft duration >= 2800ms', () => {
  const same = computeTimeTransition(600, 600.2);
  assert.equal(same.deltaMinutes, 0);
  assert.equal(same.durationMs, 0);

  // Seoul 02:00 (120) -> Moscow 20:00 (1200) wraps backward -6 hours (-360m), not +18h
  const wrap = computeTimeTransition(120, 1200);
  assert.equal(wrap.deltaMinutes, -360);
  assert.ok(wrap.durationMs >= 2800 && wrap.durationMs <= 7800);
});

test('formatting helpers and sky ribbon produce valid outputs', () => {
  assert.equal(formatMinutesHHMM(0), '00:00');
  assert.equal(formatMinutesHHMM(1445), '00:05');
  assert.equal(formatMinutesHHMM(-60), '23:00');
  assert.equal(formatUtcOffset(540), 'UTC+9');
  assert.equal(formatUtcOffset(-300), 'UTC-5');
  assert.equal(formatUtcOffset(330), 'UTC+5:30');
  const grad = getSkyRibbonGradient(18);
  assert.ok(grad.startsWith('linear-gradient('));
});

test('resolveCountrySkyTheme and isPlaceRecommendedForAtmosphere classify time & weather recommendations', () => {
  // 2026-06-21T15:00:00Z => 00:00 KST (night in KR), 16:00 UTC / 17:00 CEST or similar in FR
  const krNight = resolveCountrySkyTheme('KR', new Date('2026-06-21T15:00:00Z'));
  assert.equal(krNight, 'night');

  const krDay = resolveCountrySkyTheme('KR', new Date('2026-06-21T03:00:00Z')); // 12:00 KST
  assert.equal(krDay, 'day');

  const basePlace = {
    id: 'test-1',
    provinceCode: 'SEOUL',
    cityKo: '서울',
    cityEn: 'Seoul',
    district: '종로',
    coordinates: [37.57, 126.98] as [number, number],
    durationMinutes: 60,
    rating: 4.8,
  } as unknown as PlaceItem;

  const nightTower: PlaceItem = {
    ...basePlace,
    name: { ko: '남산서울타워 야경', en: 'Namsan Seoul Tower Night View', ja: '', es: '', zh: '', ru: '' },
    category: { ko: '전망대', en: 'Observatory', ja: '', es: '', zh: '', ru: '' },
    highlight: { ko: '서울 야경 전망 명소', en: 'Panoramic skyline view', ja: '', es: '', zh: '', ru: '' },
  };
  const cozyCafe: PlaceItem = {
    ...basePlace,
    name: { ko: '온실 카페', en: 'Greenhouse Coffee', ja: '', es: '', zh: '', ru: '' },
    category: { ko: '카페', en: 'Cafe', ja: '', es: '', zh: '', ru: '' },
    highlight: { ko: '비 오는 날 따뜻한 커피', en: 'Warm indoor specialty coffee', ja: '', es: '', zh: '', ru: '' },
  };

  assert.equal(isPlaceRecommendedForAtmosphere(nightTower, 'night', 'clear'), true);
  assert.equal(isPlaceRecommendedForAtmosphere(cozyCafe, 'night', 'clear'), false);
  assert.equal(isPlaceRecommendedForAtmosphere(cozyCafe, 'day', 'rain'), true);
});

