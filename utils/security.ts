export function sanitizeUserTextInput(raw: string, maxLength = 240): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, Math.max(1, maxLength));
}

export function toHttpsUrl(rawUrl: string): string {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return '';
  if (trimmed.startsWith('http://')) {
    return `https://${trimmed.slice('http://'.length)}`;
  }
  return trimmed;
}

/**
 * Validates external links strictly so only clean `https:` URLs without embedded
 * credentials are ever placed into external `href` attributes.
 */
export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return '';
    }
    if (parsed.username || parsed.password) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Validates image/media URLs: upgrades `http://` CDN links to `https://` and also permits
 * trusted app-relative static paths like `/images/places/...`.
 */
export function sanitizeMediaUrl(rawUrl: string): string {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return '';

  // Resolve app-relative paths through URL's special-scheme parser. Browsers
  // normalize backslashes as slashes for HTTP(S), so a raw prefix check alone
  // would incorrectly accept values such as /\\evil.example/image.png.
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) return '';
    try {
      const parsed = new URL(trimmed, 'https://vroute.invalid');
      return parsed.origin === 'https://vroute.invalid' ? `${parsed.pathname}${parsed.search}${parsed.hash}` : '';
    } catch {
      return '';
    }
  }

  if (trimmed.includes('\\')) return '';
  const upgraded = toHttpsUrl(trimmed);
  return sanitizeExternalUrl(upgraded);
}

/**
 * Standard Dokdo designations across supported languages.
 */
export const DOKDO_STANDARD_NAMES: Record<string, string> = {
  ko: '독도',
  en: 'Dokdo',
  ja: '独島（トクト）',
  zh: '独岛',
  ru: 'Токто',
  es: 'Dokdo',
};

/**
 * Regex matching international misnomers and outdated designations for Dokdo.
 */
export const DOKDO_MISNOMERS_REGEX =
  /(?:liancourt[\s_-]*rocks?|liancourt|rocas?\s+de\s+liancourt|rochers?\s+liancourt|takeshima|竹島|竹岛|たけしま|лианкур(?:ские\s+скалы)?|такэсима)/gi;

/**
 * Sanitizes any text by replacing unauthorized Dokdo misnomers with the official localized name.
 */
export function sanitizeDokdoNaming(text: string, lang = 'ko'): string {
  if (typeof text !== 'string' || !text) return '';
  const standardName = DOKDO_STANDARD_NAMES[lang] || DOKDO_STANDARD_NAMES.en || 'Dokdo';
  return text.replace(DOKDO_MISNOMERS_REGEX, standardName);
}

