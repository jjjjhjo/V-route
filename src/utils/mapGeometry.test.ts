import test from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, PROVINCES, getHubLabel, getProvince } from '../data/masterData.ts';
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
  computeBridgePaths,
  computePinRatioX,
  getOverviewProvincePins,
  getProvincePlacePositions,
  searchPlaces,
} from './mapGeometry.ts';

test('Stage 1 overview map renders valid SVG paths and 17 separated province pins inside bounds', () => {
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

test('Stage 2 province SVG shapes exist for all 17 provinces and place pins resolve without overlap', () => {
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
    const projected = getProvincePlacePositions(province.id, provincePlaces);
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

test('buildExternalMapUrl passes exact lat/lng coordinates and place name for NAVER, Kakao, and Google Maps', () => {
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

test('searchPlaces finds landmarks across Korean, English, Japanese, and Chinese queries', () => {
  assert.ok(searchPlaces('경복궁', PLACES, getProvince, getHubLabel, 'ko').some((p) => p.id === 'sl-007'));
  assert.ok(searchPlaces('Gyeongbokgung', PLACES, getProvince, getHubLabel, 'en').some((p) => p.id === 'sl-007'));
  assert.ok(searchPlaces('城山日出峰', PLACES, getProvince, getHubLabel, 'ja').some((p) => p.id === 'jj-001'));
  assert.ok(searchPlaces('海云台', PLACES, getProvince, getHubLabel, 'zh').some((p) => p.id === 'bs-001'));
});

test('buildExternalMapUrl builds OpenStreetMap and Google Maps query URLs for Russia', () => {
  const kremlin = {
    id: 'ru-msk-01',
    city: 'RU_MOSCOW',
    cityKo: '모스크바',
    cityEn: 'Moscow',
    nameKo: '모스크바 크렘린',
    nameEn: 'Moscow Kremlin',
    categoryKo: '랜드마크',
    categoryEn: 'Landmark',
    district: '모스크바',
    hours: '10:00-17:00',
    price: 'RUB 1000',
    durationMinutes: 120,
    address: 'Moscow, 103132',
    addressEn: 'Moscow, 103132',
    searchQuery: '모스크바 크렘린',
    searchQueryEn: 'Moscow Kremlin',
    lat: 55.752,
    lng: 37.6175,
    highlightKo: '',
    highlightEn: '',
    photos: [],
    tags: [],
  };

  const osmUrl = buildExternalMapUrl('osm', kremlin, 'ru');
  assert.equal(osmUrl, 'https://www.openstreetmap.org/?mlat=55.752&mlon=37.6175#map=16/55.752/37.6175');

  const googleRuUrl = buildExternalMapUrl('google', kremlin, 'ko');
  assert.equal(googleRuUrl, 'https://www.google.com/maps/search/?api=1&query=55.752,37.6175');
});

