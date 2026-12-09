import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_COUNTRY_CODES,
  CONTINENT_COUNTRY_ORDER,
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

test('country registry exposes active KR, JP, RU, SG, HK, MO, TW, TH, VN, and PH dynamic catalogs', async () => {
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

  assert.equal(COUNTRY_REGISTRY.HK.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.HK.defaultProvinceId, 'HK_CENTRAL');
  assert.equal(COUNTRY_REGISTRY.HK.provinces.length, 6);
  assert.equal(COUNTRY_REGISTRY.HK.places.length, 120);

  assert.equal(COUNTRY_REGISTRY.MO.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.MO.defaultProvinceId, 'MO_OLDTOWN');
  assert.equal(COUNTRY_REGISTRY.MO.provinces.length, 4);
  assert.equal(COUNTRY_REGISTRY.MO.places.length, 80);

  assert.equal(COUNTRY_REGISTRY.TW.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.TW.defaultProvinceId, 'TW_TAIPEI');
  assert.equal(COUNTRY_REGISTRY.TW.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.TW.places.length, 100);

  assert.equal(COUNTRY_REGISTRY.TH.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.TH.defaultProvinceId, 'TH_BANGKOK');
  assert.equal(COUNTRY_REGISTRY.TH.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.TH.places.length, 100);

  assert.equal(COUNTRY_REGISTRY.VN.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.VN.defaultProvinceId, 'VN_DANANG');
  assert.equal(COUNTRY_REGISTRY.VN.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.VN.places.length, 100);
  assert.equal(COUNTRY_REGISTRY.PH.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.PH.defaultProvinceId, 'PH_CEBU');
  assert.equal(COUNTRY_REGISTRY.PH.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.PH.places.length, 100);

  assert.equal(COUNTRY_REGISTRY.AU.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.AU.defaultProvinceId, 'AU_SYDNEY');
  assert.equal(COUNTRY_REGISTRY.AU.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.AU.places.length, 50);

  assert.equal(COUNTRY_REGISTRY.FR.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.FR.defaultProvinceId, 'FR_PARIS');
  assert.equal(COUNTRY_REGISTRY.FR.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.FR.places.length, 50);

  assert.equal(COUNTRY_REGISTRY.IT.availability, 'active');
  assert.equal(COUNTRY_REGISTRY.IT.defaultProvinceId, 'IT_ROME');
  assert.equal(COUNTRY_REGISTRY.IT.provinces.length, 5);
  assert.equal(COUNTRY_REGISTRY.IT.places.length, 50);

  assert.deepEqual(ACTIVE_COUNTRY_CODES, ['KR', 'JP', 'RU', 'SG', 'HK', 'MO', 'TW', 'TH', 'VN', 'PH', 'AU', 'FR', 'IT']);
  assert.deepEqual(CONTINENT_COUNTRY_ORDER, {
    EAST_ASIA: ['KR', 'JP', 'TW', 'HK', 'MO'],
    SOUTHEAST_ASIA: ['SG', 'TH', 'VN', 'PH'],
    EURASIA_EUROPE: ['FR', 'IT', 'RU'],
    OCEANIA: ['AU'],
  });
  assert.equal(getCountryRegistryEntry('JP').code, 'JP');
  assert.equal(getCountryRegistryEntry('HK').code, 'HK');
  assert.equal(getCountryRegistryEntry('MO').code, 'MO');
  assert.equal(getCountryRegistryEntry('TW').code, 'TW');
  assert.equal(getCountryRegistryEntry('TH').code, 'TH');
  assert.equal(getCountryRegistryEntry('VN').code, 'VN');
  assert.equal(getCountryRegistryEntry('AU').code, 'AU');
  assert.equal(getCountryRegistryEntry('FR').code, 'FR');
  assert.equal(getCountryRegistryEntry('IT').code, 'IT');

  const reloadedJp = await ensureCountryLoaded('JP');
  assert.equal(reloadedJp.places.length, 112);
  const reloadedSg = await ensureCountryLoaded('SG');
  assert.equal(reloadedSg.places.length, 100);
  const reloadedHk = await ensureCountryLoaded('HK');
  assert.equal(reloadedHk.places.length, 120);
  const reloadedMo = await ensureCountryLoaded('MO');
  assert.equal(reloadedMo.places.length, 80);
  const reloadedTw = await ensureCountryLoaded('TW');
  assert.equal(reloadedTw.places.length, 100);
  const reloadedTh = await ensureCountryLoaded('TH');
  assert.equal(reloadedTh.places.length, 100);
  const reloadedVn = await ensureCountryLoaded('VN');
  assert.equal(reloadedVn.places.length, 100);
  const reloadedPh = await ensureCountryLoaded('PH');
  assert.equal(reloadedPh.places.length, 100);
  const reloadedAu = await ensureCountryLoaded('AU');
  assert.equal(reloadedAu.places.length, 50);
  const reloadedFr = await ensureCountryLoaded('FR');
  assert.equal(reloadedFr.places.length, 50);
  const reloadedIt = await ensureCountryLoaded('IT');
  assert.equal(reloadedIt.places.length, 50);
});

test('country lookups map KR, JP, RU, SG, HK, MO, TW, TH, VN, PH, AU, FR, and IT IDs to exact country codes', () => {
  assert.equal(getCountryCodeForProvince('SEOUL'), 'KR');
  assert.equal(getCountryCodeForProvince('RU_MOSCOW'), 'RU');
  assert.equal(getCountryCodeForProvince('JP_TOKYO'), 'JP');
  assert.equal(getCountryCodeForProvince('SG_MARINA'), 'SG');
  assert.equal(getCountryCodeForProvince('HK_CENTRAL'), 'HK');
  assert.equal(getCountryCodeForProvince('MO_OLDTOWN'), 'MO');
  assert.equal(getCountryCodeForProvince('TW_TAIPEI'), 'TW');
  assert.equal(getCountryCodeForProvince('TH_BANGKOK'), 'TH');
  assert.equal(getCountryCodeForProvince('VN_DANANG'), 'VN');
  assert.equal(getCountryCodeForProvince('PH_CEBU'), 'PH');
  assert.equal(getCountryCodeForProvince('AU_SYDNEY'), 'AU');
  assert.equal(getCountryCodeForProvince('FR_PARIS'), 'FR');
  assert.equal(getCountryCodeForProvince('IT_ROME'), 'IT');
  assert.equal(getCountryCodeForPlace({ countryCode: 'RU', provinceCode: 'RU_MOSCOW' }), 'RU');
  assert.equal(getCountryCodeForPlace({ countryCode: 'JP', provinceCode: 'JP_TOKYO' }), 'JP');
  assert.equal(getCountryCodeForPlace({ countryCode: 'SG', provinceCode: 'SG_MARINA' }), 'SG');
  assert.equal(getCountryCodeForPlace({ countryCode: 'HK', provinceCode: 'HK_CENTRAL' }), 'HK');
  assert.equal(getCountryCodeForPlace({ countryCode: 'MO', provinceCode: 'MO_OLDTOWN' }), 'MO');
  assert.equal(getCountryCodeForPlace({ countryCode: 'TW', provinceCode: 'TW_TAIPEI' }), 'TW');
  assert.equal(getCountryCodeForPlace({ countryCode: 'TH', provinceCode: 'TH_BANGKOK' }), 'TH');
  assert.equal(getCountryCodeForPlace({ countryCode: 'VN', provinceCode: 'VN_DANANG' }), 'VN');
  assert.equal(getCountryCodeForPlace({ countryCode: 'PH', provinceCode: 'PH_CEBU' }), 'PH');
  assert.equal(getCountryCodeForPlace({ countryCode: 'AU', provinceCode: 'AU_SYDNEY' }), 'AU');
  assert.equal(getCountryCodeForPlace({ countryCode: 'FR', provinceCode: 'FR_PARIS' }), 'FR');
  assert.equal(getCountryCodeForPlace({ countryCode: 'IT', provinceCode: 'IT_ROME' }), 'IT');
});

