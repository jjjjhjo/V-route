export interface GeoSearchResultItem {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  type: string;
  countryCode: string;
}

export interface GeoSearchResponse {
  items: GeoSearchResultItem[];
}

export async function handleGeoSearchRequest(queryParam: unknown): Promise<{
  status: number;
  body: GeoSearchResponse | { error: string; message: string };
}> {
  if (typeof queryParam !== 'string' || !queryParam.trim()) {
    return {
      status: 200,
      body: { items: [] },
    };
  }

  const query = queryParam.trim().slice(0, 100).replace(/[<>'"\\]/g, '');
  if (!query) {
    return {
      status: 200,
      body: { items: [] },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('format', 'json');
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '5');
    url.searchParams.set('addressdetails', '1');

    const res = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'VRoute-Travel-Planner/1.0 (https://v-route.ai.studio)',
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return { status: 200, body: { items: [] } };
    }

    const data = (await res.json()) as Array<{
      place_id?: number | string;
      name?: string;
      display_name?: string;
      lat?: string;
      lon?: string;
      type?: string;
      address?: { country_code?: string };
    }>;

    if (!Array.isArray(data)) {
      return { status: 200, body: { items: [] } };
    }

    const items: GeoSearchResultItem[] = data
      .filter((item) => item && item.lat && item.lon)
      .map((item) => ({
        id: `geo-${item.place_id || Math.random().toString(36).slice(2, 9)}`,
        name: item.name || (item.display_name ? item.display_name.split(',')[0] : query),
        displayName: item.display_name || item.name || query,
        lat: Number.parseFloat(item.lat || '0'),
        lng: Number.parseFloat(item.lon || '0'),
        type: item.type || 'place',
        countryCode: (item.address?.country_code || '').toUpperCase(),
      }))
      .filter((item) => !Number.isNaN(item.lat) && !Number.isNaN(item.lng));

    return {
      status: 200,
      body: { items },
    };
  } catch {
    clearTimeout(timeoutId);
    return {
      status: 200,
      body: { items: [] },
    };
  }
}
