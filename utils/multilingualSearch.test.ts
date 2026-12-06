import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY } from '../data/copy.ts';
import { ensureAllCountriesLoaded } from '../data/countryRegistry.ts';
import { PLACES, PROVINCES } from '../data/masterData.ts';
import { SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES } from '../data/searchIndex.ts';
import {
  COUNTRY_CATALOG,
  normalizeMultilingualText,
  searchGlobalIndex,
  searchGlobalMultilingual,
} from './multilingualSearch.ts';
import { isSegmentedDragGesture, resolveSegmentedSnapIndex } from './motionConfig.ts';

test('Unicode NFD normalization strips diacritics so Seul matches Seúl', async () => {
  await ensureAllCountriesLoaded();
  assert.equal(normalizeMultilingualText('Seúl'), 'seul');
  const results = searchGlobalMultilingual('Seul', PLACES, PROVINCES, 'en');
  assert.ok(results.provinces.some((p) => p.province.id === 'SEOUL'));
});

test('6-language search finds places across Japanese, Chinese, Russian, and Korean regardless of active UI language', async () => {
  await ensureAllCountriesLoaded();
  const jpHit = searchGlobalMultilingual('ヌデイク', PLACES, PROVINCES, 'en');
  assert.ok(jpHit.places.some((p) => p.place.id === 'sl-cafe-01'));
  assert.ok(jpHit.places[0].dualLabel.includes('누데이크 성수'));

  const zhHit = searchGlobalMultilingual('景福宮', PLACES, PROVINCES, 'ko');
  assert.ok(zhHit.places.some((p) => p.place.id === 'sl-007'));

  const ruHit = searchGlobalMultilingual('Кёнбоккун', PLACES, PROVINCES, 'ko');
  assert.ok(ruHit.places.some((p) => p.place.id === 'sl-007'));
});

test('Country catalog exposes all ten active destinations and the lightweight index searches them', () => {
  assert.deepEqual(
    COUNTRY_CATALOG.map((c) => c.id),
    ['KR', 'JP', 'SG', 'HK', 'MO', 'TW', 'RU', 'TH', 'VN', 'PH']
  );

  const jpCountry = searchGlobalIndex('Japan', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(jpCountry.countries.some((c) => c.id === 'JP' && c.active === true));

  const tokyoHit = searchGlobalIndex('도쿄', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(tokyoHit.provinces.some((p) => p.province.id === 'JP_TOKYO'));
  assert.ok(tokyoHit.places.some((p) => p.place.countryCode === 'JP'));

  const ruCountry = searchGlobalIndex('러시아', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(ruCountry.countries.some((c) => c.id === 'RU' && c.active === true));

  const sgCountry = searchGlobalIndex('Singapore', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'en');
  assert.ok(sgCountry.countries.some((c) => c.id === 'SG' && c.active === true));

  const hkCountry = searchGlobalIndex('홍콩', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(hkCountry.countries.some((c) => c.id === 'HK' && c.active === true));

  const moCountry = searchGlobalIndex('Macau', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'en');
  assert.ok(moCountry.countries.some((c) => c.id === 'MO' && c.active === true));

  const twCountry = searchGlobalIndex('대만', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(twCountry.countries.some((c) => c.id === 'TW' && c.active === true));

  const thCountry = searchGlobalIndex('태국', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(thCountry.countries.some((c) => c.id === 'TH' && c.active === true));

  const vnCountry = searchGlobalIndex('베트남', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(vnCountry.countries.some((c) => c.id === 'VN' && c.active === true));

  const phCountry = searchGlobalIndex('필리핀', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(phCountry.countries.some((c) => c.id === 'PH' && c.active === true));
  const phAlias = searchGlobalIndex('Cebu', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'en');
  assert.ok(phAlias.countries.some((c) => c.id === 'PH' && c.active === true));

  const krCountry = searchGlobalIndex('대한민국', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'en');
  assert.ok(krCountry.countries.some((c) => c.id === 'KR' && c.active === true));
});

test('Singapore lazy search projection finds its regions and places in 6-language search', async () => {
  const { SG_SEARCH_INDEX_PLACES, SG_PROVINCE_SEARCH_SUMMARIES } = await import('../data/countries/sgSearchIndex.ts');
  assert.equal(SG_PROVINCE_SEARCH_SUMMARIES.length, 6);
  assert.equal(SG_SEARCH_INDEX_PLACES.length, 100);

  const regionHit = searchGlobalIndex(
    'Marina Bay',
    [...SEARCH_INDEX_PLACES, ...SG_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...SG_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(regionHit.provinces.some((hit) => hit.province.id === 'SG_MARINA'));

  const placeHit = searchGlobalIndex(
    'Gardens by the Bay',
    [...SEARCH_INDEX_PLACES, ...SG_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...SG_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(placeHit.places.some((hit) => hit.place.id === 'sg-mar-02'));
});

test('Hong Kong and Macau lazy search projections find regions and places in 6-language search', async () => {
  const [{ HK_SEARCH_INDEX_PLACES, HK_PROVINCE_SEARCH_SUMMARIES }, { MO_SEARCH_INDEX_PLACES, MO_PROVINCE_SEARCH_SUMMARIES }] =
    await Promise.all([
      import('../data/countries/hkSearchIndex.ts'),
      import('../data/countries/moSearchIndex.ts'),
    ]);
  assert.equal(HK_PROVINCE_SEARCH_SUMMARIES.length, 6);
  assert.equal(HK_SEARCH_INDEX_PLACES.length, 120);
  assert.equal(MO_PROVINCE_SEARCH_SUMMARIES.length, 4);
  assert.equal(MO_SEARCH_INDEX_PLACES.length, 80);

  const hkHit = searchGlobalIndex(
    'Victoria Peak',
    [...SEARCH_INDEX_PLACES, ...HK_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...HK_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(hkHit.places.some((hit) => hit.place.id === 'hk-cnt-01'));

  const moHit = searchGlobalIndex(
    '세나도',
    [...SEARCH_INDEX_PLACES, ...MO_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...MO_PROVINCE_SEARCH_SUMMARIES],
    'ko'
  );
  assert.ok(moHit.places.some((hit) => hit.place.id === 'mo-old-02'));
});

test('Taiwan lazy search projection finds 5 regions and 100 places in 6-language search', async () => {
  const { TW_SEARCH_INDEX_PLACES, TW_PROVINCE_SEARCH_SUMMARIES } = await import('../data/countries/twSearchIndex.ts');
  assert.equal(TW_PROVINCE_SEARCH_SUMMARIES.length, 5);
  assert.equal(TW_SEARCH_INDEX_PLACES.length, 100);

  const taipeiHit = searchGlobalIndex(
    'Taipei 101',
    [...SEARCH_INDEX_PLACES, ...TW_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...TW_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(taipeiHit.places.some((hit) => hit.place.id === 'tw-tpe-01'));

  const jiufenHit = searchGlobalIndex(
    '지우펀',
    [...SEARCH_INDEX_PLACES, ...TW_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...TW_PROVINCE_SEARCH_SUMMARIES],
    'ko'
  );
  assert.ok(jiufenHit.places.some((hit) => hit.place.id === 'tw-ntp-01'));
});

test('Thailand lazy search projection finds 5 regions and 100 places in 6-language search', async () => {
  const { TH_SEARCH_INDEX_PLACES, TH_PROVINCE_SEARCH_SUMMARIES } = await import('../data/countries/thSearchIndex.ts');
  assert.equal(TH_PROVINCE_SEARCH_SUMMARIES.length, 5);
  assert.equal(TH_SEARCH_INDEX_PLACES.length, 100);

  const bangkokHit = searchGlobalIndex(
    'Grand Palace',
    [...SEARCH_INDEX_PLACES, ...TH_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...TH_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(bangkokHit.places.some((hit) => hit.place.id === 'th-bkk-01'));

  const chiangMaiHit = searchGlobalIndex(
    '치앙마이',
    [...SEARCH_INDEX_PLACES, ...TH_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...TH_PROVINCE_SEARCH_SUMMARIES],
    'ko'
  );
  assert.ok(chiangMaiHit.provinces.some((hit) => hit.province.id === 'TH_CHIANGMAI'));
});

test('Vietnam lazy search projection finds 5 regions and 100 places in 6-language search', async () => {
  const { VN_SEARCH_INDEX_PLACES, VN_PROVINCE_SEARCH_SUMMARIES } = await import('../data/countries/vnSearchIndex.ts');
  assert.equal(VN_PROVINCE_SEARCH_SUMMARIES.length, 5);
  assert.equal(VN_SEARCH_INDEX_PLACES.length, 100);

  const danangHit = searchGlobalIndex(
    'Golden Bridge',
    [...SEARCH_INDEX_PLACES, ...VN_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...VN_PROVINCE_SEARCH_SUMMARIES],
    'en'
  );
  assert.ok(danangHit.places.some((hit) => hit.place.id === 'vn-dad-01'));

  const hanoiHit = searchGlobalIndex(
    '하노이',
    [...SEARCH_INDEX_PLACES, ...VN_SEARCH_INDEX_PLACES],
    [...PROVINCE_SEARCH_SUMMARIES, ...VN_PROVINCE_SEARCH_SUMMARIES],
    'ko'
  );
  assert.ok(hanoiHit.provinces.some((hit) => hit.province.id === 'VN_HANOI'));
});

test('all 6 search placeholders show Seoul, ヌデイク, Кёнбоккун', () => {
  const langs = ['ko', 'en', 'ja', 'es', 'zh', 'ru'] as const;
  for (const lang of langs) {
    const placeholder = COPY[lang].globalSearchPlaceholder;
    assert.ok(placeholder.includes('Seoul, ヌデイク, Кёнбоккун'), `${lang} placeholder mismatch: ${placeholder}`);
    assert.ok(!placeholder.includes('景福宮'), `${lang} should no longer contain 景福宮`);
  }
});

test('segmented control differentiates <6px click from >=6px drag and snaps to nearest tab', () => {
  assert.equal(isSegmentedDragGesture(0), false);
  assert.equal(isSegmentedDragGesture(5.9), false);
  assert.equal(isSegmentedDragGesture(-5.5), false);
  assert.equal(isSegmentedDragGesture(6), true);
  assert.equal(isSegmentedDragGesture(-12), true);

  assert.equal(resolveSegmentedSnapIndex(20, 150, 2), 0);
  assert.equal(resolveSegmentedSnapIndex(80, 150, 2), 1);
  assert.equal(resolveSegmentedSnapIndex(190, 120, 3), 2);
});
