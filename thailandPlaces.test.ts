import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getPlace, getPlacesByCountry, getProvincesByCountry } from './masterData.ts';
import { THAILAND_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';

const LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_COUNTS: Record<string, number> = {
  TH_BANGKOK: 20,
  TH_CHIANGMAI: 20,
  TH_PHUKET: 20,
  TH_PATTAYA: 20,
  TH_KRABI: 20,
};

test('Thailand service exposes 5 regions and 100 places with localized detail fields', async () => {
  await ensureCountryLoaded('TH');
  const provinces = getProvincesByCountry('TH');
  const places = getPlacesByCountry('TH');
  assert.equal(provinces.length, 5);
  assert.equal(places.length, 100);

  for (const [regionId, expected] of Object.entries(EXPECTED_COUNTS)) {
    const regional = places.filter((place) => place.city === regionId);
    assert.equal(regional.length, expected, `${regionId} count`);
    const cafesFound = regional.filter((place) =>
      /cafe|카페|咖啡|カフェ|coffee|dessert|bakery|tea house|찻집|로스터리/i.test(
        `${place.category.ko} ${place.category.en}`
      )
    ).length;
    const foodFound = regional.filter((place) =>
      /restaurant|dining|food|seafood|street food|맛집|레스토랑|美食|야시장|night market|미식|다이닝|해산물/i.test(
        `${place.category.ko} ${place.category.en}`
      )
    ).length;
    const attractionsFound = regional.length - cafesFound - foodFound;
    assert.ok(attractionsFound >= 5, `${regionId} attractions >= 5 (got ${attractionsFound})`);
    assert.ok(foodFound >= 3, `${regionId} food >= 3 (got ${foodFound})`);
    assert.ok(cafesFound >= 3, `${regionId} cafes >= 3 (got ${cafesFound})`);
  }

  const ids = new Set<string>();
  for (const place of places) {
    assert.ok(!ids.has(place.id), `Duplicate Thailand place ID: ${place.id}`);
    ids.add(place.id);
    assert.ok(
      Number.isFinite(place.lat) && place.lat >= 5.5 && place.lat <= 20.6,
      `${place.id} lat out of Thailand bounds: ${place.lat}`
    );
    assert.ok(
      Number.isFinite(place.lng) && place.lng >= 97.3 && place.lng <= 105.7,
      `${place.id} lng out of Thailand bounds: ${place.lng}`
    );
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

test('Thailand travel guide, route catalog, and external links are wired', async () => {
  await ensureCountryLoaded('TH');
  for (const lang of LANGS) {
    assert.equal(THAILAND_GUIDE_BY_LANG[lang].items.length, 5, `${lang} travel tips`);
    assert.ok(THAILAND_GUIDE_BY_LANG[lang].title.trim());
  }

  const routes = CURATED_ROUTES.filter((route) => route.countryCode === 'TH');
  assert.equal(routes.length, 4);
  for (const route of routes) {
    for (const day of route.days) {
      for (const id of day.placeIds) assert.ok(getPlace(id), `${route.id} missing ${id}`);
    }
  }

  const spot = getPlace('th-bkk-01');
  assert.ok(spot);
  assert.ok(buildExternalMapUrl('google', spot, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', spot, 'en').startsWith('https://maps.apple.com/'));
  assert.ok(buildExternalMapUrl('osm', spot, 'en').startsWith('https://www.openstreetmap.org/'));
  assert.ok(buildExternalSocialUrl('naverBlog', spot, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', spot, 'en').includes('review'));
  assert.ok(buildExternalSocialUrl('instagram', spot, 'en').includes('/explore/tags/'));
  assert.ok(buildExternalSocialUrl('tiktokYoutube', spot, 'en').startsWith('https://www.youtube.com/results?'));
});
