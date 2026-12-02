import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_PLACES,
  ALL_PROVINCES,
  RUSSIA_PLACES,
  RUSSIA_PROVINCES,
  getPlace,
} from './masterData.ts';
import {
  RUSSIA_GUIDE_BY_LANG,
  isRussiaCulinaryOrCafePlace,
} from './russiaPlaces.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { generateSmartOfflineItinerary } from '../utils/aiPlanner.ts';
import { searchGlobalMultilingual } from '../utils/multilingualSearch.ts';

test('Russia catalog contains exactly 4 regions and 60 places (42 attractions + 18 culinary/cafes) with valid coordinates', () => {
  assert.equal(RUSSIA_PROVINCES.length, 4);
  assert.equal(RUSSIA_PLACES.length, 60);

  const culinaryCount = RUSSIA_PLACES.filter((p) => isRussiaCulinaryOrCafePlace(p)).length;
  const attractionCount = RUSSIA_PLACES.length - culinaryCount;
  assert.equal(culinaryCount, 18);
  assert.equal(attractionCount, 42);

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
    }

    assert.ok(getPlace(place.id), `getPlace(${place.id}) failed`);
  }
});

test('Russia multilingual search, AI offline planner, curated routes, and 2026 travel guide resolve cleanly across 6 languages', () => {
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
  assert.equal(ruCurated.length, 4);
  for (const route of ruCurated) {
    for (const day of route.days) {
      for (const id of day.placeIds) {
        assert.ok(getPlace(id), `Curated route ${route.id} has unknown stop ${id}`);
      }
    }
  }

  for (const l of ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const) {
    assert.equal(RUSSIA_GUIDE_BY_LANG[l].items.length, 4);
  }
});

test('Zero prohibited Russian commercial map provider references exist anywhere in src/ or api/', () => {
  const dirs = ['src', 'api'];
  const matches: string[] = [];

  const scan = (dirPath: string) => {
    if (!fs.existsSync(dirPath)) return;
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        scan(full);
      } else if (/\.(ts|tsx|css|json)$/i.test(entry.name) && !entry.name.endsWith('russiaPlaces.test.ts')) {
        const content = fs.readFileSync(full, 'utf8');
        if (/yandex/i.test(content)) {
          matches.push(full);
        }
      }
    }
  };

  for (const d of dirs) scan(d);
  assert.deepEqual(matches, [], `Forbidden reference found in: ${matches.join(', ')}`);
});
