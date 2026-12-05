import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getPlace, getPlacesByCountry, getProvincesByCountry } from './masterData.ts';
import { SINGAPORE_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';

const LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_COUNTS: Record<string, number> = {
  SG_MARINA: 22,
  SG_ORCHARD: 20,
  SG_SENTOSA: 14,
  SG_CHINATOWN: 18,
  SG_KAMPONG: 12,
  SG_EASTCOAST: 14,
};

test('Singapore service exposes 6 regions and 100 places with localized detail fields', async () => {
  await ensureCountryLoaded('SG');
  const provinces = getProvincesByCountry('SG');
  const places = getPlacesByCountry('SG');
  assert.equal(provinces.length, 6);
  assert.equal(places.length, 100);

  for (const [regionId, expected] of Object.entries(EXPECTED_COUNTS)) {
    assert.equal(places.filter((place) => place.city === regionId).length, expected, `${regionId} count`);
  }

  const expectedMix: Record<string, [number, number, number]> = {
    SG_MARINA: [10, 6, 6], SG_ORCHARD: [7, 7, 6], SG_SENTOSA: [7, 4, 3],
    SG_CHINATOWN: [6, 6, 6], SG_KAMPONG: [4, 4, 4], SG_EASTCOAST: [6, 4, 4],
  };
  for (const [regionId, [attractions, food, cafes]] of Object.entries(expectedMix)) {
    const regional = places.filter((place) => place.city === regionId);
    const cafesFound = regional.filter((place) => /cafe|카페|咖啡|カフェ/i.test(`${place.category.ko} ${place.category.en}`)).length;
    const foodFound = regional.filter((place) => /restaurant|dining|food|맛집|호커|레스토랑|美食/i.test(`${place.category.ko} ${place.category.en}`)).length;
    assert.deepEqual([regional.length - cafesFound - foodFound, foodFound, cafesFound], [attractions, food, cafes], `${regionId} category mix`);
  }

  const ids = new Set<string>();
  for (const place of places) {
    assert.ok(!ids.has(place.id), `Duplicate Singapore place ID: ${place.id}`);
    ids.add(place.id);
    assert.ok(Number.isFinite(place.lat) && Number.isFinite(place.lng), `${place.id} coordinates`);
    assert.ok(place.wikiTitle?.trim(), `${place.id} wikiTitle`);
    for (const lang of LANGS) {
      assert.ok(place.name?.[lang]?.trim(), `${place.id} name.${lang}`);
      assert.ok(place.description?.[lang]?.trim(), `${place.id} description.${lang}`);
      assert.ok(place.highlights?.[lang]?.trim(), `${place.id} highlights.${lang}`);
      assert.ok(place.access?.[lang]?.trim(), `${place.id} access.${lang}`);
      const localTipText = typeof place.localTip === 'string' ? place.localTip : place.localTip?.[lang];
      assert.ok(localTipText?.trim(), `${place.id} localTip.${lang}`);
    }
  }
});

test('Singapore travel guide, route catalog, and external links are wired', async () => {
  await ensureCountryLoaded('SG');
  for (const lang of LANGS) {
    assert.equal(SINGAPORE_GUIDE_BY_LANG[lang].items.length, 4, `${lang} travel tips`);
    assert.ok(SINGAPORE_GUIDE_BY_LANG[lang].title.trim());
  }

  const routes = CURATED_ROUTES.filter((route) => route.countryCode === 'SG');
  assert.equal(routes.length, 8);
  for (const route of routes) {
    for (const day of route.days) {
      for (const id of day.placeIds) assert.ok(getPlace(id), `${route.id} missing ${id}`);
    }
  }

  const spot = getPlace('sg-mar-01');
  assert.ok(spot);
  assert.ok(buildExternalMapUrl('google', spot, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', spot, 'en').startsWith('https://maps.apple.com/'));
  assert.ok(buildExternalMapUrl('osm', spot, 'en').startsWith('https://www.openstreetmap.org/'));
  assert.ok(buildExternalSocialUrl('naverBlog', spot, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', spot, 'en').includes('review'));
  assert.ok(buildExternalSocialUrl('instagram', spot, 'en').includes('/explore/tags/'));
  assert.ok(buildExternalSocialUrl('tiktokYoutube', spot, 'en').startsWith('https://www.youtube.com/results?'));
});
