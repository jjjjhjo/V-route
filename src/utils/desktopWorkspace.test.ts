import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureAllCountriesLoaded } from '../data/countryRegistry.ts';
import { CURATED_ROUTES } from '../data/curatedRoutes.ts';
import { getPlace } from '../data/masterData.ts';
import {
  computeCourseComparison,
  computeItineraryKpis,
  getDesktopPlaceCategoryKind,
  isStandalonePwa,
  isSupportedCountryCode,
  resolveSafeCountryCode,
  shouldUseDesktopWorkspace,
} from './desktopWorkspace.ts';

function mockWin(desktop: boolean, displayStandalone: boolean, iosStandalone = false) {
  return {
    matchMedia: (query: string) => ({
      matches:
        query === '(min-width: 1024px)'
          ? desktop
          : query === '(display-mode: standalone)'
            ? displayStandalone
            : false,
    }),
    navigator: { standalone: iosStandalone },
  };
}

test('shouldUseDesktopWorkspace enables 3-column layout only on desktop non-standalone browsers', () => {
  assert.equal(shouldUseDesktopWorkspace(mockWin(false, false)), false);
  assert.equal(shouldUseDesktopWorkspace(mockWin(true, false)), true);
  assert.equal(isStandalonePwa(mockWin(true, true)), true);
  assert.equal(shouldUseDesktopWorkspace(mockWin(true, true)), false);
  assert.equal(isStandalonePwa(mockWin(true, false, true)), true);
  assert.equal(shouldUseDesktopWorkspace(mockWin(true, false, true)), false);
});

test('country lock guard rejects unsupported countries and preserves all 13 active ones', () => {
  for (const code of ['KR', 'JP', 'RU', 'SG', 'HK', 'MO', 'TW', 'TH', 'VN', 'PH', 'AU', 'FR', 'IT']) {
    assert.equal(isSupportedCountryCode(code), true);
    assert.equal(resolveSafeCountryCode(code), code);
  }
  assert.equal(isSupportedCountryCode('BR'), false);
  assert.equal(isSupportedCountryCode('US'), false);
  assert.equal(resolveSafeCountryCode('BR'), 'KR');
  assert.equal(resolveSafeCountryCode(undefined), 'KR');
});

test('getDesktopPlaceCategoryKind partitions attractions, dining, and cafes cleanly', () => {
  assert.equal(
    getDesktopPlaceCategoryKind({
      category: {
        ko: '감성 카페',
        en: 'Specialty Cafe',
        ja: 'カフェ',
        es: 'Café',
        zh: '咖啡馆',
        ru: 'Кафе',
      },
    }),
    'CAFES'
  );
  assert.equal(
    getDesktopPlaceCategoryKind({
      category: {
        ko: '로컬 맛집',
        en: 'Local Restaurant',
        ja: 'グルメ',
        es: 'Restaurante',
        zh: '美食',
        ru: 'Ресторан',
      },
    }),
    'DINING'
  );
  assert.equal(
    getDesktopPlaceCategoryKind({
      category: {
        ko: '고궁 · 역사',
        en: 'Royal Palace',
        ja: '王宮',
        es: 'Palacio',
        zh: '宫殿',
        ru: 'Дворец',
      },
    }),
    'ATTRACTIONS'
  );
});

test('computeItineraryKpis and computeCourseComparison calculate real itinerary metrics', async () => {
  await ensureAllCountriesLoaded();
  const sampleCourse = CURATED_ROUTES[0];
  assert.ok(sampleCourse);

  const currentDays = [
    {
      id: 'day-1',
      stops: [
        { placeId: 'sl-007', note: '' },
        { placeId: 'sl-008', note: '' },
      ],
    },
  ];
  const kpis = computeItineraryKpis(currentDays, 0, getPlace);
  assert.equal(kpis.totalStops, 2);
  assert.equal(kpis.activeDayStops, 2);
  assert.equal(kpis.tripDays, 1);
  assert.ok(kpis.totalDistanceKm > 0);
  assert.ok(kpis.totalMinutes > 0);

  const comparison = computeCourseComparison(currentDays, 0, sampleCourse, getPlace);
  assert.equal(comparison.preview.tripDays, sampleCourse.days.length);
  assert.ok(comparison.preview.totalStops >= 2);
  assert.equal(
    comparison.stopDelta,
    comparison.preview.totalStops - comparison.current.totalStops
  );
});

test('COPY appTitle uses concise V.ROUTE titles across all 6 languages', async () => {
  const { COPY } = await import('../data/copy.ts');
  assert.equal(COPY.ko.appTitle, 'V.ROUTE - 여행루트');
  assert.equal(COPY.en.appTitle, 'V.ROUTE - Travel Route');
  assert.equal(COPY.ja.appTitle, 'V.ROUTE - 旅行ルート');
  assert.equal(COPY.es.appTitle, 'V.ROUTE - Ruta de Viaje');
  assert.equal(COPY.zh.appTitle, 'V.ROUTE - 旅行路线');
  assert.equal(COPY.ru.appTitle, 'V.ROUTE - Маршрут путешествия');
});

