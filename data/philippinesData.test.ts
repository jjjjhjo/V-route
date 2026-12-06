import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getCountryCodeForPlace } from './masterData.ts';
import { SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES } from './searchIndex.ts';
import { searchGlobalIndex } from '../utils/multilingualSearch.ts';

const EXPECTED_PROVINCES = ['PH_CEBU', 'PH_BOHOL', 'PH_MANILA', 'PH_BORACAY', 'PH_PALAWAN'];

test('Philippines catalog has five region bundles and 100 globally unique place IDs', async () => {
  const philippines = await ensureCountryLoaded('PH');
  assert.deepEqual(philippines.provinces.map((province) => province.id), EXPECTED_PROVINCES);
  assert.equal(philippines.places.length, 100);
  assert.equal(new Set(philippines.places.map((place) => place.id)).size, philippines.places.length);
  assert.ok(philippines.places.every((place) => /^ph-(ceb|boh|mnl|bor|plw)-\d{2}$/.test(place.id)));
});

test('Philippines place records have valid country, province, coordinates, and localized names', async () => {
  const philippines = await ensureCountryLoaded('PH');
  const provinceIds = new Set(philippines.provinces.map((province) => province.id));

  for (const place of philippines.places) {
    assert.equal(getCountryCodeForPlace(place), 'PH', `${place.id} should resolve to PH`);
    assert.ok(provinceIds.has(place.provinceCode), `${place.id} references a known region`);
    assert.ok(Number.isFinite(place.lat) && place.lat >= 4.5 && place.lat <= 21.5, `${place.id} latitude is within Philippines bounds`);
    assert.ok(Number.isFinite(place.lng) && place.lng >= 116.5 && place.lng <= 127.0, `${place.id} longitude is within Philippines bounds`);
    for (const language of ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const) {
      assert.ok(place.name[language]?.trim(), `${place.id} has ${language} name`);
    }
  }
});

// Detect collisions against every active country, not only within the PH bundle.
test('Philippines place IDs do not collide with any other active country catalog', async () => {
  const { ensureAllCountriesLoaded, COUNTRY_REGISTRY } = await import('./countryRegistry.ts');
  await ensureAllCountriesLoaded();
  const seen = new Map<string, string>();
  for (const country of Object.values(COUNTRY_REGISTRY)) {
    for (const place of country.places) {
      const owner = seen.get(place.id);
      assert.equal(owner, undefined, `duplicate place ID ${place.id} in ${owner} and ${country.code}`);
      seen.set(place.id, country.code);
    }
  }
});


test('Philippines lazy search projection finds place and regional aliases', async () => {
  const { PH_SEARCH_INDEX_PLACES, PH_PROVINCE_SEARCH_SUMMARIES } = await import('./countries/phSearchIndex.ts');
  assert.equal(PH_SEARCH_INDEX_PLACES.length, 100);
  assert.equal(PH_PROVINCE_SEARCH_SUMMARIES.length, 5);

  const regionHit = searchGlobalIndex(
    'Palawan',
    [...SEARCH_INDEX_PLACES, ...PH_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...PH_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(regionHit.provinces.some((hit) => hit.province.id === 'PH_PALAWAN'));

  const placeHit = searchGlobalIndex(
    'Chocolate Hills',
    [...SEARCH_INDEX_PLACES, ...PH_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...PH_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(placeHit.places.some((hit) => hit.place.id === 'ph-boh-01'));
});
