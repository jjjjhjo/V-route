import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getPlace, getPlacesByCountry, getProvincesByCountry } from './masterData.ts';
import { MACAU_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';

const LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_COUNTS: Record<string, number> = {
  MO_OLDTOWN: 26,
  MO_HARBOUR: 14,
  MO_TAIPA: 18,
  MO_COTAI: 22,
};

test('Macau service exposes 4 regions and 80 places with localized detail fields', async () => {
  await ensureCountryLoaded('MO');
  const provinces = getProvincesByCountry('MO');
  const places = getPlacesByCountry('MO');
  assert.equal(provinces.length, 4);
  assert.equal(places.length, 80);

  for (const [regionId, expected] of Object.entries(EXPECTED_COUNTS)) {
    assert.equal(places.filter((place) => place.city === regionId).length, expected, `${regionId} count`);
  }

  const expectedMix: Record<string, [number, number, number]> = {
    MO_OLDTOWN: [12, 8, 6],
    MO_HARBOUR: [7, 4, 3],
    MO_TAIPA: [6, 7, 5],
    MO_COTAI: [11, 6, 5],
  };
  for (const [regionId, [attractions, food, cafes]] of Object.entries(expectedMix)) {
    const regional = places.filter((place) => place.city === regionId);
    const cafesFound = regional.filter((place) => /cafe|카페|咖啡|カフェ|coffee|dessert|bakery/i.test(`${place.category.ko} ${place.category.en}`)).length;
    const foodFound = regional.filter((place) => /restaurant|dining|food|맛집|호커|레스토랑|美食/i.test(`${place.category.ko} ${place.category.en}`)).length;
    assert.deepEqual([regional.length - cafesFound - foodFound, foodFound, cafesFound], [attractions, food, cafes], `${regionId} category mix`);
  }

  const ids = new Set<string>();
  for (const place of places) {
    assert.ok(!ids.has(place.id), `Duplicate Macau place ID: ${place.id}`);
    ids.add(place.id);
    assert.ok(Number.isFinite(place.lat) && Number.isFinite(place.lng), `${place.id} coordinates`);
    assert.ok(place.wikiTitle?.trim(), `${place.id} wikiTitle`);
    for (const lang of LANGS) {
      assert.ok(place.name?.[lang]?.trim(), `${place.id} name.${lang}`);
      assert.ok(place.description?.[lang]?.trim(), `${place.id} description.${lang}`);
      assert.ok(place.highlights?.[lang]?.trim(), `${place.id} highlights.${lang}`);
      assert.ok(place.access?.[lang]?.trim(), `${place.id} access.${lang}`);
      const tip = typeof place.localTip === 'object' ? place.localTip[lang] : place.localTip;
      assert.ok(tip?.trim(), `${place.id} localTip.${lang}`);
    }
  }
});

test('Macau travel guide, route catalog, and external links are wired', async () => {
  await ensureCountryLoaded('MO');
  for (const lang of LANGS) {
    assert.equal(MACAU_GUIDE_BY_LANG[lang].items.length, 4, `${lang} travel tips`);
    assert.ok(MACAU_GUIDE_BY_LANG[lang].title.trim());
  }

  const routes = CURATED_ROUTES.filter((route) => route.countryCode === 'MO');
  assert.equal(routes.length, 6);
  for (const route of routes) {
    for (const day of route.days) {
      for (const id of day.placeIds) assert.ok(getPlace(id), `${route.id} missing ${id}`);
    }
  }

  const spot = getPlace('mo-old-01');
  assert.ok(spot);
  assert.ok(buildExternalMapUrl('google', spot, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', spot, 'en').startsWith('https://maps.apple.com/'));
  assert.ok(buildExternalMapUrl('osm', spot, 'en').startsWith('https://www.openstreetmap.org/'));
  assert.ok(buildExternalSocialUrl('naverBlog', spot, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', spot, 'en').includes('review'));
  assert.ok(buildExternalSocialUrl('instagram', spot, 'en').includes('/explore/tags/'));
  assert.ok(buildExternalSocialUrl('tiktokYoutube', spot, 'en').startsWith('https://www.youtube.com/results?'));
});
