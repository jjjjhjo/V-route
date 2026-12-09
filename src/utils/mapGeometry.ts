import type { CountryCode, GeoBounds, LanguageCode, MapProvider, PlaceItem, ProvinceItem } from '../types/kroute.ts';
import { projectGeoPoint, type ProvinceGeoShape } from './geoProjector.ts';

export type LabelSide = 'top' | 'bottom' | 'left' | 'right';

export interface ProjectedPlacePin {
  place: PlaceItem;
  rawX: number;
  rawY: number;
  x: number;
  y: number;
  labelSide: LabelSide;
  isInset: boolean;
}

export interface OverviewProvincePin {
  province: ProvinceItem;
  rawX: number;
  rawY: number;
  x: number;
  y: number;
  labelSide: LabelSide;
}

export interface BridgeGeometry {
  startX: number;
  mainPath: string;
  glowPath: string;
}

const DEFAULT_KOREA_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 125.1,
  maxLon: 132.15,
  minLat: 32.95,
  maxLat: 38.75,
};

const DEFAULT_KOREA_OVERVIEW_VIEWBOX = { width: 360, height: 400 };
const DEFAULT_PROVINCE_MAP_VIEWBOX = { width: 360, height: 250 };

const OVERVIEW_LABEL_SIDES: Record<string, LabelSide> = {
  INCHEON: 'left',
  SEOUL: 'top',
  GYEONGGI: 'right',
  GANGWON: 'top',
  SEJONG: 'top',
  DAEJEON: 'right',
  CHUNGBUK: 'right',
  CHUNGNAM: 'left',
  JEONBUK: 'left',
  GWANGJU: 'left',
  JEONNAM: 'bottom',
  DAEGU: 'top',
  GYEONGBUK: 'right',
  ULSAN: 'right',
  BUSAN: 'right',
  GYEONGNAM: 'left',
  JEJU: 'bottom',
  JP_TOKYO: 'right',
  JP_OSAKA: 'bottom',
  JP_KYOTO: 'top',
  JP_FUKUOKA: 'left',
  JP_HOKKAIDO: 'right',
  SG_MARINA: 'top',
  SG_CHINATOWN: 'left',
  SG_ORCHARD: 'top',
  SG_KAMPONG: 'right',
  SG_SENTOSA: 'bottom',
  SG_EASTCOAST: 'right',
  HK_CENTRAL: 'left',
  HK_WANCHAI: 'bottom',
  HK_TST: 'top',
  HK_MONGKOK: 'top',
  HK_SOUTH: 'bottom',
  HK_LANTAU: 'left',
  MO_OLDTOWN: 'top',
  MO_HARBOUR: 'right',
  MO_TAIPA: 'right',
  MO_COTAI: 'bottom',
  TW_TAIPEI: 'top',
  TW_NEWTAIPEI: 'right',
  TW_TAICHUNG: 'left',
  TW_TAINAN: 'left',
  TW_KAOHSIUNG: 'bottom',
  TH_BANGKOK: 'left',
  TH_CHIANGMAI: 'top',
  TH_PHUKET: 'left',
  TH_PATTAYA: 'right',
  TH_KRABI: 'right',
  VN_DANANG: 'right',
  VN_HANOI: 'top',
  VN_HOCHIMINH: 'left',
  VN_NHATRANG: 'right',
  VN_PHUQUOC: 'left',
  PH_CEBU: 'right',
  PH_BOHOL: 'right',
  PH_MANILA: 'left',
  PH_BORACAY: 'top',
  PH_PALAWAN: 'left',
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Number(value.toFixed(1));
}

function resolvePinCollisions(
  pins: { x: number; y: number; locked?: boolean }[],
  minDist: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  avoidBox?: { x: number; y: number; w: number; h: number }
): void {
  const iterations = 28;
  for (let step = 0; step < iterations; step += 1) {
    for (let i = 0; i < pins.length; i += 1) {
      if (pins[i].locked) continue;
      for (let j = i + 1; j < pins.length; j += 1) {
        if (pins[j].locked) continue;
        let dx = pins[j].x - pins[i].x;
        let dy = pins[j].y - pins[i].y;
        let dist = Math.hypot(dx, dy);

        if (dist < 0.01) {
          const angle = ((i * 137.5 + j * 43) * Math.PI) / 180;
          dx = Math.cos(angle);
          dy = Math.sin(angle);
          dist = 1;
        }

        if (dist < minDist) {
          const push = (minDist - dist) * 0.54;
          const nx = dx / dist;
          const ny = dy / dist;
          pins[i].x -= nx * push;
          pins[i].y -= ny * push;
          pins[j].x += nx * push;
          pins[j].y += ny * push;
        }
      }
    }

    for (const pin of pins) {
      if (pin.locked) continue;
      pin.x = clamp(pin.x, bounds.minX, bounds.maxX);
      pin.y = clamp(pin.y, bounds.minY, bounds.maxY);

      if (avoidBox) {
        const pad = 10;
        const left = avoidBox.x - pad;
        const right = avoidBox.x + avoidBox.w + pad;
        const top = avoidBox.y - pad;
        const bottom = avoidBox.y + avoidBox.h + pad;
        if (pin.x > left && pin.x < right && pin.y > top && pin.y < bottom) {
          const dLeft = pin.x - left;
          const dTop = bottom - pin.y;
          if (dLeft < dTop) {
            pin.x = left;
          } else {
            pin.y = bottom;
          }
        }
      }
    }
  }
}

export function getOverviewProvincePins(
  provinces: ProvinceItem[],
  bounds: GeoBounds = DEFAULT_KOREA_OVERVIEW_BOUNDS,
  viewbox: { width: number; height: number } = DEFAULT_KOREA_OVERVIEW_VIEWBOX
): OverviewProvincePin[] {
  const projected = provinces.map((province) => {
    const pt = projectGeoPoint(
      province.pinLat,
      province.pinLng,
      bounds,
      viewbox.width,
      viewbox.height,
      18
    );
    return {
      province,
      rawX: pt.x,
      rawY: pt.y,
      x: pt.x,
      y: pt.y,
      locked: province.id === 'JEJU',
    };
  });

  resolvePinCollisions(projected, 17, {
    minX: 24,
    maxX: viewbox.width - 24,
    minY: 22,
    maxY: viewbox.height - 20,
  });

  return projected.map((item) => ({
    province: item.province,
    rawX: item.rawX,
    rawY: item.rawY,
    x: round1(item.x),
    y: round1(item.y),
    labelSide: OVERVIEW_LABEL_SIDES[item.province.id] ?? 'top',
  }));
}

function choosePlaceLabelSide(
  pin: { x: number; y: number; isInset: boolean },
  others: { x: number; y: number }[],
  viewbox: { width: number; height: number }
): LabelSide {
  if (pin.isInset) return 'bottom';

  const candidates: { side: LabelSide; ox: number; oy: number }[] = [
    { side: 'top', ox: 0, oy: -18 },
    { side: 'bottom', ox: 0, oy: 20 },
    { side: 'right', ox: 28, oy: 0 },
    { side: 'left', ox: -28, oy: 0 },
  ];

  let bestSide: LabelSide = 'top';
  let bestScore = -Infinity;

  for (const candidate of candidates) {
    const lx = pin.x + candidate.ox;
    const ly = pin.y + candidate.oy;

    let edgePenalty = 0;
    if (lx < 36) edgePenalty += 60;
    if (lx > viewbox.width - 36) edgePenalty += 60;
    if (ly < 20) edgePenalty += 60;
    if (ly > viewbox.height - 16) edgePenalty += 60;

    let minNeighborDist = Infinity;
    for (const other of others) {
      if (other === pin) continue;
      const d = Math.hypot(lx - other.x, ly - other.y);
      if (d < minNeighborDist) minNeighborDist = d;
    }

    const sideBonus = candidate.side === 'top' ? 6 : candidate.side === 'bottom' ? 4 : 0;
    const score = minNeighborDist + sideBonus - edgePenalty;
    if (score > bestScore) {
      bestScore = score;
      bestSide = candidate.side;
    }
  }

  return bestSide;
}

export function getProvincePlacePositions(
  provinceId: string,
  places: PlaceItem[],
  shapesMap?: Record<string, ProvinceGeoShape>,
  viewbox: { width: number; height: number } = DEFAULT_PROVINCE_MAP_VIEWBOX
): ProjectedPlacePin[] {
  const shape = shapesMap?.[provinceId];
  if (!shape || places.length === 0) return [];

  const insetMap = new Map<string, { x: number; y: number }>();
  if (shape.eastSeaInset) {
    for (const island of shape.eastSeaInset.islands) {
      insetMap.set(island.id, { x: island.x, y: island.y });
    }
  }

  const working = places.map((place) => {
    const inset = insetMap.get(place.id);
    if (inset) {
      return {
        place,
        rawX: inset.x,
        rawY: inset.y,
        x: inset.x,
        y: inset.y,
        locked: true,
        isInset: true,
      };
    }

    const pt = projectGeoPoint(
      place.lat,
      place.lng,
      shape.bounds,
      viewbox.width,
      viewbox.height,
      24
    );
    return {
      place,
      rawX: pt.x,
      rawY: pt.y,
      x: pt.x,
      y: pt.y,
      locked: false,
      isInset: false,
    };
  });

  resolvePinCollisions(
    working,
    15.5,
    {
      minX: 22,
      maxX: viewbox.width - 22,
      minY: 22,
      maxY: viewbox.height - 20,
    },
    shape.eastSeaInset?.box
  );

  return working.map((item) => ({
    place: item.place,
    rawX: item.rawX,
    rawY: item.rawY,
    x: round1(item.x),
    y: round1(item.y),
    labelSide: choosePlaceLabelSide(item, working, viewbox),
    isInset: item.isInset,
  }));
}

export function computePinRatioX(
  pinRect: { left: number; width: number },
  containerRect: { left: number; width: number }
): number {
  if (!Number.isFinite(containerRect.width) || containerRect.width <= 0) {
    return 180;
  }
  const pinCenterX = pinRect.left + pinRect.width / 2;
  const ratio = (pinCenterX - containerRect.left) / containerRect.width;
  return clamp(Number((ratio * 360).toFixed(2)), 14, 346);
}

export function computeBridgePaths(startX: number): BridgeGeometry {
  const safeX = Number.isFinite(startX) ? clamp(Number(startX.toFixed(2)), 14, 346) : 180;
  const path = `M ${safeX} 2 C ${safeX} 14, 180 20, 180 31`;
  return {
    startX: safeX,
    mainPath: path,
    glowPath: path,
  };
}

export function buildExternalMapUrl(
  provider: MapProvider,
  place: Pick<PlaceItem, 'searchQuery' | 'searchQueryEn' | 'lat' | 'lng' | 'nameKo' | 'nameEn'> & {
    countryCode?: CountryCode;
    provinceCode?: string;
    city?: string;
    id?: string;
  },
  lang: LanguageCode
): string {
  const koLabel = place.nameKo || place.searchQuery;
  const googleLabel =
    lang === 'ko'
      ? place.nameKo || place.searchQuery
      : place.nameEn || place.searchQueryEn || place.searchQuery;
  const hasCoords = Number.isFinite(place.lat) && Number.isFinite(place.lng);
  const isRussia =
    place.countryCode === 'RU' ||
    Boolean(place.provinceCode?.startsWith('RU_')) ||
    Boolean(place.city?.startsWith('RU_')) ||
    Boolean(place.id?.startsWith('ru-'));
  const isJapan =
    place.countryCode === 'JP' ||
    Boolean(place.provinceCode?.startsWith('JP_')) ||
    Boolean(place.city?.startsWith('JP_')) ||
    Boolean(place.id?.startsWith('jp-'));
  const isSingapore =
    place.countryCode === 'SG' ||
    Boolean(place.provinceCode?.startsWith('SG_')) ||
    Boolean(place.city?.startsWith('SG_')) ||
    Boolean(place.id?.startsWith('sg-'));
  const isHongKong =
    place.countryCode === 'HK' ||
    Boolean(place.provinceCode?.startsWith('HK_')) ||
    Boolean(place.city?.startsWith('HK_')) ||
    Boolean(place.id?.startsWith('hk-'));
  const isMacau =
    place.countryCode === 'MO' ||
    Boolean(place.provinceCode?.startsWith('MO_')) ||
    Boolean(place.city?.startsWith('MO_')) ||
    Boolean(place.id?.startsWith('mo-'));
  const isTaiwan =
    place.countryCode === 'TW' ||
    Boolean(place.provinceCode?.startsWith('TW_')) ||
    Boolean(place.city?.startsWith('TW_')) ||
    Boolean(place.id?.startsWith('tw-'));
  const isThailand =
    place.countryCode === 'TH' ||
    Boolean(place.provinceCode?.startsWith('TH_')) ||
    Boolean(place.city?.startsWith('TH_')) ||
    Boolean(place.id?.startsWith('th-'));
  const isVietnam =
    place.countryCode === 'VN' ||
    Boolean(place.provinceCode?.startsWith('VN_')) ||
    Boolean(place.city?.startsWith('VN_')) ||
    Boolean(place.id?.startsWith('vn-'));
  const isPhilippines =
    place.countryCode === 'PH' ||
    Boolean(place.provinceCode?.startsWith('PH_')) ||
    Boolean(place.city?.startsWith('PH_')) ||
    Boolean(place.id?.startsWith('ph-'));
  const isAustralia =
    place.countryCode === 'AU' ||
    Boolean(place.provinceCode?.startsWith('AU_')) ||
    Boolean(place.city?.startsWith('AU_')) ||
    Boolean(place.id?.startsWith('au-'));
  const isFrance =
    place.countryCode === 'FR' ||
    Boolean(place.provinceCode?.startsWith('FR_')) ||
    Boolean(place.city?.startsWith('FR_')) ||
    Boolean(place.id?.startsWith('fr-'));
  const isItaly =
    place.countryCode === 'IT' ||
    Boolean(place.provinceCode?.startsWith('IT_')) ||
    Boolean(place.city?.startsWith('IT_')) ||
    Boolean(place.id?.startsWith('it-'));

  if (provider === 'yandex') {
    if (hasCoords) {
      return `https://yandex.com/maps/?pt=${place.lng},${place.lat}&z=16&l=map`;
    }
    return `https://yandex.com/maps/?text=${encodeURIComponent(googleLabel)}`;
  }

  if (provider === 'apple') {
    if (hasCoords) {
      return `https://maps.apple.com/?ll=${place.lat},${place.lng}&q=${encodeURIComponent(googleLabel)}`;
    }
    return `https://maps.apple.com/?q=${encodeURIComponent(googleLabel)}`;
  }

  if (provider === 'osm') {
    if (hasCoords) {
      return `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=16/${place.lat}/${place.lng}`;
    }
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(googleLabel)}`;
  }

  if (provider === 'naver') {
    if (hasCoords) {
      return `https://map.naver.com/p/directions/-/${place.lng},${place.lat},${encodeURIComponent(koLabel)}/-/transit?c=${place.lng},${place.lat},15,0,0,0,dh`;
    }
    return `https://map.naver.com/p/search/${encodeURIComponent(place.searchQuery)}`;
  }

  if (provider === 'kakao') {
    if (hasCoords) {
      return `https://map.kakao.com/link/to/${encodeURIComponent(koLabel)},${place.lat},${place.lng}`;
    }
    return `https://map.kakao.com/link/search/${encodeURIComponent(place.searchQuery)}`;
  }

  if (hasCoords) {
    if (isRussia) {
      return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
    }
    if (
      isJapan ||
      isSingapore ||
      isHongKong ||
      isMacau ||
      isTaiwan ||
      isThailand ||
      isVietnam ||
      isPhilippines ||
      isAustralia ||
      isFrance ||
      isItaly
    ) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(googleLabel)}&query_place_id=&center=${place.lat},${place.lng}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&query=${encodeURIComponent(googleLabel)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(googleLabel)}`;
}

export type SocialReviewProvider =
  | 'naverPlace'
  | 'instagram'
  | 'tiktokYoutube'
  | 'naverBlog'
  | 'googleYandexReview'
  | 'googleReview';

export function buildExternalSocialUrl(
  provider: SocialReviewProvider,
  place: Pick<PlaceItem, 'nameKo' | 'nameEn' | 'searchQuery' | 'cityKo'> & {
    cityEn?: string;
    countryCode?: CountryCode;
    provinceCode?: string;
    city?: string;
    id?: string;
  },
  lang: LanguageCode
): string {
  const koName = (place.nameKo || place.searchQuery || '').trim();
  const enName = (place.nameEn || koName).trim();
  const cityKo = (place.cityKo || '').trim();
  const cityEn = (place.cityEn || cityKo).trim();
  const isRussia =
    place.countryCode === 'RU' ||
    Boolean(place.provinceCode?.startsWith('RU_')) ||
    Boolean(place.city?.startsWith('RU_')) ||
    Boolean(place.id?.startsWith('ru-'));
  const isJapan =
    place.countryCode === 'JP' ||
    Boolean(place.provinceCode?.startsWith('JP_')) ||
    Boolean(place.city?.startsWith('JP_')) ||
    Boolean(place.id?.startsWith('jp-'));
  const isSingapore =
    place.countryCode === 'SG' ||
    Boolean(place.provinceCode?.startsWith('SG_')) ||
    Boolean(place.city?.startsWith('SG_')) ||
    Boolean(place.id?.startsWith('sg-'));
  const isHongKong =
    place.countryCode === 'HK' ||
    Boolean(place.provinceCode?.startsWith('HK_')) ||
    Boolean(place.city?.startsWith('HK_')) ||
    Boolean(place.id?.startsWith('hk-'));
  const isMacau =
    place.countryCode === 'MO' ||
    Boolean(place.provinceCode?.startsWith('MO_')) ||
    Boolean(place.city?.startsWith('MO_')) ||
    Boolean(place.id?.startsWith('mo-'));
  const isTaiwan =
    place.countryCode === 'TW' ||
    Boolean(place.provinceCode?.startsWith('TW_')) ||
    Boolean(place.city?.startsWith('TW_')) ||
    Boolean(place.id?.startsWith('tw-'));
  const isThailand =
    place.countryCode === 'TH' ||
    Boolean(place.provinceCode?.startsWith('TH_')) ||
    Boolean(place.city?.startsWith('TH_')) ||
    Boolean(place.id?.startsWith('th-'));
  const isVietnam =
    place.countryCode === 'VN' ||
    Boolean(place.provinceCode?.startsWith('VN_')) ||
    Boolean(place.city?.startsWith('VN_')) ||
    Boolean(place.id?.startsWith('vn-'));
  const isPhilippines =
    place.countryCode === 'PH' ||
    Boolean(place.provinceCode?.startsWith('PH_')) ||
    Boolean(place.city?.startsWith('PH_')) ||
    Boolean(place.id?.startsWith('ph-'));
  const isAustralia =
    place.countryCode === 'AU' ||
    Boolean(place.provinceCode?.startsWith('AU_')) ||
    Boolean(place.city?.startsWith('AU_')) ||
    Boolean(place.id?.startsWith('au-'));
  const isFrance =
    place.countryCode === 'FR' ||
    Boolean(place.provinceCode?.startsWith('FR_')) ||
    Boolean(place.city?.startsWith('FR_')) ||
    Boolean(place.id?.startsWith('fr-'));
  const isItaly =
    place.countryCode === 'IT' ||
    Boolean(place.provinceCode?.startsWith('IT_')) ||
    Boolean(place.city?.startsWith('IT_')) ||
    Boolean(place.id?.startsWith('it-'));

  if (provider === 'naverPlace') {
    const q = cityKo && !koName.includes(cityKo) ? `${cityKo} ${koName}` : koName;
    return `https://map.naver.com/p/search/${encodeURIComponent(q)}`;
  }

  if (provider === 'naverBlog') {
    const blogQuery = `${koName} ${cityKo} 후기`.trim().replace(/\s+/g, ' ');
    return `https://search.naver.com/search.naver?where=blog&query=${encodeURIComponent(blogQuery)}`;
  }

  if (provider === 'googleYandexReview') {
    const q = `${enName} ${cityEn} review yandex maps`.trim().replace(/\s+/g, ' ');
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  if (provider === 'googleReview') {
    const q = `${enName} ${cityEn} review`.trim().replace(/\s+/g, ' ');
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  if (provider === 'instagram') {
    const baseTagSource =
      (isRussia ||
        isJapan ||
        isSingapore ||
        isHongKong ||
        isMacau ||
        isTaiwan ||
        isThailand ||
        isVietnam ||
        isPhilippines ||
        isAustralia ||
        isFrance ||
        isItaly) &&
      lang !== 'ko'
        ? enName
        : koName;
    const rawTag = baseTagSource.replace(/[^a-zA-Z0-9가-힣ぁ-んァ-ヶ一-龯а-яА-ЯёЁ]/g, '');
    return `https://www.instagram.com/explore/tags/${encodeURIComponent(rawTag || enName)}/`;
  }

  const query = lang === 'ko' ? `${koName} 후기` : `${enName} review`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function normalizeSearchText(value: string): string {
  return (value || '').toLowerCase().replace(/[^a-z0-9가-힣ぁ-んァ-ヶ一-龯а-яё]/gi, '');
}

export function searchPlaces(
  query: string,
  places: PlaceItem[],
  getProvinceFn: (id: string) => ProvinceItem,
  getHubLabelFn: (cityId: string, hubId: string, lang: LanguageCode) => string,
  lang: LanguageCode
): PlaceItem[] {
  const normalized = normalizeSearchText(query.trim());
  if (!normalized) return [];

  return places
    .filter((place) => {
      const province = getProvinceFn(place.city);
      const hubText = [
        getHubLabelFn(place.city, place.district, lang),
        getHubLabelFn(place.city, place.district, 'ko'),
        getHubLabelFn(place.city, place.district, 'en'),
      ].join(' ');

      const haystack = [
        place.name.ko,
        place.name.en,
        place.name.ja,
        place.name.es,
        place.name.zh,
        place.name.ru,
        place.searchQuery,
        place.searchQueryEn,
        place.category[lang],
        place.category.ko,
        place.category.en,
        place.highlight[lang],
        province.name[lang],
        province.name.ko,
        province.name.en,
        hubText,
      ]
        .filter(Boolean)
        .join(' ');

      return normalizeSearchText(haystack).includes(normalized);
    })
    .slice(0, 12);
}
