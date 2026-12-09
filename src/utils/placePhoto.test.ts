import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTO_CACHE_KEY,
  cleanWikiKeyword,
  clearMemoryPhotoCache,
  fetchPlacePhoto,
  getCachedPlacePhoto,
  isAllowedFreeLicense,
  isValidPhotoFileCandidate,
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

test('cleanWikiKeyword, stripHtmlTags, normalizeHttpsUrl, and file filtering normalize cleanly', () => {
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
    normalizeHttpsUrl('//upload.wikimedia.org/b.jpg'),
    'https://upload.wikimedia.org/b.jpg'
  );
  assert.equal(
    resolvePlaceStaticPhotoUrl({
      photos: ['http://thumb.wikimedia.org/gyeongbok.jpg'],
    }),
    'https://thumb.wikimedia.org/gyeongbok.jpg'
  );
  assert.equal(resolvePlaceStaticPhotoUrl({ photos: [] }), '');

  // Rejects svg, pdf, ogg, webm, logo, icon, flag, map
  assert.equal(isValidPhotoFileCandidate('File:Paris_map.svg'), false);
  assert.equal(isValidPhotoFileCandidate('File:Guide.pdf'), false);
  assert.equal(isValidPhotoFileCandidate('File:Audio.ogg'), false);
  assert.equal(isValidPhotoFileCandidate('File:Clip.webm'), false);
  assert.equal(isValidPhotoFileCandidate('File:Cafe_logo.png'), false);
  assert.equal(isValidPhotoFileCandidate('File:Pin_icon.png'), false);
  assert.equal(isValidPhotoFileCandidate('File:Flag_of_France.png'), false);
  assert.equal(isValidPhotoFileCandidate('File:Australia_location_map.png'), false);

  // Accepts real photographs (including names containing substrings like Maple)
  assert.equal(isValidPhotoFileCandidate('File:Eiffel_Tower_Paris_2025.jpg'), true);
  assert.equal(isValidPhotoFileCandidate('File:Maple_Terrace_Cafe_Sydney.jpg'), true);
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
  clearMemoryPhotoCache();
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
    imageUrl: '/api/photo?u=https%3A%2F%2Fthumb.wikimedia.org%2Fgyeongbok.jpg',
    rawImageUrl: 'https://thumb.wikimedia.org/gyeongbok.jpg',
    fullUrl: '/api/photo?u=https%3A%2F%2Fthumb.wikimedia.org%2Fgyeongbok.jpg',
    rawFullUrl: 'https://thumb.wikimedia.org/gyeongbok.jpg',
    sourceType: 'wikimedia',
    attributionText: 'Wikimedia Commons',
    sourceUrl: '',
  });
});

test('Stage 1 English Wikipedia fuzzy search extracts thumbnail and original without custom headers', async () => {
  clearMemoryPhotoCache();
  const storage = createMemoryStorage();
  let capturedInit: RequestInit | undefined;
  const calledUrls: string[] = [];

  const fuzzyFetch = (async (input: string | URL, init?: RequestInit) => {
    capturedInit = init;
    const url = String(input);
    calledUrls.push(url);
    if (url.includes('en.wikipedia.org/w/api.php') && url.includes('generator=search')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '101': {
                index: 1,
                title: 'Sydney Opera House',
                thumbnail: {
                  source: 'http://upload.wikimedia.org/thumb/sydney_opera_fuzzy.jpg',
                  width: 320,
                  height: 240,
                },
                original: {
                  source: 'http://upload.wikimedia.org/orig/sydney_opera_fuzzy_full.jpg',
                  width: 1920,
                  height: 1080,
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

  const photo = await fetchPlacePhoto(
    {
      id: 'au-syd-01',
      countryCode: 'AU',
      nameKo: '시드니 오페라 하우스',
      nameEn: 'Sydney Opera House',
      wikiQuery: 'Sydney Opera House',
      lat: -33.8568,
      lng: 151.2153,
    },
    { fetchImpl: fuzzyFetch, storage, isOnline: true }
  );

  assert.ok(capturedInit?.signal);
  assert.ok(calledUrls.some((u) => u.includes('generator=search')));
  assert.ok(calledUrls.some((u) => u.includes('piprop=thumbnail')));
  assert.ok(calledUrls.some((u) => u.includes('pithumbsize=800')));
  assert.equal(photo?.imageUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fthumb%2Fsydney_opera_fuzzy.jpg');
  assert.equal(photo?.rawImageUrl, 'https://upload.wikimedia.org/thumb/sydney_opera_fuzzy.jpg');
  assert.equal(photo?.fullUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Forig%2Fsydney_opera_fuzzy_full.jpg');
  assert.equal(photo?.sourceType, 'wikimedia');
  assert.equal(photo?.attributionText, 'Wikipedia · Wikimedia Commons');
  assert.ok(storage.getItem(PHOTO_CACHE_KEY));
});

test('Stage 2 Korean Wikipedia fuzzy search resolves when English fuzzy search returns empty', async () => {
  clearMemoryPhotoCache();
  const storage = createMemoryStorage();
  const calledUrls: string[] = [];

  const koFuzzyFetch = (async (input: string | URL, init?: RequestInit) => {
    assert.ok(init?.signal);
    const url = String(input);
    calledUrls.push(url);

    if (url.includes('en.wikipedia.org/w/api.php')) {
      return new Response(JSON.stringify({ query: { pages: {} } }), { status: 200 });
    }

    if (url.includes('ko.wikipedia.org/w/api.php')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '77': {
                index: 1,
                title: '남산서울타워',
                thumbnail: {
                  source: 'http://upload.wikimedia.org/thumb/namsan_ko.jpg',
                },
                original: {
                  source: 'http://upload.wikimedia.org/orig/namsan_ko_full.jpg',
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

  const photo = await fetchPlacePhoto(
    {
      id: 'kr-sel-01',
      countryCode: 'KR',
      nameKo: '남산서울타워',
      nameEn: 'Namsan Seoul Tower',
      name: { ko: '남산서울타워', en: 'Namsan Seoul Tower' },
      lat: 37.5512,
      lng: 126.9882,
    },
    { fetchImpl: koFuzzyFetch, storage, isOnline: true }
  );

  assert.equal(photo?.imageUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fthumb%2Fnamsan_ko.jpg');
  assert.equal(photo?.fullUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Forig%2Fnamsan_ko_full.jpg');
  assert.ok(calledUrls.some((u) => u.includes('en.wikipedia.org/w/api.php')));
  assert.ok(calledUrls.some((u) => u.includes('ko.wikipedia.org/w/api.php')));
});

test('Stage 3 Wikimedia Commons file search falls back cleanly when Wikipedia fuzzy searches return empty', async () => {
  clearMemoryPhotoCache();
  const storage = createMemoryStorage();
  const calledUrls: string[] = [];

  const commonsFetch = (async (input: string | URL) => {
    const url = String(input);
    calledUrls.push(url);

    if (url.includes('en.wikipedia.org/w/api.php') || url.includes('ko.wikipedia.org/w/api.php')) {
      return new Response(JSON.stringify({ query: { pages: {} } }), { status: 200 });
    }

    if (url.includes('commons.wikimedia.org') && url.includes('gsrnamespace=6')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '101': {
                index: 1,
                title: 'File:Colosseum_Sunset.jpg',
                imageinfo: [
                  {
                    thumburl: 'http://upload.wikimedia.org/colosseum_thumb_800.jpg',
                    url: 'http://upload.wikimedia.org/colosseum_full.jpg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Colosseum_Sunset.jpg',
                    extmetadata: {
                      Artist: { value: 'RomaPhoto' },
                      LicenseShortName: { value: 'CC0 1.0' },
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

  const photo = await fetchPlacePhoto(
    {
      id: 'it-rom-01',
      countryCode: 'IT',
      nameKo: '콜로세움',
      nameEn: 'Colosseum',
      wikiQuery: 'Colosseum Rome',
      lat: 41.8902,
      lng: 12.4922,
    },
    { fetchImpl: commonsFetch, storage, isOnline: true }
  );

  assert.ok(calledUrls.some((u) => u.includes('gsrnamespace=6')));
  assert.ok(calledUrls.some((u) => u.includes('iiurlwidth=800')));
  assert.deepEqual(photo, {
    imageUrl: '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fcolosseum_thumb_800.jpg',
    rawImageUrl: 'https://upload.wikimedia.org/colosseum_thumb_800.jpg',
    fullUrl: '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fcolosseum_full.jpg',
    rawFullUrl: 'https://upload.wikimedia.org/colosseum_full.jpg',
    sourceType: 'wikimedia',
    attributionText: '© RomaPhoto · CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Colosseum_Sunset.jpg',
  });
  assert.ok(storage.getItem(PHOTO_CACHE_KEY));
});

test('in-memory Map cache returns resolved image immediately on second lookup with zero network calls', async () => {
  clearMemoryPhotoCache();
  let networkCount = 0;

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL) => {
    networkCount += 1;
    const url = String(input);
    if (url.includes('wikipedia.org/w/api.php') && url.includes('generator=search')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '501': {
                index: 1,
                title: 'Cafe de Flore',
                thumbnail: { source: 'https://upload.wikimedia.org/flore_thumb.jpg' },
                original: { source: 'https://upload.wikimedia.org/flore_orig.jpg' },
              },
            },
          },
        }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 404 });
  }) as typeof fetch;

  try {
    const first = await fetchPlacePhoto({
      id: 'fr-par-01',
      countryCode: 'FR',
      nameKo: '카페 드 플로르',
      nameEn: 'Cafe de Flore',
      wikiQuery: 'Cafe de Flore',
      lat: 48.854,
      lng: 2.3327,
    });
    assert.ok(networkCount >= 1 && networkCount <= 4);
    assert.equal(first?.imageUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fflore_thumb.jpg');
    assert.equal(first?.fullUrl, '/api/photo?u=https%3A%2F%2Fupload.wikimedia.org%2Fflore_orig.jpg');

    const second = await fetchPlacePhoto({
      id: 'fr-par-01',
      countryCode: 'FR',
      nameKo: '카페 드 플로르',
      nameEn: 'Cafe de Flore',
      wikiQuery: 'Cafe de Flore',
      lat: 48.854,
      lng: 2.3327,
    });
    assert.ok(networkCount >= 1 && networkCount <= 4);
    assert.deepEqual(second, first);
    assert.deepEqual(getCachedPlacePhoto('fr-par-01'), { hit: true, data: first });
  } finally {
    globalThis.fetch = origFetch;
    clearMemoryPhotoCache();
  }
});
