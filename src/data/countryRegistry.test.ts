import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_COUNTRY_CODES,
  COUNTRY_REGISTRY,
  ensureAllCountriesLoaded,
  ensureCountryLoaded,
  getCountryRegistryEntry,
} from './countryRegistry.ts';
import {
  getCountryCodeForPlace,
  getCountryCodeForProvince,
  getPlacesByCountry,
  getProvincesByCountry,
} from './masterData.ts';

test('country registry exposes active KR, JP, RU, and SG dynamic catalogs', async () => {
  await ensureAllCountriesLoaded();

  assert.equal(COUNTRY_REGISTRY.KR.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.KR.provinces.length, 17);
  assert.ok(COUNTRY_REGISTRY.KR.places.length > 0);

  assert.equal(COUNTRY_REGISTRY.JP.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.JP.defaultProvinceId, 'JP_TOKYO');
  assert.equal(getProvincesByCountry('JP').length, 5);
  assert.equal(getPlacesByCountry('JP').length, 112);

  assert.equal(COUNTRY_REGISTRY.RU.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.RU.provinces.length, 4);
  assert.equal(COUNTRY_REGISTRY.RU.places.length, 80);

  assert.equal(COUNTRY_REGISTRY.SG.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.SG.defaultProvinceId, 'SG_MARINA');
  assert.equal(COUNTRY_REGISTRY.SG.provinces.length, 6);
  assert.equal(COUNTRY_REGISTRY.SG.places.length, 100);

  assert.deepEqual(ACTIVE_COUNTRY_CODES, ['KR', 'JP', 'RU', 'SG']);
  assert.equal(getCountryRegistryEntry('JP').code, 'JP');

  const reloadedJp = await ensureCountryLoaded('JP');
  assert.equal(reloadedJp.places.length, 112);
  const reloadedSg = await ensureCountryLoaded('SG');
  assert.equal(reloadedSg.places.length, 100);
});

test('country lookups map KR, JP, RU, and SG IDs to exact country codes', () => {
  assert.equal(getCountryCodeForProvince('SEOUL'), 'KR');
  assert.equal(getCountryCodeForProvince('RU_MOSCOW'), 'RU');
  assert.equal(getCountryCodeForProvince('JP_TOKYO'), 'JP');
  assert.equal(getCountryCodeForProvince('SG_MARINA'), 'SG');
  assert.equal(getCountryCodeForPlace({ countryCode: 'RU', provinceCode: 'RU_MOSCOW' }), 'RU');
  assert.equal(getCountryCodeForPlace({ countryCode: 'JP', provinceCode: 'JP_TOKYO' }), 'JP');
  assert.equal(getCountryCodeForPlace({ countryCode: 'SG', provinceCode: 'SG_MARINA' }), 'SG');
});

