import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_COUNTRY_CODES,
  COUNTRY_REGISTRY,
  getCountryRegistryEntry,
} from './countryRegistry.ts';
import {
  getCountryCodeForPlace,
  getCountryCodeForProvince,
  getPlacesByCountry,
  getProvincesByCountry,
} from './masterData.ts';

test('country registry exposes active KR/RU catalogs and an empty Japan coming-soon entry', () => {
  assert.equal(COUNTRY_REGISTRY.KR.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.KR.provinces.length, 17);
  assert.ok(COUNTRY_REGISTRY.KR.places.length > 0);

  assert.equal(COUNTRY_REGISTRY.RU.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.RU.provinces.length, 4);
  assert.equal(COUNTRY_REGISTRY.RU.places.length, 60);

  assert.equal(COUNTRY_REGISTRY.JP.availability, 'coming-soon');
  assert.equal(COUNTRY_REGISTRY.JP.defaultProvinceId, null);
  assert.deepEqual(getProvincesByCountry('JP'), []);
  assert.deepEqual(getPlacesByCountry('JP'), []);
  assert.deepEqual(ACTIVE_COUNTRY_CODES, ['KR', 'RU']);
  assert.equal(getCountryRegistryEntry('JP').code, 'JP');
});

test('country lookups are registry-backed and never map unknown Japan IDs to Korean province IDs', () => {
  assert.equal(getCountryCodeForProvince('SEOUL'), 'KR');
  assert.equal(getCountryCodeForProvince('RU_MOSCOW'), 'RU');
  assert.equal(getCountryCodeForProvince('JP_TOKYO'), 'JP');
  assert.equal(getCountryCodeForPlace({ countryCode: 'RU', provinceCode: 'RU_MOSCOW' }), 'RU');
  assert.equal(getCountryCodeForPlace({ countryCode: 'JP', provinceCode: 'JP_TOKYO' }), 'JP');
});
