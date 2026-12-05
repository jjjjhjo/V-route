import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import {
  ALL_PLACES,
  ALL_PROVINCES,
  RUSSIA_PLACES,
  RUSSIA_PROVINCES,
  getPlace,
} from './masterData.ts';
import { RUSSIA_GUIDE_BY_LANG } from './countryGuides.ts';
import { isRussiaCulinaryOrCafePlace } from './russiaPlaces.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { generateSmartOfflineItinerary } from '../utils/aiPlanner.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';
import { searchGlobalMultilingual } from '../utils/multilingualSearch.ts';

test('Russia catalog contains exactly 4 regions and 80 places with valid coordinates and localized detail fields', async () => {
  await ensureCountryLoaded('RU');
  assert.equal(RUSSIA_PROVINCES.length, 4);
  assert.equal(RUSSIA_PLACES.length, 80);
  const regionCounts = new Map(RUSSIA_PROVINCES.map((region) => [region.id, RUSSIA_PLACES.filter((place) => place.city === region.id).length]));
  assert.equal(regionCounts.get('RU_MOSCOW'), 25);
  assert.equal(regionCounts.get('RU_SPB'), 25);
  assert.equal(regionCounts.get('RU_IRKUTSK'), 15);
  assert.equal(regionCounts.get('RU_VLADIVOSTOK'), 15);

  const culinaryCount = RUSSIA_PLACES.filter((p) => isRussiaCulinaryOrCafePlace(p)).length;
  assert.ok(culinaryCount >= 18, `Expected food and cafe coverage across Russia, got ${culinaryCount}`);

  const seenIds = new Set<string>();
  const langs = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;

  for (const place of RUSSIA_PLACES) {
    assert.ok(!seenIds.has(place.id), `Duplicate RU place ID: ${place.id}`);
    seenIds.add(place.id);

    assert.ok(Number.isFinite(place.lat) && Number.isFinite(place.lng));
    assert.ok(place.lat !== 0 && place.lng !== 0, `${place.id} has zero coordinates`);
    assert.ok(place.lat >= 42 && place.lat <= 70, `${place.id} lat out of Russia bounds: ${place.lat}`);
    assert.ok(place.lng >= 28 && place.lng <= 135, `${place.id} lng out of Russia bounds: ${place.lng}`);
    assert.ok(place.nameKo.trim().length > 0);
    assert.ok(!/[\/,|·]/.test(place.nameKo), `${place.id} nameKo contains compound separator: ${place.nameKo}`);
    assert.ok(place.nameEn.trim().length > 0);

    for (const l of langs) {
      assert.ok(place.name?.[l]?.trim(), `${place.id} missing name.${l}`);
      assert.ok(place.category?.[l]?.trim(), `${place.id} missing category.${l}`);
      assert.ok(place.highlight?.[l]?.trim(), `${place.id} missing highlight.${l}`);
      assert.ok(place.description?.[l]?.trim(), `${place.id} missing description.${l}`);
      assert.ok(place.highlights?.[l]?.trim(), `${place.id} missing highlights.${l}`);
      assert.ok(place.access?.[l]?.trim(), `${place.id} missing access.${l}`);
      const localTipText = typeof place.localTip === 'string' ? place.localTip : place.localTip?.[l];
      assert.ok(localTipText?.trim(), `${place.id} missing localTip.${l}`);
    }

    assert.ok(getPlace(place.id), `getPlace(${place.id}) failed`);
  }
});

test('Russia multilingual search, AI offline planner, curated routes, and simplified Travel Tips resolve cleanly across 6 languages', async () => {
  await ensureCountryLoaded('RU');

  const ruHit = searchGlobalMultilingual('예르미타시', ALL_PLACES, ALL_PROVINCES, 'ko');
  assert.ok(ruHit.places.some((p) => p.place.city === 'RU_SPB'));

  const baikalHit = searchGlobalMultilingual('Ольхон', ALL_PLACES, ALL_PROVINCES, 'en');
  assert.ok(baikalHit.places.some((p) => p.place.city === 'RU_IRKUTSK'));

  const moscowPlan = generateSmartOfflineItinerary(
    '모스크바 크렘린 맛집 2일',
    2,
    ALL_PLACES,
    ALL_PROVINCES,
    getPlace,
    'ko',
    'RU'
  );
  assert.equal(moscowPlan.days.length, 2);
  assert.ok(
    moscowPlan.days
      .flatMap((d) => d.stops)
      .every((s) => getPlace(s.placeId)?.city.startsWith('RU_'))
  );

  const ruCurated = CURATED_ROUTES.filter((r) => r.countryCode === 'RU');
  assert.equal(ruCurated.length, 8);
  for (const route of ruCurated) {
    for (const day of route.days) {
      for (const id of day.placeIds) {
        assert.ok(getPlace(id), `Curated route ${route.id} has unknown stop ${id}`);
      }
    }
  }

  assert.equal(RUSSIA_GUIDE_BY_LANG.ko.title, '여행 팁');
  assert.equal(RUSSIA_GUIDE_BY_LANG.en.title, 'Travel Tips');
  assert.equal(RUSSIA_GUIDE_BY_LANG.ja.title, '旅行のヒント');
  assert.equal(RUSSIA_GUIDE_BY_LANG.es.title, 'Consejos de viaje');
  assert.equal(RUSSIA_GUIDE_BY_LANG.zh.title, '旅行贴士');
  assert.equal(RUSSIA_GUIDE_BY_LANG.ru.title, 'Советы путешественникам');

  for (const l of ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const) {
    assert.equal(RUSSIA_GUIDE_BY_LANG[l].items.length, 4);
  }
});

test('Russia places generate Yandex Maps and localized review URLs', async () => {
  await ensureCountryLoaded('RU');
  const kremlin = getPlace('ru-msk-01')!;
  assert.ok(kremlin);

  const yandexUrl = buildExternalMapUrl('yandex', kremlin, 'ru');
  assert.equal(yandexUrl, `https://yandex.com/maps/?pt=${kremlin.lng},${kremlin.lat}&z=16&l=map`);

  const blogUrl = buildExternalSocialUrl('naverBlog', kremlin, 'ko');
  assert.ok(blogUrl.startsWith('https://search.naver.com/search.naver?where=blog&query='));
  assert.ok(blogUrl.includes(encodeURIComponent('후기')));

  const foreignReviewUrl = buildExternalSocialUrl('googleYandexReview', kremlin, 'en');
  assert.equal(
    foreignReviewUrl,
    `https://www.google.com/search?q=${encodeURIComponent(`${kremlin.nameEn} ${kremlin.cityEn} review yandex maps`)}`
  );
});

