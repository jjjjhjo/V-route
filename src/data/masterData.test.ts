import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY, LANGUAGES, formatDayLabel } from './copy.ts';
import { ensureCountryLoaded } from './countryRegistry.ts';
import { K_ROUTE_META, PLACES, PROVINCES, getHubLabel, getPlaceCategory, getPlaceHighlight, getPlaceName, getProvinceLabel } from './masterData.ts';
import type { LanguageCode } from '../types/kroute.ts';

const ALL_LANGS: LanguageCode[] = ['ko', 'en', 'ja', 'es', 'zh', 'ru'];

test('masterData contains all 17 South Korean provinces and preserves 6 languages', async () => {
  await ensureCountryLoaded('KR');
  assert.equal(PROVINCES.length, 17);
  assert.equal(K_ROUTE_META.totalProvinces, 17);
  assert.equal(LANGUAGES.length, 6);
  assert.ok(PLACES.length >= 160, `Expected split places >= 160, got ${PLACES.length}`);

  const ids = new Set<string>();
  for (const province of PROVINCES) {
    assert.ok(province.hubs.length >= 1, `${province.id} should have at least 1 hub`);
    assert.ok(province.pinLat >= 33 && province.pinLat <= 39, `${province.id} pinLat out of Korea range`);
    assert.ok(province.pinLng >= 125 && province.pinLng <= 132.5, `${province.id} pinLng out of Korea range`);
    for (const lang of ALL_LANGS) {
      assert.ok(getProvinceLabel(province, lang).trim().length > 0, `${province.id} missing province label for ${lang}`);
      for (const hub of province.hubs) {
        assert.ok(getHubLabel(province.id, hub.id, lang).trim().length > 0, `${hub.id} missing hub label for ${lang}`);
      }
    }
  }

  for (const place of PLACES) {
    assert.ok(!ids.has(place.id), `Duplicate place id: ${place.id}`);
    ids.add(place.id);
    assert.ok(place.provinceCode.trim().length > 0, `${place.id} missing provinceCode`);
    assert.ok(place.cityCode.trim().length > 0, `${place.id} missing cityCode`);
    assert.ok(place.cityKo.trim().length > 0, `${place.id} missing cityKo`);
    assert.ok(place.cityEn.trim().length > 0, `${place.id} missing cityEn`);
    assert.equal(place.nameKo, place.name.ko, `${place.id} nameKo mismatch`);
    assert.equal(place.nameEn, place.name.en, `${place.id} nameEn mismatch`);
    assert.ok(place.address.trim().length > 0, `${place.id} missing address`);
    assert.ok(place.addressEn.trim().length > 0, `${place.id} missing addressEn`);
    assert.ok(place.hours.trim().length > 0, `${place.id} missing hours`);
    assert.ok(place.price.trim().length > 0, `${place.id} missing price`);
    assert.ok(place.durationMinutes > 0, `${place.id} invalid durationMinutes`);
    assert.ok(Array.isArray(place.photos), `${place.id} photos must be array`);
    assert.ok(place.searchQuery.trim().length > 0, `${place.id} missing searchQuery`);
    assert.ok(place.searchQueryEn.trim().length > 0, `${place.id} missing searchQueryEn`);
    assert.ok(place.lat >= 33 && place.lat <= 38.7, `${place.id} lat out of bounds: ${place.lat}`);
    assert.ok(place.lng >= 125.5 && place.lng <= 132.2, `${place.id} lng out of bounds: ${place.lng}`);

    for (const lang of ALL_LANGS) {
      const name = getPlaceName(place, lang).trim();
      const category = getPlaceCategory(place, lang).trim();
      const highlight = getPlaceHighlight(place, lang).trim();
      assert.ok(name.length > 0, `${place.id} missing name for ${lang}`);
      assert.ok(category.length > 0, `${place.id} missing category for ${lang}`);
      assert.ok(highlight.length > 0, `${place.id} missing highlight for ${lang}`);
    }
  }

  const chungnam = PROVINCES.find((p) => p.id === 'CHUNGNAM');
  assert.ok(chungnam, 'CHUNGNAM province must exist');
  for (const hubId of ['cn-nonsan', 'cn-dangjin', 'cn-seosan', 'cn-taean', 'cn-boryeong', 'cn-gongju', 'cn-buyeo', 'cn-yesan']) {
    assert.ok(chungnam.hubs.some((h) => h.id === hubId), `CHUNGNAM missing hub ${hubId}`);
  }
});

test('no compound place separators (·, /, &) remain in Korean place names', async () => {
  await ensureCountryLoaded('KR');
  for (const place of PLACES) {
    const koName = place.name.ko;
    assert.ok(!koName.includes('·'), `Unsplit · separator found in ${place.id}: ${koName}`);
    assert.ok(!koName.includes('/'), `Unsplit / separator found in ${place.id}: ${koName}`);
    assert.ok(!koName.includes('&'), `Unsplit & separator found in ${place.id}: ${koName}`);
  }
});

test('COPY has complete toast & UI translations for all 6 languages', () => {
  const requiredKeys = [
    'share',
    'detailsShort',
    'dayAdded',
    'dayRemoved',
    'placeAdded',
    'alreadyAdded',
    'placeRemoved',
    'savedAdded',
    'savedRemoved',
    'dayDeleted',
    'copyAddress',
    'addressCopied',
    'hours',
    'price',
    'duration',
    'durationApprox',
    'optimizeRoute',
    'undoOptimize',
    'routeOptimized',
    'routeAlreadyOptimal',
    'routeUndone',
    'travelEstimate',
    'routeSummaryTotal',
    'hourUnit',
    'minUnit',
    'appInfoButton',
    'appInfoTitle',
    'appInfoSubtitle',
    'privacyTitle',
    'privacyBody',
    'attributionTitle',
    'attributionBody',
    'backupTitle',
    'backupHelp',
    'backupDownload',
    'backupRestore',
    'backupExportSuccess',
    'backupRestoreSuccess',
    'backupRestoreError',
    'appVersionLabel',
    'pwaInstallButton',
    'pwaInstallIosButton',
    'pwaInstallIosHint',
    'copyShareCode',
    'shareCodeCopied',
    'shareCodeEmptyToast',
    'shareTabTitle',
    'shareTabSubtitle',
    'friendCodeTitle',
    'friendCodeHelp',
    'friendCodePlaceholder',
    'friendCodeLoadButton',
    'friendCodePasteLoadButton',
    'friendCodeInvalid',
    'friendCodePreviewTitle',
    'friendCodeReplaceButton',
    'friendCodeAppendButton',
    'friendCodeAppliedToast',
    'curatedRoutesTitle',
    'curatedRoutesSubtitle',
    'applyCuratedRoute',
    'curatedRouteAppliedToast',
  ] as const;

  for (const lang of ALL_LANGS) {
    for (const key of requiredKeys) {
      assert.ok(COPY[lang][key] && COPY[lang][key].trim().length > 0, `Missing COPY.${lang}.${key}`);
    }
    assert.ok(formatDayLabel(lang, 2).includes('2'));

    const allCopyText = Object.values(COPY[lang]).join(' ');
    for (const banned of [
      '17개 시·도',
      '대한민국 17개 시·도',
      '17 Regions',
      '17地域',
      '都道府県・広域市',
      '17 regiones',
      '17个地区',
      '道或广域市',
      '17 регионов',
      '개 추천 장소',
      'curated places',
      'おすすめスポット',
      'lugares recomendados',
      '个推荐景点',
      'рекомендованных мест',
    ]) {
      assert.ok(!allCopyText.includes(banned), `Unexpected administrative or count label "${banned}" in COPY.${lang}`);
    }
  }
});

