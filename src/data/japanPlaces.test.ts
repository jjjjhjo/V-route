import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ensureCountryLoaded } from './countryRegistry.ts';
import {
  ALL_PLACES,
  ALL_PROVINCES,
  getPlace,
  getPlacesByCountry,
  getProvincesByCountry,
} from './masterData.ts';
import { JAPAN_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { JAPAN_PROVINCE_SHAPES } from './japanGeo.ts';
import { generateSmartOfflineItinerary } from '../utils/aiPlanner.ts';
import { buildExternalMapUrl, buildExternalSocialUrl, getOverviewProvincePins } from '../utils/mapGeometry.ts';
import { searchGlobalMultilingual } from '../utils/multilingualSearch.ts';

const ALL_LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_REGION_IDS = [
  'JP_TOKYO',
  'JP_OSAKA',
  'JP_KYOTO',
  'JP_FUKUOKA',
  'JP_HOKKAIDO',
] as const;

test('Japan catalog contains 5 regions and 112 validated places across 6 languages', async () => {
  await ensureCountryLoaded('JP');
  const jpProvinces = getProvincesByCountry('JP');
  const jpPlaces = getPlacesByCountry('JP');

  assert.equal(jpProvinces.length, 5);
  assert.equal(jpPlaces.length, 112);

  for (const regionId of EXPECTED_REGION_IDS) {
    assert.ok(jpProvinces.some((p) => p.id === regionId), `Missing region ${regionId}`);
    assert.ok(JAPAN_PROVINCE_SHAPES[regionId], `Missing SVG vector shape for ${regionId}`);
    const regionPlaces = jpPlaces.filter((p) => p.city === regionId);
    const expectedCount = regionId === 'JP_TOKYO' ? 32 : 20;
    assert.equal(regionPlaces.length, expectedCount, `Expected ${expectedCount} places in ${regionId}, got ${regionPlaces.length}`);
  }

  const seenIds = new Set<string>();
  let cafeCount = 0;
  for (const place of jpPlaces) {
    assert.ok(!seenIds.has(place.id), `Duplicate JP place ID: ${place.id}`);
    seenIds.add(place.id);
    assert.equal(place.countryCode, 'JP');
    assert.ok(Number.isFinite(place.lat) && Number.isFinite(place.lng));
    assert.ok(place.lat >= 30 && place.lat <= 46, `${place.id} lat out of Japan range: ${place.lat}`);
    assert.ok(place.lng >= 129 && place.lng <= 146, `${place.id} lng out of Japan range: ${place.lng}`);
    assert.ok((place.wikiTitle ?? '').trim().length > 0, `${place.id} missing wikiTitle`);
    assert.ok(place.hours.trim().length > 0, `${place.id} missing hours`);
    assert.ok(place.price.trim().length > 0, `${place.id} missing price`);

    if (place.category.en.includes('Cafe') || place.category.ko.includes('카페')) {
      cafeCount += 1;
    }

    for (const lang of ALL_LANGS) {
      assert.ok(place.name[lang]?.trim(), `${place.id} missing name.${lang}`);
      assert.ok(place.category[lang]?.trim(), `${place.id} missing category.${lang}`);
      assert.ok(place.highlight[lang]?.trim(), `${place.id} missing highlight.${lang}`);
      assert.ok(place.description?.[lang]?.trim(), `${place.id} missing description.${lang}`);
      assert.ok(place.highlights?.[lang]?.trim(), `${place.id} missing highlights.${lang}`);
      assert.ok(place.access?.[lang]?.trim(), `${place.id} missing access.${lang}`);
      const localTipText = typeof place.localTip === 'string' ? place.localTip : place.localTip?.[lang];
      assert.ok(localTipText?.trim(), `${place.id} missing localTip.${lang}`);
    }

    assert.ok(getPlace(place.id), `getPlace(${place.id}) failed`);
  }

  assert.ok(cafeCount >= 15, `Expected expanded cafe spots in JP catalog, got ${cafeCount}`);

  const overviewPins = getOverviewProvincePins(jpProvinces, { minLon: 129.3, maxLon: 145.9, minLat: 30.8, maxLat: 45.6 }, { width: 380, height: 400 });
  assert.equal(overviewPins.length, 5, 'Japan overview map must expose all five region pins');
  for (const id of EXPECTED_REGION_IDS) {
    assert.ok(overviewPins.some((pin) => pin.province.id === id), `Japan overview pin missing ${id}`);
    assert.ok(JAPAN_PROVINCE_SHAPES[id].polygons.length > 0, `Japan city map shape missing ${id}`);
  }
});

test('Japan guide uses simplified Travel Tips title across 6 languages and includes Nov 1, 2026 tax-free overhaul', () => {
  assert.equal(JAPAN_GUIDE_BY_LANG.ko.title, '여행 팁');
  assert.equal(JAPAN_GUIDE_BY_LANG.en.title, 'Travel Tips');
  assert.equal(JAPAN_GUIDE_BY_LANG.ja.title, '旅行のヒント');
  assert.equal(JAPAN_GUIDE_BY_LANG.es.title, 'Consejos de viaje');
  assert.equal(JAPAN_GUIDE_BY_LANG.zh.title, '旅行贴士');
  assert.equal(JAPAN_GUIDE_BY_LANG.ru.title, 'Советы путешественникам');

  for (const lang of ALL_LANGS) {
    assert.equal(JAPAN_GUIDE_BY_LANG[lang].items.length, 4);
    const fullText = JSON.stringify(JAPAN_GUIDE_BY_LANG[lang]);
    assert.ok(fullText.includes('2026'), `${lang} guide missing 2026 tax-free update`);
  }

  assert.ok(JAPAN_GUIDE_BY_LANG.ko.items[0].body.includes('2026년 11월 1일'));
  assert.ok(JAPAN_GUIDE_BY_LANG.en.items[0].body.includes('November 1, 2026'));
  assert.ok(JAPAN_GUIDE_BY_LANG.ja.items[0].body.includes('2026年11月1日'));
});

test('Japan AI planner, search, curated routes, and Apple/Google/Blog review URLs work cleanly', async () => {
  await ensureCountryLoaded('JP');

  const tokyoHit = searchGlobalMultilingual('시부야', ALL_PLACES, ALL_PROVINCES, 'ko');
  assert.ok(tokyoHit.places.some((p) => p.place.city === 'JP_TOKYO'));

  const tokyoPlan = generateSmartOfflineItinerary(
    '도쿄 시부야 아사쿠사 카페 2일',
    2,
    ALL_PLACES,
    ALL_PROVINCES,
    getPlace,
    'ko',
    'JP'
  );
  assert.equal(tokyoPlan.days.length, 2);
  assert.ok(
    tokyoPlan.days
      .flatMap((d) => d.stops)
      .every((s) => getPlace(s.placeId)?.city.startsWith('JP_'))
  );

  const jpCurated = CURATED_ROUTES.filter((r) => r.countryCode === 'JP');
  assert.equal(jpCurated.length, 8);
  for (const route of jpCurated) {
    for (const day of route.days) for (const id of day.placeIds) assert.ok(getPlace(id), `Curated Japan route ${route.id} references unknown ${id}`);
  }

  const fushimi = getPlace('jp-kyo-01')!;
  assert.ok(fushimi);
  assert.ok(buildExternalMapUrl('google', fushimi, 'en').includes('google.com/maps'));
  assert.ok(buildExternalMapUrl('apple', fushimi, 'ja').startsWith('https://maps.apple.com/?ll='));
  assert.ok(buildExternalMapUrl('osm', fushimi, 'en').includes('openstreetmap.org'));
  assert.ok(buildExternalSocialUrl('naverBlog', fushimi, 'ko').includes('search.naver.com/search.naver?where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', fushimi, 'en').includes('https://www.google.com/search?q='));
});

test('Standard 6-language Dokdo naming holds with zero banned alternative island labels across Japan modules', async () => {
  await ensureCountryLoaded('JP');
  const filesToAudit = [
    'src/data/countries/jpData.ts',
    'src/data/japanGeo.ts',
    'src/data/countryGuides.ts',
    'src/data/copy.ts',
    'src/data/curatedRoutes.ts',
    'src/components/ExploreOverview.tsx',
  ];
  const bannedPatterns = [/竹島/, /Takeshima/i, /Liancourt/i];

  for (const filePath of filesToAudit) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const pattern of bannedPatterns) {
      assert.equal(pattern.test(content), false, `Disallowed term ${pattern} found in ${filePath}`);
    }
  }

  const jpPlaces = getPlacesByCountry('JP');
  for (const place of jpPlaces) {
    const serialized = JSON.stringify(place);
    for (const pattern of bannedPatterns) {
      assert.equal(pattern.test(serialized), false, `Disallowed term ${pattern} found in ${place.id}`);
    }
  }
});

