import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';

export interface DecodedRouteShare {
  code: string;
  days: { placeIds: string[] }[];
}

const CODE_PREFIX = 'KROUTE-';
const CODE_EXTRACT_REGEX = /KROUTE-[A-Za-z0-9_-]+/;

function encodeUtf8ToBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64UrlToUtf8(encoded: string): string | null {
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    if (pad === 2) base64 += '==';
    else if (pad === 3) base64 += '=';
    else if (pad === 1) return null;

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeRouteShareCode(days: RouteDay[]): string {
  const nonEmptyDays = days
    .map((day) => day.stops.map((stop) => stop.placeId.trim()).filter(Boolean))
    .filter((ids) => ids.length > 0);

  if (nonEmptyDays.length === 0) {
    return '';
  }

  const compactPayload = nonEmptyDays.map((ids) => ids.join(',')).join('|');
  return `${CODE_PREFIX}${encodeUtf8ToBase64Url(compactPayload)}`;
}

export function extractRouteShareCode(rawInput: string): string | null {
  if (!rawInput) return null;
  const match = CODE_EXTRACT_REGEX.exec(rawInput);
  return match ? match[0] : null;
}

export function decodeRouteShareCode(
  rawInput: string,
  resolvePlace: (id: string) => PlaceItem | undefined
): DecodedRouteShare | null {
  const code = extractRouteShareCode(rawInput);
  if (!code) return null;

  const body = code.slice(CODE_PREFIX.length);
  if (!body) return null;

  const decoded = decodeBase64UrlToUtf8(body);
  if (!decoded) return null;

  const rawDaySegments = decoded.split('|').filter((seg) => seg.trim().length > 0);
  if (rawDaySegments.length === 0) return null;

  const days: { placeIds: string[] }[] = [];
  for (const segment of rawDaySegments) {
    const seen = new Set<string>();
    const validIds: string[] = [];
    for (const rawId of segment.split(',')) {
      const id = rawId.trim();
      if (!id || seen.has(id)) continue;
      if (resolvePlace(id)) {
        seen.add(id);
        validIds.push(id);
      }
    }
    if (validIds.length > 0) {
      days.push({ placeIds: validIds });
    }
  }

  if (days.length === 0) return null;
  return { code, days };
}

export function buildShareClipboardText(code: string, lang: LanguageCode): string {
  if (lang === 'ko') {
    return `[V.ROUTE 여행 코스 공유]\n아래 코드를 복사해 V.ROUTE 앱 > '코스 공유' 탭에 붙여넣어 보세요!\n${code}`;
  }
  if (lang === 'ja') {
    return `[V.ROUTE ルート共有]\n以下のコードをコピーして、V.ROUTEアプリの「コース共有」タブに貼り付けてください！\n${code}`;
  }
  if (lang === 'es') {
    return `[Ruta compartida de V.ROUTE]\nCopia este código y pégalo en la pestaña "Compartir ruta" de V.ROUTE:\n${code}`;
  }
  if (lang === 'zh') {
    return `[V.ROUTE 路线分享]\n复制下方代码并粘贴到 V.ROUTE 应用的「路线分享」标签页即可导入：\n${code}`;
  }
  if (lang === 'ru') {
    return `[Маршрут V.ROUTE]\nСкопируйте код ниже и вставьте его во вкладку «Поделиться» в V.ROUTE:\n${code}`;
  }
  return `[V.ROUTE Shared Itinerary]\nCopy this code and paste it into the "Share" tab in V.ROUTE:\n${code}`;
}
