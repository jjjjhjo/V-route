import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTO_CACHE_KEY,
  cleanWikiKeyword,
  fetchPlacePhoto,
  getCachedPlacePhoto,
  getTourApiAttribution,
  isAllowedFreeLicense,
  normalizeHttpsUrl,
  stripHtmlTags,
} from './placePhoto.ts';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('cleanWikiKeyword, stripHtmlTags, normalizeHttpsUrl, and getTourApiAttribution format cleanly', () => {
  assert.equal(cleanWikiKeyword('경복궁 (서울 종로)'), '경복궁');
  assert.equal(cleanWikiKeyword('성산일출봉（제주）'), '성산일출봉');
  assert.equal(
    stripHtmlTags('<a href="https://example.com">Kim &amp; Lee</a> (User:Kim)'),
    'Kim & Lee (User:Kim)'
  );
  assert.equal(normalizeHttpsUrl('http://tong.visitkorea.or.kr/a.jpg'), 'https://tong.visitkorea.or.kr/a.jpg');
  assert.equal(
    getTourApiAttribution('Type1'),
    '자료제공: 한국관광공사 TourAPI · 공공누리 제1유형'
  );
  assert.equal(
    getTourApiAttribution('Type3'),
    '자료제공: 한국관광공사 TourAPI · 공공누리 제3유형(변경금지)'
  );
  assert.equal(getTourApiAttribution('Type4'), null);
});

test('isAllowedFreeLicense accepts free licenses and rejects NC/ND/KOGL2-4 licenses', () => {
  assert.equal(isAllowedFreeLicense('CC BY-SA 4.0'), true);
  assert.equal(isAllowedFreeLicense('CC BY 3.0'), true);
  assert.equal(isAllowedFreeLicense('CC0 1.0'), true);
  assert.equal(isAllowedFreeLicense('Public domain'), true);
  assert.equal(isAllowedFreeLicense('PD-self'), true);
  assert.equal(isAllowedFreeLicense('KOGL Type 1'), true);

  assert.equal(isAllowedFreeLicense('KOGL Type 2'), false);
  assert.equal(isAllowedFreeLicense('KOGL Type 4'), false);
  assert.equal(isAllowedFreeLicense('CC BY-NC 4.0'), false);
  assert.equal(isAllowedFreeLicense('CC BY-ND 4.0'), false);
  assert.equal(isAllowedFreeLicense('Copyrighted'), false);
});

test('Stage 1 TourAPI searchKeyword2 picks closest <=2km match and converts http to https', async () => {
  const storage = createMemoryStorage();
  const mockFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/api/tour') && new URL(url, 'https://vroute.test').searchParams.get('endpoint') === 'searchKeyword2') {
      return new Response(
        JSON.stringify({
          response: {
            header: { resultCode: '0000', resultMsg: 'OK' },
            body: {
              items: {
                item: [
                  {
                    firstimage: 'http://tong.visitkorea.or.kr/far.jpg',
                    cpyrhtDivCd: 'Type1',
                    mapx: '129.3500',
                    mapy: '35.5300',
                  },
                  {
                    firstimage: 'http://tong.visitkorea.or.kr/gyeongbok.jpg',
                    cpyrhtDivCd: 'Type3',
                    mapx: '126.9767',
                    mapy: '37.5760',
                  },
                ],
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const photo = await fetchPlacePhoto(
    { id: 'sl-007', nameKo: '경복궁', nameEn: 'Gyeongbokgung Palace', lat: 37.5796, lng: 126.977 },
    { fetchImpl: mockFetch, storage, isOnline: true }
  );

  assert.deepEqual(photo, {
    imageUrl: 'https://tong.visitkorea.or.kr/gyeongbok.jpg',
    sourceType: 'tourapi',
    attributionText: '자료제공: 한국관광공사 TourAPI · 공공누리 제3유형(변경금지)',
    sourceUrl: '',
  });
  assert.ok(storage.getItem(PHOTO_CACHE_KEY));
});

test('Stage 1b locationBasedList2 -> Stage 2 local webp -> Stage 3 Wikimedia fallback pipeline', async () => {
  const storage = createMemoryStorage();

  // Case A: searchKeyword2 misses -> locationBasedList2 succeeds
  const locFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/api/tour') && new URL(url, 'https://vroute.test').searchParams.get('endpoint') === 'searchKeyword2') {
      return new Response(JSON.stringify({ response: { body: { items: '' } } }), { status: 200 });
    }
    if (url.includes('/api/tour') && new URL(url, 'https://vroute.test').searchParams.get('endpoint') === 'locationBasedList2') {
      return new Response(
        JSON.stringify({
          response: {
            body: {
              items: {
                item: {
                  firstimage: 'https://tong.visitkorea.or.kr/nearby.jpg',
                  cpyrhtDivCd: 'Type1',
                  mapx: '126.98',
                  mapy: '37.58',
                },
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const locPhoto = await fetchPlacePhoto(
    { id: 'p-loc', nameKo: '근처명소', nameEn: 'Nearby', lat: 37.5801, lng: 126.9802 },
    { fetchImpl: locFetch, storage, isOnline: true }
  );
  assert.equal(locPhoto?.sourceType, 'tourapi');
  assert.equal(locPhoto?.imageUrl, 'https://tong.visitkorea.or.kr/nearby.jpg');

  // Case B: TourAPI misses -> local /images/places/{id}.webp succeeds
  const localFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/images/places/p-local.webp')) {
      return new Response(null, {
        status: 200,
        headers: { 'content-type': 'image/webp' },
      });
    }
    return new Response(JSON.stringify({ response: { body: { items: '' } } }), { status: 200 });
  }) as typeof fetch;

  const localPhoto = await fetchPlacePhoto(
    { id: 'p-local', nameKo: '로컬명소', nameEn: 'Local', lat: 37.5, lng: 127.0 },
    { fetchImpl: localFetch, storage, isOnline: true }
  );
  assert.deepEqual(localPhoto, {
    imageUrl: '/images/places/p-local.webp',
    sourceType: 'local',
    attributionText: '',
    sourceUrl: '',
  });

  // Case C: TourAPI & local miss -> Wikimedia Commons succeeds & caches cleanly
  const wikiFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/api/tour')) {
      return new Response(JSON.stringify({ response: { body: { items: '' } } }), { status: 200 });
    }
    if (url.includes('/images/places/')) {
      return new Response('<html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    }
    if (url.includes('ko.wikipedia.org')) {
      return new Response(JSON.stringify({ query: { pages: { '-1': { missing: '' } } } }), {
        status: 200,
      });
    }
    if (url.includes('en.wikipedia.org')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '1': {
                pageimage: 'Test.jpg',
                thumbnail: { source: 'https://upload.wikimedia.org/test.jpg' },
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    if (url.includes('commons.wikimedia.org')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '2': {
                imageinfo: [
                  {
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
                    extmetadata: {
                      Artist: { value: '<b>Photographer</b>' },
                      LicenseShortName: { value: 'CC BY-SA 4.0' },
                    },
                  },
                ],
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const wikiPhoto = await fetchPlacePhoto(
    { id: 'p-wiki', nameKo: '위키명소', nameEn: 'Wiki Spot', lat: 35.1, lng: 129.0 },
    { fetchImpl: wikiFetch, storage, isOnline: true }
  );
  assert.deepEqual(wikiPhoto, {
    imageUrl: 'https://upload.wikimedia.org/test.jpg',
    sourceType: 'wikimedia',
    attributionText: '© Photographer · CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
  });

  // Cached hit works offline
  const cached = getCachedPlacePhoto('p-wiki', storage);
  assert.deepEqual(cached, { hit: true, data: wikiPhoto });
});

test('TourAPI scoring prefers exact landmark attraction over closer event/food/shop items', async () => {
  const storage = createMemoryStorage();
  const mockFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/api/tour') && new URL(url, 'https://vroute.test').searchParams.get('endpoint') === 'searchKeyword2') {
      return new Response(
        JSON.stringify({
          response: {
            body: {
              items: {
                item: [
                  {
                    title: '경복궁 생과방',
                    contenttypeid: '15',
                    firstimage: 'https://tong.visitkorea.or.kr/food-event.jpg',
                    cpyrhtDivCd: 'Type3',
                    mapx: '126.97672186606',
                    mapy: '37.57603070005',
                  },
                  {
                    title: '경복궁',
                    contenttypeid: '12',
                    firstimage: 'https://tong.visitkorea.or.kr/palace-main.jpg',
                    cpyrhtDivCd: 'Type1',
                    mapx: '126.9767218661',
                    mapy: '37.5760307000',
                  },
                  {
                    title: '한복남 경복궁점',
                    contenttypeid: '12',
                    firstimage: 'https://tong.visitkorea.or.kr/rental-shop.jpg',
                    cpyrhtDivCd: 'Type3',
                    mapx: '126.9795',
                    mapy: '37.5795',
                  },
                ],
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const photo = await fetchPlacePhoto(
    { id: 'sl-007', nameKo: '경복궁', nameEn: 'Gyeongbokgung Palace', lat: 37.5796, lng: 126.977 },
    { fetchImpl: mockFetch, storage, isOnline: true }
  );

  assert.deepEqual(photo, {
    imageUrl: 'https://tong.visitkorea.or.kr/palace-main.jpg',
    sourceType: 'tourapi',
    attributionText: '자료제공: 한국관광공사 TourAPI · 공공누리 제1유형',
    sourceUrl: '',
  });
});

test('Russia Wikimedia photo pipeline resolves en->ru wikiTitle and skips empty wikiTitle cleanly', async () => {
  const storage = createMemoryStorage();
  let fetchCalled = false;

  const noWikiResult = await fetchPlacePhoto(
    {
      id: 'ru-msk-15',
      city: 'RU_MOSCOW',
      nameKo: '카페 푸시킨',
      nameEn: 'Cafe Pushkin',
      wikiTitle: '',
      lat: 55.7642,
      lng: 37.6041,
    },
    {
      fetchImpl: (async () => {
        fetchCalled = true;
        return new Response('{}', { status: 404 });
      }) as typeof fetch,
      storage,
      isOnline: true,
    }
  );
  assert.equal(noWikiResult, null);
  assert.equal(fetchCalled, false);

  const ruWikiFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('en.wikipedia.org') && (url.includes('Moscow%20Kremlin') || url.includes('Moscow_Kremlin'))) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '10': {
                pageimage: 'Kremlin.jpg',
                thumbnail: { source: 'https://upload.wikimedia.org/kremlin.jpg' },
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    if (url.includes('commons.wikimedia.org')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '20': {
                imageinfo: [
                  {
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Kremlin.jpg',
                    extmetadata: {
                      Artist: { value: 'Traveler' },
                      LicenseShortName: { value: 'CC BY 4.0' },
                    },
                  },
                ],
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const ruPhoto = await fetchPlacePhoto(
    {
      id: 'ru-msk-01',
      city: 'RU_MOSCOW',
      nameKo: '모스크바 크렘린',
      nameEn: 'Moscow Kremlin',
      wikiTitle: 'Moscow Kremlin',
      lat: 55.752,
      lng: 37.6175,
    },
    { fetchImpl: ruWikiFetch, storage, isOnline: true }
  );

  assert.deepEqual(ruPhoto, {
    imageUrl: 'https://upload.wikimedia.org/kremlin.jpg',
    sourceType: 'wikimedia',
    attributionText: '© Traveler · CC BY 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kremlin.jpg',
  });
});


