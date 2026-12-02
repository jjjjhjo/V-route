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

test('Country catalog exposes active Korea, Japan, and Russia and lightweight index searches all 3 instantaneously', () => {
  assert.deepEqual(
    COUNTRY_CATALOG.map((c) => c.id),
    ['KR', 'JP', 'RU']
  );

  const jpCountry = searchGlobalIndex('Japan', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(jpCountry.countries.some((c) => c.id === 'JP' && c.active === true));

  const tokyoHit = searchGlobalIndex('도쿄', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(tokyoHit.provinces.some((p) => p.province.id === 'JP_TOKYO'));
  assert.ok(tokyoHit.places.some((p) => p.place.countryCode === 'JP'));

  const ruCountry = searchGlobalIndex('러시아', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'ko');
  assert.ok(ruCountry.countries.some((c) => c.id === 'RU' && c.active === true));

  const krCountry = searchGlobalIndex('대한민국', SEARCH_INDEX_PLACES, PROVINCE_SEARCH_SUMMARIES, 'en');
  assert.ok(krCountry.countries.some((c) => c.id === 'KR' && c.active === true));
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
