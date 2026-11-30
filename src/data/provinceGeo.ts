import type { GeoBounds } from '../types/kroute';

export interface ProvinceGeoShape {
  bounds: GeoBounds;
  polygons: [number, number][][]; // [lat, lng][]
  cutouts?: [number, number][][]; // optional inner enclave boundary (e.g., Seoul inside Gyeonggi, Gwangju inside Jeonnam)
  rivers?: [number, number][][]; // optional river/waterway polyline
  eastSeaInset?: {
    box: { x: number; y: number; w: number; h: number };
    islands: { id: string; label: string; x: number; y: number; r: number }[];
  };
}

// National overview bounds covering Mainland South Korea + Jeju + Ulleungdo + Dokdo
export const KOREA_OVERVIEW_BOUNDS: GeoBounds = {
  minLon: 125.1,
  maxLon: 132.15,
  minLat: 32.95,
  maxLat: 38.75,
};

export const KOREA_OVERVIEW_VIEWBOX = { width: 360, height: 400 };
export const PROVINCE_MAP_VIEWBOX = { width: 360, height: 250 };

/**
 * Equirectangular projection adjusted by cos(36°) (~0.809) so Korea's aspect ratio is true-to-geography.
 */
export function projectGeoPoint(
  lat: number,
  lng: number,
  bounds: GeoBounds,
  width: number,
  height: number,
  padding = 18
): { x: number; y: number } {
  const cosLat = 0.809;
  const lonSpan = (bounds.maxLon - bounds.minLon) * cosLat;
  const latSpan = bounds.maxLat - bounds.minLat;
  const availW = width - padding * 2;
  const availH = height - padding * 2;
  const scale = Math.min(availW / lonSpan, availH / latSpan);

  const renderedW = lonSpan * scale;
  const renderedH = latSpan * scale;
  const offsetX = (width - renderedW) / 2;
  const offsetY = (height - renderedH) / 2;

  const x = offsetX + (lng - bounds.minLon) * cosLat * scale;
  const y = offsetY + (bounds.maxLat - lat) * scale;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

export function polygonToPath(
  points: [number, number][],
  bounds: GeoBounds,
  width: number,
  height: number,
  padding = 18,
  closed = true
): string {
  if (!points.length) return '';
  const projected = points.map(([lat, lng]) => projectGeoPoint(lat, lng, bounds, width, height, padding));
  const cmds = projected.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`);
  return closed ? `${cmds.join(' ')} Z` : cmds.join(' ');
}

// High-detail South Korea national coastline & islands in real WGS84 [lat, lng]
export const KOREA_MAINLAND_POLY: [number, number][] = [
  [37.90, 126.62], // Gimpo / Han estuary
  [38.05, 126.95], // Yeoncheon DMZ
  [38.30, 127.18], // Cheorwon
  [38.28, 127.68], // Hwacheon
  [38.35, 128.05], // Yanggu
  [38.61, 128.37], // Goseong DMZ
  [38.21, 128.60], // Sokcho
  [37.80, 128.91], // Gangneung
  [37.55, 129.12], // Donghae
  [37.24, 129.34], // Samcheok
  [36.99, 129.42], // Uljin
  [36.51, 129.45], // Yeongdeok
  [36.08, 129.58], // Homigot cape (Pohang)
  [35.95, 129.55], // Guryongpo
  [35.75, 129.48], // Gyeongju coast
  [35.49, 129.44], // Daewangam (Ulsan)
  [35.35, 129.36], // Ganjeolgot
  [35.16, 129.18], // Haeundae
  [35.07, 129.07], // Busan port / Yeongdo
  [35.02, 128.83], // Gadeokdo / Nakdong estuary
  [35.15, 128.65], // Jinhae
  [35.18, 128.57], // Masan
  [34.96, 128.44], // Goseong (Gyeongnam)
  [34.84, 128.43], // Tongyeong tip
  [34.93, 128.08], // Sacheon bay
  [34.85, 127.76], // Gwangyang bay
  [34.73, 127.77], // Yeosu peninsula
  [34.59, 127.80], // Hyangiram
  [34.85, 127.51], // Suncheon bay
  [34.52, 127.49], // Goheung tip
  [34.62, 127.15], // Boseong / Jangheung
  [34.39, 126.92], // Gangjin bay
  [34.30, 126.53], // Haenam Ttangkkeut
  [34.55, 126.35], // Jindo strait
  [34.79, 126.38], // Mokpo
  [35.02, 126.32], // Muan
  [35.33, 126.40], // Yeonggwang
  [35.53, 126.47], // Gochang
  [35.64, 126.46], // Byeonsan peninsula
  [35.98, 126.64], // Gunsan / Geum estuary
  [36.32, 126.51], // Daecheon
  [36.68, 126.14], // Taean peninsula
  [36.98, 126.35], // Seosan / Dangjin
  [36.99, 126.78], // Asan bay
  [37.21, 126.64], // Hwaseong
  [37.47, 126.60], // Incheon port
  [37.64, 126.56], // Gimpo coast
];

export const KOREA_ISLANDS_POLYS: { name: string; poly: [number, number][] }[] = [
  {
    name: 'Jeju',
    poly: [
      [33.50, 126.26],
      [33.56, 126.54],
      [33.55, 126.82],
      [33.46, 126.94],
      [33.32, 126.84],
      [33.23, 126.55],
      [33.22, 126.29],
      [33.32, 126.16],
    ],
  },
  {
    name: 'Udo',
    poly: [
      [33.52, 126.94],
      [33.52, 126.97],
      [33.49, 126.97],
      [33.49, 126.94],
    ],
  },
  {
    name: 'Ganghwa',
    poly: [
      [37.80, 126.36],
      [37.78, 126.52],
      [37.62, 126.53],
      [37.60, 126.36],
    ],
  },
  {
    name: 'Yeongjong',
    poly: [
      [37.51, 126.38],
      [37.51, 126.58],
      [37.43, 126.56],
      [37.44, 126.37],
    ],
  },
  {
    name: 'Anmyeondo',
    poly: [
      [36.58, 126.32],
      [36.58, 126.39],
      [36.38, 126.40],
      [36.41, 126.33],
    ],
  },
  {
    name: 'Jindo',
    poly: [
      [34.55, 126.15],
      [34.57, 126.33],
      [34.41, 126.32],
      [34.37, 126.14],
    ],
  },
  {
    name: 'Wando',
    poly: [
      [34.38, 126.64],
      [34.38, 126.78],
      [34.28, 126.76],
      [34.29, 126.65],
    ],
  },
  {
    name: 'Namhae',
    poly: [
      [34.86, 127.84],
      [34.84, 128.05],
      [34.72, 128.01],
      [34.74, 127.85],
    ],
  },
  {
    name: 'Geoje',
    poly: [
      [35.02, 128.62],
      [34.97, 128.73],
      [34.73, 128.67],
      [34.80, 128.53],
    ],
  },
  {
    name: 'Ulleungdo',
    poly: [
      [37.54, 130.80],
      [37.54, 130.92],
      [37.46, 130.91],
      [37.47, 130.79],
    ],
  },
  {
    name: 'Dokdo',
    poly: [
      [37.26, 131.84],
      [37.26, 131.90],
      [37.22, 131.90],
      [37.22, 131.84],
    ],
  },
];

// High-speed rail & regional spine connectors for visual clarity on Stage 1
export const KOREA_RAIL_SPINES: [number, number][][] = [
  [
    [37.5665, 126.978], // Seoul
    [36.3504, 127.3845], // Daejeon
    [35.8714, 128.6014], // Daegu
    [35.1796, 129.0756], // Busan
  ],
  [
    [36.3504, 127.3845], // Daejeon
    [35.8204, 127.1088], // Jeonju
    [35.1595, 126.8526], // Gwangju
  ],
  [
    [37.5665, 126.978], // Seoul
    [37.349, 127.951], // Wonju
    [37.7519, 128.8761], // Gangneung
  ],
];

// Authentic administrative boundaries & waterways for all 17 provinces/cities
export const PROVINCE_GEO_SHAPES: Record<string, ProvinceGeoShape> = {
  SEOUL: {
    bounds: { minLon: 126.75, maxLon: 127.2, minLat: 37.42, maxLat: 37.71 },
    polygons: [
      [
        [37.69, 127.04],
        [37.67, 127.11],
        [37.60, 127.12],
        [37.57, 127.18],
        [37.53, 127.17],
        [37.48, 127.16],
        [37.46, 127.08],
        [37.43, 127.03],
        [37.45, 126.96],
        [37.43, 126.90],
        [37.47, 126.82],
        [37.54, 126.77],
        [37.58, 126.80],
        [37.59, 126.88],
        [37.64, 126.91],
        [37.67, 126.98],
      ],
    ],
    rivers: [
      [
        [37.59, 126.80],
        [37.56, 126.89],
        [37.53, 126.93],
        [37.51, 126.99],
        [37.54, 127.05],
        [37.52, 127.11],
        [37.56, 127.18],
      ],
    ],
  },
  BUSAN: {
    bounds: { minLon: 128.78, maxLon: 129.32, minLat: 34.97, maxLat: 35.38 },
    polygons: [
      [
        [35.36, 129.22],
        [35.30, 129.27],
        [35.19, 129.24],
        [35.15, 129.17],
        [35.15, 129.11],
        [35.10, 129.10],
        [35.10, 129.03],
        [35.06, 129.02],
        [35.05, 128.97],
        [35.09, 128.88],
        [35.14, 128.84],
        [35.22, 128.88],
        [35.28, 129.01],
        [35.32, 129.12],
      ],
      // Yeongdo Island
      [
        [35.09, 129.04],
        [35.08, 129.08],
        [35.05, 129.09],
        [35.06, 129.05],
      ],
      // Gadeokdo Island
      [
        [35.06, 128.81],
        [35.05, 128.85],
        [34.99, 128.84],
        [35.01, 128.80],
      ],
    ],
    rivers: [
      [
        [35.28, 129.00],
        [35.18, 128.97],
        [35.10, 128.94],
        [35.05, 128.91],
      ],
    ],
  },
  INCHEON: {
    bounds: { minLon: 126.25, maxLon: 126.82, minLat: 37.33, maxLat: 37.84 },
    polygons: [
      // Mainland Incheon (Seo-gu, Jung-gu, Namdong, Yeonsu/Songdo)
      [
        [37.62, 126.60],
        [37.59, 126.75],
        [37.49, 126.78],
        [37.41, 126.77],
        [37.36, 126.66],
        [37.39, 126.60],
        [37.47, 126.59],
        [37.56, 126.60],
      ],
      // Yeongjongdo
      [
        [37.52, 126.36],
        [37.52, 126.58],
        [37.43, 126.57],
        [37.43, 126.35],
      ],
      // Ganghwado
      [
        [37.81, 126.34],
        [37.79, 126.53],
        [37.61, 126.54],
        [37.59, 126.35],
      ],
      // Seokmodo
      [
        [37.73, 126.28],
        [37.72, 126.34],
        [37.64, 126.34],
        [37.65, 126.28],
      ],
    ],
  },
  GYEONGGI: {
    bounds: { minLon: 126.58, maxLon: 127.85, minLat: 36.88, maxLat: 38.28 },
    polygons: [
      [
        [38.22, 127.08],
        [38.18, 127.38],
        [37.98, 127.58],
        [37.80, 127.72],
        [37.55, 127.80],
        [37.25, 127.75],
        [37.02, 127.60],
        [36.92, 127.32],
        [36.93, 126.82],
        [37.14, 126.66],
        [37.36, 126.66],
        [37.60, 126.62],
        [37.78, 126.64],
        [37.94, 126.74],
        [38.14, 126.95],
      ],
    ],
    cutouts: [
      // Seoul enclave inside Gyeonggi
      [
        [37.69, 127.04],
        [37.60, 127.14],
        [37.53, 127.17],
        [37.44, 127.05],
        [37.44, 126.90],
        [37.54, 126.78],
        [37.64, 126.91],
      ],
    ],
    rivers: [
      [
        [37.75, 127.52],
        [37.54, 127.32],
        [37.56, 127.18],
      ],
    ],
  },
  GANGWON: {
    bounds: { minLon: 127.1, maxLon: 129.46, minLat: 37.05, maxLat: 38.64 },
    polygons: [
      [
        [38.30, 127.18],
        [38.28, 127.70],
        [38.35, 128.05],
        [38.61, 128.37],
        [38.21, 128.60],
        [37.80, 128.91],
        [37.55, 129.12],
        [37.20, 129.36],
        [37.08, 129.18],
        [37.12, 128.50],
        [37.24, 127.72],
        [37.60, 127.45],
        [37.98, 127.45],
        [38.15, 127.16],
      ],
    ],
    rivers: [
      [
        [38.08, 127.76],
        [37.86, 127.70],
        [37.79, 127.52],
      ],
    ],
  },
  CHUNGBUK: {
    bounds: { minLon: 127.26, maxLon: 128.65, minLat: 36.02, maxLat: 37.28 },
    polygons: [
      [
        [37.22, 128.02],
        [37.18, 128.42],
        [37.01, 128.58],
        [36.74, 128.32],
        [36.66, 128.00],
        [36.44, 127.94],
        [36.12, 127.94],
        [36.05, 127.74],
        [36.26, 127.54],
        [36.46, 127.44],
        [36.64, 127.32],
        [36.94, 127.42],
        [37.12, 127.64],
      ],
    ],
    rivers: [
      [
        [37.02, 128.38],
        [37.00, 128.18],
        [36.98, 127.92],
      ],
    ],
  },
  CHUNGNAM: {
    bounds: { minLon: 126.05, maxLon: 127.45, minLat: 35.98, maxLat: 37.08 },
    polygons: [
      [
        [36.99, 126.35],
        [37.02, 126.82],
        [36.95, 127.18],
        [36.82, 127.34],
        [36.66, 127.22],
        [36.45, 127.24],
        [36.24, 127.34],
        [36.04, 127.14],
        [36.01, 126.66],
        [36.32, 126.50],
        [36.64, 126.34],
        [36.75, 126.12],
        [36.92, 126.20],
      ],
      // Anmyeondo
      [
        [36.59, 126.31],
        [36.58, 126.40],
        [36.40, 126.40],
        [36.42, 126.32],
      ],
    ],
    rivers: [
      [
        [36.46, 127.18],
        [36.30, 126.90],
        [36.05, 126.74],
      ],
    ],
  },
  DAEJEON: {
    bounds: { minLon: 127.24, maxLon: 127.56, minLat: 36.18, maxLat: 36.50 },
    polygons: [
      [
        [36.48, 127.39],
        [36.44, 127.49],
        [36.35, 127.53],
        [36.24, 127.49],
        [36.20, 127.39],
        [36.25, 127.29],
        [36.35, 127.26],
        [36.45, 127.32],
      ],
    ],
    rivers: [
      [
        [36.24, 127.35],
        [36.34, 127.38],
        [36.44, 127.41],
      ],
    ],
  },
  SEJONG: {
    bounds: { minLon: 127.12, maxLon: 127.42, minLat: 36.40, maxLat: 36.74 },
    polygons: [
      [
        [36.71, 127.25],
        [36.68, 127.34],
        [36.55, 127.38],
        [36.44, 127.34],
        [36.42, 127.22],
        [36.50, 127.15],
        [36.63, 127.18],
      ],
    ],
    rivers: [
      [
        [36.50, 127.36],
        [36.48, 127.28],
        [36.46, 127.18],
      ],
    ],
  },
  JEONBUK: {
    bounds: { minLon: 126.35, maxLon: 127.94, minLat: 35.29, maxLat: 36.16 },
    polygons: [
      [
        [36.02, 126.64],
        [36.12, 127.08],
        [36.08, 127.54],
        [36.02, 127.86],
        [35.72, 127.82],
        [35.34, 127.62],
        [35.35, 127.04],
        [35.38, 126.54],
        [35.56, 126.44],
        [35.66, 126.46],
        [35.78, 126.68],
        [35.96, 126.64],
      ],
    ],
    rivers: [
      [
        [35.98, 126.70],
        [35.88, 126.95],
        [35.82, 127.15],
      ],
    ],
  },
  JEONNAM: {
    bounds: { minLon: 126.0, maxLon: 127.95, minLat: 34.12, maxLat: 35.50 },
    polygons: [
      [
        [35.42, 126.44],
        [35.46, 126.95],
        [35.34, 127.44],
        [35.14, 127.76],
        [34.86, 127.82],
        [34.62, 127.80],
        [34.82, 127.50],
        [34.50, 127.48],
        [34.62, 127.14],
        [34.36, 126.92],
        [34.30, 126.54],
        [34.56, 126.34],
        [34.80, 126.36],
        [35.12, 126.32],
      ],
      // Jindo
      [
        [34.55, 126.15],
        [34.57, 126.33],
        [34.41, 126.32],
        [34.37, 126.14],
      ],
      // Wando
      [
        [34.38, 126.64],
        [34.38, 126.78],
        [34.28, 126.76],
        [34.29, 126.65],
      ],
    ],
    cutouts: [
      // Gwangju enclave
      [
        [35.24, 126.74],
        [35.23, 126.98],
        [35.10, 127.01],
        [35.07, 126.78],
      ],
    ],
  },
  GWANGJU: {
    bounds: { minLon: 126.64, maxLon: 127.04, minLat: 35.05, maxLat: 35.27 },
    polygons: [
      [
        [35.24, 126.76],
        [35.24, 126.94],
        [35.16, 127.02],
        [35.08, 126.98],
        [35.07, 126.82],
        [35.13, 126.67],
        [35.21, 126.68],
      ],
    ],
    rivers: [
      [
        [35.23, 126.88],
        [35.16, 126.83],
        [35.09, 126.79],
      ],
    ],
  },
  GYEONGBUK: {
    bounds: { minLon: 127.72, maxLon: 130.35, minLat: 35.56, maxLat: 37.18 },
    polygons: [
      [
        [37.08, 128.54],
        [37.09, 129.38],
        [36.60, 129.46],
        [36.08, 129.59],
        [35.80, 129.50],
        [35.63, 129.24],
        [35.62, 128.72],
        [35.72, 128.18],
        [35.86, 127.84],
        [36.32, 127.84],
        [36.74, 128.02],
        [36.96, 128.28],
      ],
    ],
    cutouts: [
      // Daegu inner city cutout
      [
        [35.99, 128.50],
        [35.97, 128.74],
        [35.80, 128.74],
        [35.79, 128.48],
      ],
    ],
    rivers: [
      [
        [36.57, 128.76],
        [36.54, 128.50],
        [36.30, 128.35],
        [35.95, 128.40],
      ],
    ],
    eastSeaInset: {
      box: { x: 274, y: 20, w: 74, h: 66 },
      islands: [
        { id: 'gb-007b', label: '울릉도', x: 298, y: 50, r: 7 },
        { id: 'gb-007c', label: '독도', x: 330, y: 62, r: 4.5 },
      ],
    },
  },
  GYEONGNAM: {
    bounds: { minLon: 127.55, maxLon: 129.22, minLat: 34.65, maxLat: 35.91 },
    polygons: [
      [
        [35.85, 127.82],
        [35.80, 128.28],
        [35.60, 128.72],
        [35.48, 129.10],
        [35.24, 129.12],
        [35.12, 128.86],
        [35.14, 128.64],
        [34.96, 128.44],
        [34.82, 128.43],
        [34.93, 128.08],
        [34.90, 127.76],
        [35.18, 127.64],
        [35.58, 127.64],
      ],
      // Geoje Island
      [
        [35.02, 128.62],
        [34.96, 128.74],
        [34.73, 128.67],
        [34.80, 128.53],
      ],
      // Namhae Island
      [
        [34.86, 127.84],
        [34.84, 128.06],
        [34.72, 128.01],
        [34.74, 127.85],
      ],
    ],
    rivers: [
      [
        [35.48, 128.44],
        [35.38, 128.78],
        [35.18, 128.92],
      ],
    ],
  },
  DAEGU: {
    bounds: { minLon: 128.34, maxLon: 128.82, minLat: 35.62, maxLat: 36.04 },
    polygons: [
      [
        [36.02, 128.58],
        [35.99, 128.73],
        [35.88, 128.76],
        [35.75, 128.71],
        [35.65, 128.54],
        [35.68, 128.40],
        [35.84, 128.40],
        [35.95, 128.48],
      ],
    ],
    rivers: [
      [
        [35.92, 128.46],
        [35.85, 128.52],
        [35.78, 128.43],
      ],
    ],
  },
  ULSAN: {
    bounds: { minLon: 128.97, maxLon: 129.50, minLat: 35.32, maxLat: 35.74 },
    polygons: [
      [
        [35.71, 129.18],
        [35.67, 129.45],
        [35.49, 129.46],
        [35.35, 129.36],
        [35.38, 129.14],
        [35.50, 129.00],
        [35.64, 129.02],
      ],
    ],
    rivers: [
      [
        [35.58, 129.12],
        [35.54, 129.30],
        [35.52, 129.39],
      ],
    ],
  },
  JEJU: {
    bounds: { minLon: 126.12, maxLon: 127.02, minLat: 33.18, maxLat: 33.60 },
    polygons: [
      [
        [33.56, 126.53],
        [33.56, 126.78],
        [33.48, 126.93],
        [33.36, 126.88],
        [33.24, 126.64],
        [33.22, 126.36],
        [33.28, 126.17],
        [33.41, 126.22],
        [33.51, 126.38],
      ],
      // Udo Island
      [
        [33.52, 126.94],
        [33.52, 126.98],
        [33.48, 126.98],
        [33.48, 126.94],
      ],
    ],
  },
};
