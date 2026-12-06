import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTO_CACHE_KEY,
  cleanWikiKeyword,
  fetchPlacePhoto,
  getCachedPlacePhoto,
  isAllowedFreeLicense,
  normalizeHttpsUrl,
  resolvePlaceStaticPhotoUrl,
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

test('cleanWikiKeyword, stripHtmlTags, normalizeHttpsUrl, and resolvePlaceStaticPhotoUrl normalize cleanly', () => {
  assert.equal(cleanWikiKeyword('경복궁 (서울 종로)'), '경복궁');
  assert.equal(cleanWikiKeyword('성산일출봉（제주）'), '성산일출봉');
  assert.equal(
    stripHtmlTags('<a href="https://example.com">Kim &amp; Lee</a> (User:Kim)'),
    'Kim & Lee (User:Kim)'
  );
  assert.equal(
    normalizeHttpsUrl('http://upload.wikimedia.org/a.jpg'),
    'https://upload.wikimedia.org/a.jpg'
  );
  assert.equal(
    resolvePlaceStaticPhotoUrl({
      photos: ['http://thumb.wikimedia.org/gyeongbok.jpg'],
    }),
    'https://thumb.wikimedia.org/gyeongbok.jpg'
  );
  assert.equal(
    resolvePlaceStaticPhotoUrl({
      photos: [],
      imageUrl: 'http://upload.wikimedia.org/fallback.jpg',
    }),
    'https://upload.wikimedia.org/fallback.jpg'
  );
  assert.equal(
    resolvePlaceStaticPhotoUrl({
      photos: [],
      thumbnail: 'https://upload.wikimedia.org/thumb.jpg',
    }),
    'https://upload.wikimedia.org/thumb.jpg'
  );
  assert.equal(resolvePlaceStaticPhotoUrl({ photos: [] }), '');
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

test('fetchPlacePhoto returns curated static HTTPS photo immediately without network calls', async () => {
  const storage = createMemoryStorage();
  let fetchCalled = false;

  const photo = await fetchPlacePhoto(
    {
      id: 'sl-007',
      countryCode: 'KR',
      nameKo: '경복궁',
      nameEn: 'Gyeongbokgung Palace',
      lat: 37.5796,
      lng: 126.977,
      photos: ['http://thumb.wikimedia.org/gyeongbok.jpg'],
    },
    {
      fetchImpl: (async () => {
        fetchCalled = true;
        return new Response('{}', { status: 404 });
      }) as typeof fetch,
      storage,
      isOnline: false,
    }
  );

  assert.equal(fetchCalled, false);
  assert.deepEqual(photo, {
    imageUrl: 'https://thumb.wikimedia.org/gyeongbok.jpg',
    sourceType: 'wikimedia',
    attributionText: 'Wikimedia Commons',
    sourceUrl: '',
  });
});

test('KR Wikimedia pipeline resolves Wikipedia Action API -> Commons metadata and caches cleanly', async () => {
  const storage = createMemoryStorage();

  const wikiFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('ko.wikipedia.org')) {
      return new Response(JSON.stringify({ query: { pages: { '-1': { missing: '' } } } }), {
        status: 200,
      });
    }
    if (url.includes('en.wikipedia.org') && url.includes('/w/api.php')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '1': {
                pageimage: 'Test.jpg',
                thumbnail: { source: 'http://upload.wikimedia.org/test.jpg' },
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
    {
      id: 'kr-wiki-test',
      countryCode: 'KR',
      nameKo: '위키명소',
      nameEn: 'Wiki Spot',
      lat: 35.1,
      lng: 129.0,
    },
    { fetchImpl: wikiFetch, storage, isOnline: true }
  );

  assert.deepEqual(wikiPhoto, {
    imageUrl: 'https://upload.wikimedia.org/test.jpg',
    sourceType: 'wikimedia',
    attributionText: '© Photographer · CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
  });
  assert.ok(storage.getItem(PHOTO_CACHE_KEY));

  // Cached hit works offline
  const cached = getCachedPlacePhoto('kr-wiki-test', storage);
  assert.deepEqual(cached, { hit: true, data: wikiPhoto });
});

test('KR Wikimedia pipeline falls back to Wikipedia REST API summary and keeps thumbnail when Commons fails', async () => {
  const storage = createMemoryStorage();

  const restFetch = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes('/w/api.php')) {
      return new Response(JSON.stringify({ query: { pages: { '-1': { missing: '' } } } }), {
        status: 200,
      });
    }
    if (url.includes('ko.wikipedia.org/api/rest_v1/page/summary/')) {
      return new Response(
        JSON.stringify({
          type: 'standard',
          thumbnail: { source: 'http://thumb.wikimedia.org/ko-rest.jpg' },
          content_urls: { desktop: { page: 'https://ko.wikipedia.org/wiki/Test' } },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  const restPhoto = await fetchPlacePhoto(
    {
      id: 'kr-rest-test',
      countryCode: 'KR',
      nameKo: '테스트명소 (부산)',
      nameEn: 'Test Spot',
      lat: 35.1,
      lng: 129.0,
    },
    { fetchImpl: restFetch, storage, isOnline: true }
  );

  assert.deepEqual(restPhoto, {
    imageUrl: 'https://thumb.wikimedia.org/ko-rest.jpg',
    sourceType: 'wikimedia',
    attributionText: 'Wikipedia · Wikimedia Commons',
    sourceUrl: 'https://ko.wikipedia.org/wiki/Test',
  });
});

test('International Wikimedia photo pipeline resolves en->ru wikiTitle and skips empty wikiTitle cleanly', async () => {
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
    if (
      url.includes('en.wikipedia.org') &&
      (url.includes('Moscow%20Kremlin') || url.includes('Moscow_Kremlin'))
    ) {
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
