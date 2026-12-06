import test from 'node:test';
import assert from 'node:assert/strict';
import { PHILIPPINES_PROVINCE_BUNDLES, PHILIPPINES_PLACES } from './countries/phData.ts';

 test('Philippines catalog contains five regions and 100 places with globally unique IDs', () => {
  assert.equal(PHILIPPINES_PROVINCE_BUNDLES.length, 5);
  assert.equal(PHILIPPINES_PLACES.length, 100);

  const provinceIds = PHILIPPINES_PROVINCE_BUNDLES.map((bundle) => bundle.province.id);
  assert.equal(new Set(provinceIds).size, provinceIds.length, 'Philippines province IDs must be unique');

  const ids = PHILIPPINES_PLACES.map((place) => place.id);
  assert.equal(new Set(ids).size, ids.length, 'Philippines place IDs must be unique');

  for (const bundle of PHILIPPINES_PROVINCE_BUNDLES) {
    assert.equal(bundle.places.length, 20, `${bundle.province.id} should contain 20 places`);
    for (const place of bundle.places) {
      assert.equal(place.provinceCode, bundle.province.id);
      assert.equal(place.countryCode, 'PH');
      assert.ok(bundle.province.hubs.some((hub) => hub.id === place.cityCode), `${place.id} has an unknown hub`);
      assert.ok(Number.isFinite(place.lat) && place.lat >= -90 && place.lat <= 90, `${place.id} has invalid latitude`);
      assert.ok(Number.isFinite(place.lng) && place.lng >= -180 && place.lng <= 180, `${place.id} has invalid longitude`);
      for (const lang of ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const) {
        assert.ok(place.name[lang]?.trim(), `${place.id} is missing localized name: ${lang}`);
        assert.ok(place.description[lang]?.trim(), `${place.id} is missing localized description: ${lang}`);
        assert.ok(place.category[lang]?.trim(), `${place.id} is missing localized category: ${lang}`);
        assert.ok(place.highlight[lang]?.trim(), `${place.id} is missing localized highlight: ${lang}`);
      }
    }
  }
});
