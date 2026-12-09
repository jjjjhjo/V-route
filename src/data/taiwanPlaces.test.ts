import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { getPlace, getPlacesByCountry, getProvincesByCountry } from './masterData.ts';
import { TAIWAN_GUIDE_BY_LANG } from './countryGuides.ts';
import { CURATED_ROUTES } from './curatedRoutes.ts';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry.ts';

const LANGS = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
const EXPECTED_COUNTS: Record<string, number> = {
  TW_TAIPEI: 20,
  TW_NEWTAIPEI: 20,
  TW_TAICHUNG: 20,
  TW_TAINAN: 20,
  TW_KAOHSIUNG: 20,
};

test('Taiwan service exposes 5 regions and 100 places with localized detail fields', async () => {
  await ensureCountryLoaded('TW');
  const provinces = getProvincesByCountry('TW');
  const places = getPlacesByCountry('TW');
  assert.equal(provinces.length, 5);
  assert.equal(places.length, 100);

  for (const [regionId, expected] of Object.entries(EXPECTED_COUNTS)) {
    const regional = places.filter((place) => place.city === regionId);
    assert.equal(regional.length, expected, `${regionId} count`);
    const cafesFound = regional.filter((place) =>
      /cafe|카페|咖啡|カフェ|coffee|dessert|bakery|tea house|찻집/i.test(
        `${place.category.ko} ${place.category.en}`
      )
    ).length;
    const foodFound = regional.filter((place) =>
      /restaurant|dining|food|맛집|레스토랑|美食|야시장|night market/i.test(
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
    assert.ok(!ids.has(place.id), `Duplicate Taiwan place ID: ${place.id}`);
    ids.add(place.id);
    assert.ok(
      Number.isFinite(place.lat) && place.lat >= 21.5 && place.lat <= 25.4,
      `${place.id} lat out of Taiwan bounds: ${place.lat}`
    );
    assert.ok(
      Number.isFinite(place.lng) && place.lng >= 119.5 && place.lng <= 122.2,
      `${place.id} lng out of Taiwan bounds: ${place.lng}`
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

test('Taiwan travel guide, route catalog, and external links are wired', async () => {
  await ensureCountryLoaded('TW');
  for (const lang of LANGS) {
    assert.equal(TAIWAN_GUIDE_BY_LANG[lang].items.length, 4, `${lang} travel tips`);
    assert.ok(TAIWAN_GUIDE_BY_LANG[lang].title.trim());
  }

  const routes = CURATED_ROUTES.filter((route) => route.countryCode === 'TW');
  assert.equal(routes.length, 6);
  for (const route of routes) {
    for (const day of route.days) {
      for (const id of day.placeIds) assert.ok(getPlace(id), `${route.id} missing ${id}`);
    }
  }

  const spot = getPlace('tw-tpe-01');
  assert.ok(spot);
  assert.ok(buildExternalMapUrl('google', spot, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', spot, 'en').startsWith('https://maps.apple.com/'));
  assert.ok(buildExternalMapUrl('osm', spot, 'en').startsWith('https://www.openstreetmap.org/'));
  assert.ok(buildExternalSocialUrl('naverBlog', spot, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', spot, 'en').includes('review'));
  assert.ok(buildExternalSocialUrl('instagram', spot, 'en').includes('/explore/tags/'));
  assert.ok(buildExternalSocialUrl('tiktokYoutube', spot, 'en').startsWith('https://www.youtube.com/results?'));
});
