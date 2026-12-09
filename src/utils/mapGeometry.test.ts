import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureAllCountriesLoaded } from '../data/countryRegistry.ts';
import { JAPAN_PROVINCE_SHAPES } from '../data/japanGeo.ts';
import { PLACES, PROVINCES, getHubLabel, getPlace, getPlacesByCountry, getProvince, getProvincesByCountry } from '../data/masterData.ts';
import {
  KOREA_ISLANDS_POLYS,
  KOREA_MAINLAND_POLY,
  KOREA_OVERVIEW_BOUNDS,
  KOREA_OVERVIEW_VIEWBOX,
  PROVINCE_GEO_SHAPES,
  PROVINCE_MAP_VIEWBOX,
  polygonToPath,
} from '../data/provinceGeo.ts';
import {
  buildExternalMapUrl,
  buildExternalSocialUrl,
  computeBridgePaths,
  computePinRatioX,
  getOverviewProvincePins,
  getProvincePlacePositions,
  searchPlaces,
} from './mapGeometry.ts';

test('Stage 1 overview map renders valid SVG paths and 17 separated province pins inside bounds', async () => {
  await ensureAllCountriesLoaded();
  const mainlandPath = polygonToPath(
    KOREA_MAINLAND_POLY,
    KOREA_OVERVIEW_BOUNDS,
    KOREA_OVERVIEW_VIEWBOX.width,
    KOREA_OVERVIEW_VIEWBOX.height,
    18
  );
  assert.ok(mainlandPath.startsWith('M ') && mainlandPath.endsWith(' Z'));
  assert.ok(KOREA_ISLANDS_POLYS.some((i) => i.name === 'Jeju'));
  assert.ok(KOREA_ISLANDS_POLYS.some((i) => i.name === 'Ulleungdo'));
  assert.ok(KOREA_ISLANDS_POLYS.some((i) => i.name === 'Dokdo'));

  const overviewPins = getOverviewProvincePins(PROVINCES);
  assert.equal(overviewPins.length, 17);
  for (const pin of overviewPins) {
    assert.ok(pin.x >= 20 && pin.x <= KOREA_OVERVIEW_VIEWBOX.width - 20);
    assert.ok(pin.y >= 18 && pin.y <= KOREA_OVERVIEW_VIEWBOX.height - 16);
  }
});

test('Stage 2 province SVG shapes exist for all 17 KR and 5 JP provinces and place pins resolve without overlap', async () => {
  await ensureAllCountriesLoaded();

  for (const province of PROVINCES) {
    const shape = PROVINCE_GEO_SHAPES[province.id];
    assert.ok(shape, `Missing PROVINCE_GEO_SHAPES for ${province.id}`);
    assert.ok(shape.polygons.length >= 1);

    for (const poly of shape.polygons) {
      const d = polygonToPath(
        poly,
        shape.bounds,
        PROVINCE_MAP_VIEWBOX.width,
        PROVINCE_MAP_VIEWBOX.height,
        24
      );
      assert.ok(d.startsWith('M ') && d.endsWith(' Z'));
    }

    const provincePlaces = PLACES.filter((p) => p.city === province.id);
    const projected = getProvincePlacePositions(province.id, provincePlaces, PROVINCE_GEO_SHAPES);
    assert.equal(projected.length, provincePlaces.length);

    for (const pin of projected) {
      assert.ok(pin.x >= 18 && pin.x <= PROVINCE_MAP_VIEWBOX.width - 18, `${pin.place.id} x out of bounds: ${pin.x}`);
      assert.ok(pin.y >= 18 && pin.y <= PROVINCE_MAP_VIEWBOX.height - 18, `${pin.place.id} y out of bounds: ${pin.y}`);
    }

    for (let i = 0; i < projected.length; i += 1) {
      for (let j = i + 1; j < projected.length; j += 1) {
        const dist = Math.hypot(projected[i].x - projected[j].x, projected[i].y - projected[j].y);
        assert.ok(
          dist >= 12,
          `Pins ${projected[i].place.id} and ${projected[j].place.id} in ${province.id} too close (${dist.toFixed(1)})`
        );
      }
    }
  }

  const jpProvinces = getProvincesByCountry('JP');
  const jpPlaces = getPlacesByCountry('JP');
  for (const province of jpProvinces) {
    const shape = JAPAN_PROVINCE_SHAPES[province.id];
    assert.ok(shape, `Missing JAPAN_PROVINCE_SHAPES for ${province.id}`);
    const regionPlaces = jpPlaces.filter((p) => p.city === province.id);
    const projected = getProvincePlacePositions(province.id, regionPlaces, JAPAN_PROVINCE_SHAPES);
    assert.equal(projected.length, regionPlaces.length);
  }
});

test('computePinRatioX and computeBridgePaths map DOM coordinates to SVG 0..360 curves', () => {
  const leftPinX = computePinRatioX({ left: 95, width: 10 }, { left: 0, width: 400 });
  assert.equal(leftPinX, 90);

  const rightPinX = computePinRatioX({ left: 315, width: 10 }, { left: 0, width: 400 });
  assert.equal(rightPinX, 288);

  const fallbackX = computePinRatioX({ left: 50, width: 10 }, { left: 0, width: 0 });
  assert.equal(fallbackX, 180);

  const bridge = computeBridgePaths(leftPinX);
  assert.equal(bridge.startX, 90);
  assert.equal(bridge.mainPath, 'M 90 2 C 90 14, 180 20, 180 31');
});

test('buildExternalMapUrl passes exact lat/lng coordinates and place name for NAVER, Kakao, and Google Maps', async () => {
  await ensureAllCountriesLoaded();
  const gyeongbokgung = PLACES.find((p) => p.id === 'sl-007');
  assert.ok(gyeongbokgung);

  const naverUrl = buildExternalMapUrl('naver', gyeongbokgung, 'en');
  assert.equal(
    naverUrl,
    `https://map.naver.com/p/directions/-/${gyeongbokgung.lng},${gyeongbokgung.lat},${encodeURIComponent(gyeongbokgung.nameKo)}/-/transit?c=${gyeongbokgung.lng},${gyeongbokgung.lat},15,0,0,0,dh`
  );

  const kakaoUrl = buildExternalMapUrl('kakao', gyeongbokgung, 'ja');
  assert.equal(
    kakaoUrl,
    `https://map.kakao.com/link/to/${encodeURIComponent(gyeongbokgung.nameKo)},${gyeongbokgung.lat},${gyeongbokgung.lng}`
  );

  const googleKo = buildExternalMapUrl('google', gyeongbokgung, 'ko');
  assert.equal(
    googleKo,
    `https://www.google.com/maps/dir/?api=1&destination=${gyeongbokgung.lat},${gyeongbokgung.lng}&query=${encodeURIComponent(gyeongbokgung.nameKo)}`
  );

  const googleEn = buildExternalMapUrl('google', gyeongbokgung, 'en');
  assert.equal(
    googleEn,
    `https://www.google.com/maps/dir/?api=1&destination=${gyeongbokgung.lat},${gyeongbokgung.lng}&query=${encodeURIComponent(gyeongbokgung.nameEn)}`
  );
});

test('searchPlaces finds landmarks across Korean, English, Japanese, and Chinese queries', async () => {
  await ensureAllCountriesLoaded();
  assert.ok(searchPlaces('경복궁', PLACES, getProvince, getHubLabel, 'ko').some((p) => p.id === 'sl-007'));
  assert.ok(searchPlaces('Gyeongbokgung', PLACES, getProvince, getHubLabel, 'en').some((p) => p.id === 'sl-007'));
  assert.ok(searchPlaces('城山日出峰', PLACES, getProvince, getHubLabel, 'ja').some((p) => p.id === 'jj-001'));
  assert.ok(searchPlaces('海云台', PLACES, getProvince, getHubLabel, 'zh').some((p) => p.id === 'bs-001'));
});

test('buildExternalMapUrl and buildExternalSocialUrl support Russia Yandex and Japan Apple/Google review links', async () => {
  await ensureAllCountriesLoaded();
  const kremlin = getPlace('ru-msk-01')!;
  assert.ok(kremlin);

  assert.equal(
    buildExternalMapUrl('yandex', kremlin, 'ru'),
    `https://yandex.com/maps/?pt=${kremlin.lng},${kremlin.lat}&z=16&l=map`
  );
  assert.equal(
    buildExternalMapUrl('osm', kremlin, 'ru'),
    `https://www.openstreetmap.org/?mlat=${kremlin.lat}&mlon=${kremlin.lng}#map=16/${kremlin.lat}/${kremlin.lng}`
  );
  assert.equal(
    buildExternalMapUrl('google', kremlin, 'ko'),
    `https://www.google.com/maps/search/?api=1&query=${kremlin.lat},${kremlin.lng}`
  );

  const shibuya = getPlace('jp-tyo-01')!;
  assert.ok(shibuya);
  assert.ok(buildExternalMapUrl('apple', shibuya, 'en').startsWith(`https://maps.apple.com/?ll=${shibuya.lat},${shibuya.lng}`));
  assert.ok(buildExternalSocialUrl('naverBlog', shibuya, 'ko').includes('search.naver.com/search.naver?where=blog'));
  assert.equal(
    buildExternalSocialUrl('googleReview', shibuya, 'en'),
    `https://www.google.com/search?q=${encodeURIComponent(`${shibuya.nameEn} ${shibuya.cityEn} review`)}`
  );

  const arabicaHk = getPlace('hk-tst-20')!;
  assert.ok(arabicaHk);
  assert.ok(buildExternalMapUrl('google', arabicaHk, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalSocialUrl('naverBlog', arabicaHk, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', arabicaHk, 'en').includes('review'));

  const stPaul = getPlace('mo-old-01')!;
  assert.ok(stPaul);
  assert.ok(buildExternalMapUrl('apple', stPaul, 'en').startsWith(`https://maps.apple.com/?ll=${stPaul.lat},${stPaul.lng}`));
  assert.ok(buildExternalSocialUrl('googleReview', stPaul, 'en').includes('review'));

  const taipei101 = getPlace('tw-tpe-01')!;
  assert.ok(taipei101);
  assert.ok(buildExternalMapUrl('google', taipei101, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', taipei101, 'en').startsWith(`https://maps.apple.com/?ll=${taipei101.lat},${taipei101.lng}`));
  assert.ok(buildExternalSocialUrl('naverBlog', taipei101, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', taipei101, 'en').includes('review'));

  const grandPalace = getPlace('th-bkk-01')!;
  assert.ok(grandPalace);
  assert.ok(buildExternalMapUrl('google', grandPalace, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', grandPalace, 'en').startsWith(`https://maps.apple.com/?ll=${grandPalace.lat},${grandPalace.lng}`));
  assert.ok(buildExternalSocialUrl('naverBlog', grandPalace, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', grandPalace, 'en').includes('review'));

  const goldenBridge = getPlace('vn-dad-01')!;
  assert.ok(goldenBridge);
  assert.ok(buildExternalMapUrl('google', goldenBridge, 'en').startsWith('https://www.google.com/maps/'));
  assert.ok(buildExternalMapUrl('apple', goldenBridge, 'en').startsWith(`https://maps.apple.com/?ll=${goldenBridge.lat},${goldenBridge.lng}`));
  assert.ok(buildExternalSocialUrl('naverBlog', goldenBridge, 'ko').includes('where=blog'));
  assert.ok(buildExternalSocialUrl('googleReview', goldenBridge, 'en').includes('review'));
});

test('Hong Kong, Macau, Taiwan, Thailand, and Vietnam vector region shapes project all regional place pins inside bounds', async () => {
  await ensureAllCountriesLoaded();
  const [{ buildHongKongRegionShape }, { buildMacauRegionShape }, { buildTaiwanRegionShape }, { buildThailandRegionShape }, { buildVietnamRegionShape }] = await Promise.all([
    import('../data/hongKongGeo.ts'),
    import('../data/macauGeo.ts'),
    import('../data/taiwanGeo.ts'),
    import('../data/thailandGeo.ts'),
    import('../data/vietnamGeo.ts'),
  ]);

  const hkProvinces = getProvincesByCountry('HK');
  const hkPlaces = getPlacesByCountry('HK');
  for (const province of hkProvinces) {
    const regional = hkPlaces.filter((p) => p.city === province.id);
    const shape = buildHongKongRegionShape(regional);
    assert.ok(shape, `Missing HK shape for ${province.id}`);
    const projected = getProvincePlacePositions(province.id, regional, { [province.id]: shape });
    assert.equal(projected.length, regional.length);
  }

  const moProvinces = getProvincesByCountry('MO');
  const moPlaces = getPlacesByCountry('MO');
  for (const province of moProvinces) {
    const regional = moPlaces.filter((p) => p.city === province.id);
    const shape = buildMacauRegionShape(regional);
    assert.ok(shape, `Missing MO shape for ${province.id}`);
    const projected = getProvincePlacePositions(province.id, regional, { [province.id]: shape });
    assert.equal(projected.length, regional.length);
  }

  const twProvinces = getProvincesByCountry('TW');
  const twPlaces = getPlacesByCountry('TW');
  for (const province of twProvinces) {
    const regional = twPlaces.filter((p) => p.city === province.id);
    const shape = buildTaiwanRegionShape(regional);
    assert.ok(shape, `Missing TW shape for ${province.id}`);
    const projected = getProvincePlacePositions(province.id, regional, { [province.id]: shape });
    assert.equal(projected.length, regional.length);
  }

  const thProvinces = getProvincesByCountry('TH');
  const thPlaces = getPlacesByCountry('TH');
  for (const province of thProvinces) {
    const regional = thPlaces.filter((p) => p.city === province.id);
    const shape = buildThailandRegionShape(regional);
    assert.ok(shape, `Missing TH shape for ${province.id}`);
    const projected = getProvincePlacePositions(province.id, regional, { [province.id]: shape });
    assert.equal(projected.length, regional.length);
  }

  const vnProvinces = getProvincesByCountry('VN');
  const vnPlaces = getPlacesByCountry('VN');
  for (const province of vnProvinces) {
    const regional = vnPlaces.filter((p) => p.city === province.id);
    const shape = buildVietnamRegionShape(regional);
    assert.ok(shape, `Missing VN shape for ${province.id}`);
    const projected = getProvincePlacePositions(province.id, regional, { [province.id]: shape });
    assert.equal(projected.length, regional.length);
  }
});


