import test from 'node:test';
import assert from 'node:assert/strict';
import { PHILIPPINES_PROVINCE_BUNDLES, PHILIPPINES_PLACES } from './countries/phData.ts';

 test('Philippines catalog contains five regions and 100 places with globally unique IDs', () => {
  assert.equal(PHILIPPINES_PROVINCE_BUNDLES.length, 5);
  assert.equal(PHILIPPINES_PLACES.length, 100);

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
      assert.ok(place.name.ko.trim() && place.name.en.trim(), `${place.id} is missing localized names`);
      assert.ok(place.description.ko.trim() && place.description.en.trim(), `${place.id} is missing localized descriptions`);
    }
  }
});
