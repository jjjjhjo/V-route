import test from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, PROVINCES } from '../data/masterData.ts';
import { normalizeMultilingualText, searchGlobalMultilingual } from './multilingualSearch.ts';

test('Unicode NFD normalization strips diacritics so Seul matches Seúl', () => {
  assert.equal(normalizeMultilingualText('Seúl'), 'seul');
  const results = searchGlobalMultilingual('Seul', PLACES, PROVINCES, 'en');
  assert.ok(results.provinces.some((p) => p.province.id === 'SEOUL'));
});

test('6-language search finds places across Japanese, Chinese, Russian, and Korean regardless of active UI language', () => {
  // Active UI lang = 'en', query in Japanese
  const jpHit = searchGlobalMultilingual('ヌデイク', PLACES, PROVINCES, 'en');
  assert.ok(jpHit.places.some((p) => p.place.id === 'sl-cafe-01'));
  assert.ok(jpHit.places[0].dualLabel.includes('누데이크 성수'));

  // Active UI lang = 'ko', query in Japanese/Traditional Chinese for Gyeongbokgung
  const zhHit = searchGlobalMultilingual('景福宮', PLACES, PROVINCES, 'ko');
  assert.ok(zhHit.places.some((p) => p.place.id === 'sl-007'));

  // Query in Russian
  const ruHit = searchGlobalMultilingual('Кёнбоккун', PLACES, PROVINCES, 'ko');
  assert.ok(ruHit.places.some((p) => p.place.id === 'sl-007'));
});

test('International country searches surface Global Coming Soon status while South Korea is active', () => {
  const jpCountry = searchGlobalMultilingual('Japan', PLACES, PROVINCES, 'ko');
  assert.ok(jpCountry.countries.some((c) => c.id === 'JP' && c.active === false));

  const krCountry = searchGlobalMultilingual('대한민국', PLACES, PROVINCES, 'en');
  assert.ok(krCountry.countries.some((c) => c.id === 'KR' && c.active === true));
});
