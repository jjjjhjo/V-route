import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureAllCountriesLoaded } from './countryRegistry.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { getPlace } from './masterData.ts';
import type { LanguageCode } from '../types/kroute.ts';

const ALL_LANGS: LanguageCode[] = ['ko', 'en', 'ja', 'es', 'zh', 'ru'];

test('CURATED_ROUTES defines 78 complete multi-language courses (16 KR + 8 JP + 8 RU + 8 SG + 8 HK + 6 MO + 6 TW + 4 TH + 4 VN + 4 PH + 2 AU + 2 FR + 2 IT) with valid place ids', async () => {
  await ensureAllCountriesLoaded();
  assert.equal(CURATED_ROUTES.length, 78);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'JP').length, 8);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'RU').length, 8);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'SG').length, 8);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'HK').length, 8);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'MO').length, 6);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'TW').length, 6);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'TH').length, 4);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'VN').length, 4);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'PH').length, 4);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'AU').length, 2);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'FR').length, 2);
  assert.equal(CURATED_ROUTES.filter((r) => r.countryCode === 'IT').length, 2);

  const ids = new Set<string>();
  for (const route of CURATED_ROUTES) {
    assert.ok(!ids.has(route.id), `Duplicate curated route id: ${route.id}`);
    ids.add(route.id);
    assert.ok(route.days.length >= 1, `${route.id} must have at least 1 day`);

    for (const lang of ALL_LANGS) {
      assert.ok(route.regionLabel[lang].trim().length > 0, `${route.id} missing regionLabel.${lang}`);
      assert.ok(route.durationLabel[lang].trim().length > 0, `${route.id} missing durationLabel.${lang}`);
      assert.ok(route.title[lang].trim().length > 0, `${route.id} missing title.${lang}`);
      assert.ok(route.subtitle[lang].trim().length > 0, `${route.id} missing subtitle.${lang}`);
    }

    for (const day of route.days) {
      assert.ok(day.placeIds.length >= 2, `${route.id} day must have >= 2 stops`);
      for (const placeId of day.placeIds) {
        const place = getPlace(placeId);
        assert.ok(place, `${route.id} references unknown placeId "${placeId}"`);
      }
    }
  }
});

