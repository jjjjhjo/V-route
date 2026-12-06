import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getPlace, getPlacesByCountry, getProvincesByCountry } from './masterData.ts';
import { HONG_KONG_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';

const LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_COUNTS: Record<string, number> = {
  HK_CENTRAL: 30,
  HK_WANCHAI: 20,
  HK_TST: 26,
  HK_MONGKOK: 20,
  HK_SOUTH: 12,
  HK_LANTAU: 12,
};

test('Hong Kong service exposes 6 regions and 120 places with localized detail fields', async () => {
  await ensureCountryLoaded('HK');
  const provinces = getProvincesByCountry('HK');
  const places = getPlacesByCountry('HK');
  assert.equal(provinces.length, 6);
  assert.equal(places.length, 120);

  for (const [regionId, expected] of Object.entries(EXPECTED_COUNTS)) {
    assert.equal(places.filter((place) => place.city === regionId).length, expected, `${regionId} count`);
  }

  const expectedMix: Record<string, [number, number, number]> = {
    HK_CENTRAL: [12, 10, 8],
    HK_WANCHAI: [7, 7, 6],
    HK_TST: [11, 8, 7],
    HK_MONGKOK: [8, 7, 5],
    HK_SOUTH: [6, 4, 2],
    HK_LANTAU: [7, 3, 2],
  };
  for (const [regionId, [attractions, food, cafes]] of Object.entries(expectedMix)) {
    const regional = places.filter((place) => place.city === regionId);
    const cafesFound = regional.filter((place) => /cafe|카페|咖啡|カフェ|coffee|dessert|bakery/i.test(`${place.category.ko} ${place.category.en}`)).length;
    const foodFound = regional.filter((place) => /restaurant|dining|food|맛집|호커|레스토랑|美食/i.test(`${place.category.ko} ${place.category.en}`)).length;
    assert.deepEqual([regional.length - cafesFound - foodFound, foodFound, cafesFound], [attractions, food, cafes], `${regionId} category mix`);
  }

  const ids = new Set<string>();
  for (const place of places) {
    assert.ok(!ids.has(place.id), `Duplicate Hong Kong place ID: ${place.id}`);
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

  // Distinct % Arabica Star Ferry and % Arabica K11 MUSEA pins
  const arabicaStarFerry = getPlace('hk-tst-20');
  const arabicaK11 = getPlace('hk-tst-21');
  assert.ok(arabicaStarFerry && arabicaK11);
  assert.notEqual(arabicaStarFerry.name.ko, arabicaK11.name.ko);
  assert.ok(
    Math.hypot(arabicaStarFerry.lat - arabicaK11.lat, arabicaStarFerry.lng - arabicaK11.lng) > 0.001,
    'Star Ferry and K11 MUSEA % Arabica branches should have distinct coordinates'
  );
});

test('Hong Kong travel guide, route catalog, and external links are wired', async () => {
  await ensureCountryLoaded('HK');
  for (const lang of LANGS) {
    assert.equal(HONG_KONG_GUIDE_BY_LANG[lang].items.length, 4, `${lang} travel tips`);
    assert.ok(HONG_KONG_GUIDE_BY_LANG[lang].title.trim());
  }

  const routes = CURATED_ROUTES.filter((route) => route.countryCode === 'HK');
  assert.equal(routes.length, 8);
  for (const route of routes) {
    for (const day of route.days) {
      for (const id of day.placeIds) assert.ok(getPlace(id), `${route.id} missing ${id}`);
    }
  }

  const spot = getPlace('hk-cnt-01');
  assert.ok(spot);
  assert.ok(buildExternalMapUrl('google', spot, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', spot, 'en').startsWith('https://maps.apple.com/'));
  assert.ok(buildExternalMapUrl('osm', spot, 'en').startsWith('https://www.openstreetmap.org/'));
  assert.ok(buildExternalSocialUrl('naverBlog', spot, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', spot, 'en').includes('review'));
  assert.ok(buildExternalSocialUrl('instagram', spot, 'en').includes('/explore/tags/'));
  assert.ok(buildExternalSocialUrl('tiktokYoutube', spot, 'en').startsWith('https://www.youtube.com/results?'));
});
