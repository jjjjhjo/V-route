import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  Coffee,
  Compass,
  Copy,
  ExternalLink,
  Instagram,
  Layers,
  MapPin,
  MessageSquareHeart,
  Plus,
  Ticket,
  Timer,
  Video,
} from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';

const GOOGLE_PHOTO_LABELS: Record<LanguageCode, string> = {
  ko: 'Google에서 사진 검색',
  en: 'View Photos on Google',
  ja: 'Googleで写真を見る',
  zh: '在Google查看照片',
  es: 'Ver fotos en Google',
  ru: 'Фотографии в Google',
};
import {
  getCountryCodeForPlace,
  getPlaceAccess,
  getPlaceCategory,
  getPlaceDescription,
  getPlaceHighlight,
  getPlaceHighlights,
  getPlaceLocalTip,
  getPlaceName,
  getPlaceSecondaryName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';
import { isCafePlace } from '../utils/aiPlanner';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { COUNTRY_CATALOG } from '../utils/multilingualSearch';
import { usePlacePhoto } from '../hooks/usePlacePhoto';
import { formatTravelDuration } from '../utils/travelTime';
import { SHORT_COUNTRY_LABELS_KO } from './MinimalWorldMapSvg';

interface DesktopPlaceInspectorProps {
  lang: LanguageCode;
  place: PlaceItem | null;
  days: RouteDay[];
  activeDayIdx?: number;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onCopyAddress: () => void;
  onBackToRoute?: () => void;
  variant?: 'center' | 'side';
}

const BARCODE_BARS = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2];

export function DesktopPlaceInspector({
  lang,
  place,
  days,
  activeDayIdx = 0,
  onAddPlaceToDay,
  onCopyAddress,
  onBackToRoute,
  variant = 'center',
}: DesktopPlaceInspectorProps) {
  const copy = COPY[lang];
  const {
    wikiPhoto,
    photoResolved,
    imgLoaded,
    imgError,
    resolvedImageUrl,
    hasAttemptedPhoto,
    handleImageLoad,
    handleImageError,
    setImgLoaded,
    setImgError,
  } = usePlacePhoto(place);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [place]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasAttemptedPhoto || imgLoaded || imgError) return undefined;
    const timer = setTimeout(() => {
      if (!imgLoaded && !imgError) {
        handleImageError();
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [hasAttemptedPhoto, imgLoaded, imgError, handleImageError]);

  if (!place) {
    return (
      <div
        data-testid="desktop-inspector-empty"
        className="glass-frosted-panel flex h-full flex-col items-center justify-center rounded-[24px] p-6 text-center text-slate-900"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/80 bg-sky-50 text-[#2563EB]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="max-w-[260px] text-xs font-medium leading-relaxed text-slate-600">
          {copy.inspectorEmptyHint}
        </p>
      </div>
    );
  }

  const province = getProvince(place.city);
  const isCafe = isCafePlace(place);
  const countryCode = getCountryCodeForPlace(place);
  const countryLabel =
    (lang === 'ko' && SHORT_COUNTRY_LABELS_KO[countryCode]) ||
    COUNTRY_CATALOG.find((c) => c.id === countryCode)?.labelByLang[lang] ||
    COUNTRY_CATALOG.find((c) => c.id === countryCode)?.labelByLang.en ||
    countryCode;
  const provinceLabel = getProvinceLabel(province, lang);

  const isRussia = countryCode === 'RU';
  const isJapan = countryCode === 'JP';
  const isSingapore = countryCode === 'SG';
  const isHongKong = countryCode === 'HK';
  const isMacau = countryCode === 'MO';
  const isTaiwan = countryCode === 'TW';
  const isThailand = countryCode === 'TH';
  const isVietnam = countryCode === 'VN';
  const isPhilippines = countryCode === 'PH';
  const isAustralia = countryCode === 'AU';
  const isFrance = countryCode === 'FR';
  const isItaly = countryCode === 'IT';
  const isNonKoForeign =
    isRussia ||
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
    isItaly;

  const formattedDuration = formatTravelDuration(place.durationMinutes, copy);
  const displayAddress = lang === 'ko' && !isNonKoForeign ? place.address : place.addressEn;
  const showAttributionBadge = Boolean(
    wikiPhoto?.imageUrl && imgLoaded && wikiPhoto.attributionText && !imgError
  );
  const targetDayIdx =
    typeof activeDayIdx === 'number' && activeDayIdx >= 0 && activeDayIdx < days.length
      ? activeDayIdx
      : 0;
  const targetDay = days[targetDayIdx];
  const isAddedToTargetDay = Boolean(targetDay?.stops.some((s) => s.placeId === place.id));
  const targetDayLabel = formatDayLabel(lang, targetDayIdx + 1);

  const regionFieldLabel =
    lang === 'ko'
      ? '권역'
      : lang === 'ja'
        ? 'エリア'
        : lang === 'zh'
          ? '区域'
          : lang === 'es'
            ? 'Zona'
            : lang === 'ru'
              ? 'Регион'
              : 'Region';
  const categoryFieldLabel =
    lang === 'ko'
      ? '카테고리'
      : lang === 'ja'
        ? 'カテゴリー'
        : lang === 'zh'
          ? '类别'
          : lang === 'es'
            ? 'Categoría'
            : lang === 'ru'
              ? 'Категория'
              : 'Category';

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
      }
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    onCopyAddress();
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  return (
    <div
      data-testid="desktop-place-inspector"
      className="flex h-full flex-col overflow-hidden bg-transparent p-1.5"
    >
      {/* Bright White/Ivory Liquid Glass Boarding Pass Ticket */}
      <article className="boarding-pass-paper flex h-full flex-col overflow-hidden">
        {/* Ticket Header */}
        <header className="flex shrink-0 items-start justify-between gap-2.5 px-4 pt-3.5 pb-3 border-b border-slate-200/80">
          <div className="min-w-0 flex-1 space-y-1">
            {variant === 'side' && onBackToRoute ? (
              <button
                type="button"
                onClick={onBackToRoute}
                className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-sky-50 hover:text-blue-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{copy.backToRoutePanel}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-slate-500">
                  {countryLabel} · {provinceLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    isCafe
                      ? 'border-[#FB923C]/45 bg-[#FFF7ED] text-[#EA580C]'
                      : 'border-[#38BDF8]/45 bg-[#EFF6FF] text-[#2563EB]'
                  }`}
                >
                  {isCafe ? <Coffee className="h-3 w-3" /> : <Compass className="h-3 w-3" />}
                  <span className="max-w-[130px] truncate">{getPlaceCategory(place, lang)}</span>
                </span>
              </div>
            )}

            <h2 className="text-[19px] sm:text-[21px] font-bold leading-snug tracking-tight text-slate-900">
              {getPlaceName(place, lang)}
            </h2>
            <p className="text-[11px] text-slate-500 truncate">
              {getPlaceSecondaryName(place, lang)}
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: IOS_TAP_SCALE }}
            transition={IOS_SPRING}
            onClick={() => onAddPlaceToDay(place.id, targetDayIdx)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-colors cursor-pointer ${
              isAddedToTargetDay ? 'lg-pill-added' : 'lg-cta-sky'
            }`}
          >
            {isAddedToTargetDay ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>
              {isAddedToTargetDay
                ? `${targetDayLabel} ${copy.added}`
                : `${targetDayLabel} ${copy.add}`}
            </span>
          </motion.button>
        </header>

        {/* Scrollable Ticket Body + Perforated Stub */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {/* Ticket Body */}
          <div className="space-y-3.5 px-4 py-3.5">
            {/* Wikimedia Photo Frame */}
            {/* Visual Media Header / Boarding Pass Visual Card */}
            <div className="relative w-full aspect-[16/9] min-h-[168px] max-h-60 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-sky-50/80 via-slate-50 to-amber-50/60 shadow-inner">
              {(!photoResolved || (hasAttemptedPhoto && !imgLoaded)) && (
                <div
                  aria-label={copy.photoLoadingLabel}
                  className="glass-skeleton absolute inset-0 z-10 bg-white/45 backdrop-blur-md"
                />
              )}
              {photoResolved && !hasAttemptedPhoto && (
                <div
                  data-testid="desktop-photo-fallback"
                  className={`relative flex h-full w-full flex-col justify-between p-4 select-none ${
                    isCafe
                      ? 'bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5]/80 to-[#FED7AA]/60'
                      : 'bg-gradient-to-br from-[#F0F9FF] via-[#E0F2FE]/85 to-[#FED7AA]/45'
                  }`}
                >
                  {/* Subtle Flight Route Dashed Arc SVG Graphic */}
                  <svg
                    className="absolute inset-0 h-full w-full pointer-events-none opacity-35"
                    viewBox="0 0 360 180"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 32 142 Q 180 22 328 68"
                      stroke={isCafe ? '#EA580C' : '#0284C7'}
                      strokeWidth="1.6"
                      strokeDasharray="5 5"
                    />
                    <circle cx="32" cy="142" r="3.2" fill={isCafe ? '#EA580C' : '#0284C7'} />
                    <circle cx="328" cy="68" r="4.2" fill={isCafe ? '#C2410C' : '#0369A1'} />
                    <g transform="translate(180, 58) rotate(-14)">
                      <path d="M0 -6 L4.5 5 L0 3.5 L-4.5 5 Z" fill={isCafe ? '#EA580C' : '#0284C7'} />
                    </g>
                  </svg>

                  {/* Top metadata */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] font-semibold uppercase tracking-[0.16em] ${
                        isCafe ? 'text-[#EA580C]' : 'text-[#2563EB]'
                      }`}
                    >
                      {countryLabel} · {provinceLabel}
                    </span>
                    <span className="font-mono text-[9.5px] font-medium text-slate-500">
                      {place.countryCode}
                    </span>
                  </div>

                  {/* Center title and large GPS telemetry */}
                  <div className="relative z-10 my-auto">
                    <h3 className="line-clamp-1 text-[16.5px] font-bold tracking-tight text-slate-900">
                      {place.nameEn || getPlaceName(place, lang)}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-slate-700/85">
                      <Compass className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                      <span>
                        {place.lat.toFixed(4)}°{place.lat >= 0 ? 'N' : 'S'},{' '}
                        {place.lng.toFixed(4)}°{place.lng >= 0 ? 'E' : 'W'}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Google Images Action Button */}
                  <div className="relative z-10 flex items-center justify-between pt-1">
                    <a
                      href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
                        `${place.nameKo} ${place.nameEn || ''}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-300/85 px-3 py-1 text-[10.5px] font-semibold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <Camera className="h-3 w-3 text-sky-600 shrink-0" />
                      <span>{GOOGLE_PHOTO_LABELS[lang] || GOOGLE_PHOTO_LABELS.en}</span>
                      <ExternalLink className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                    </a>
                  </div>
                </div>
              )}
              {hasAttemptedPhoto && (
                <img
                  key={resolvedImageUrl}
                  ref={(node) => {
                    if (node && node.complete && node.naturalWidth > 0) {
                      handleImageLoad();
                    }
                  }}
                  src={resolvedImageUrl}
                  alt={getPlaceName(place, lang)}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  className={`block h-full w-full object-cover transition-opacity duration-300 ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              {/* GPS Coordinates Glass Capsule Badge (when photo is loaded) */}
              {imgLoaded && (
                <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5 rounded-full bg-slate-950/70 backdrop-blur-md px-2.5 py-1 text-[9.5px] font-mono font-medium text-white/95 shadow-sm border border-white/20">
                  <Compass className="h-3 w-3 text-sky-400 shrink-0" />
                  <span>
                    {place.lat.toFixed(4)}°, {place.lng.toFixed(4)}°
                  </span>
                </div>
              )}

              {/* Attribution badge on bottom-left */}
              {showAttributionBadge && wikiPhoto && imgLoaded && (
                <span
                  title={wikiPhoto.attributionText}
                  className="absolute bottom-2.5 left-2.5 z-20 max-w-[150px] truncate rounded-full bg-slate-900/70 backdrop-blur-md px-2.5 py-0.5 text-[9px] font-medium text-white"
                >
                  {wikiPhoto.attributionText}
                </span>
              )}
            </div>

            {/* Boarding Pass 3-Column Spec Grid: 권역 · 카테고리 · 추천 체류시간 */}
            <div className="grid grid-cols-3 gap-2 rounded-[14px] border border-slate-200/85 bg-slate-50/90 p-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-[#0284C7]" />
                  <span className="truncate">{regionFieldLabel}</span>
                </div>
                <div className="mt-0.5 text-[11.5px] font-bold leading-snug text-slate-900 truncate">
                  {provinceLabel}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Layers
                    className={`h-3 w-3 shrink-0 ${
                      isCafe ? 'text-[#EA580C]' : 'text-[#2563EB]'
                    }`}
                  />
                  <span className="truncate">{categoryFieldLabel}</span>
                </div>
                <div
                  className={`mt-0.5 text-[11.5px] font-bold leading-snug truncate ${
                    isCafe ? 'text-[#EA580C]' : 'text-[#2563EB]'
                  }`}
                >
                  {getPlaceCategory(place, lang)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <Timer className="h-3 w-3 shrink-0 text-[#0284C7]" />
                  <span className="truncate">{copy.duration}</span>
                </div>
                <div className="mt-0.5 text-[11.5px] font-bold leading-snug text-slate-900 truncate">
                  {formattedDuration}
                </div>
              </div>
            </div>

            {/* Highlight + Hours/Price Strip */}
            <div className="space-y-2 rounded-[14px] border border-slate-200/75 bg-white/70 p-3">
              <p className="text-[12.5px] font-medium leading-relaxed text-slate-800">
                {getPlaceHighlight(place, lang)}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 shrink-0 text-[#0284C7]" />
                  <strong className="font-semibold text-slate-700">{copy.hours}:</strong>{' '}
                  {place.hours}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Ticket className="h-3 w-3 shrink-0 text-[#0284C7]" />
                  <strong className="font-semibold text-slate-700">{copy.price}:</strong>{' '}
                  {place.price}
                </span>
              </div>
            </div>

            {/* Detailed Place Info */}
            <div className="space-y-3 pt-0.5">
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  {lang === 'ko'
                    ? '장소 소개'
                    : lang === 'ja'
                      ? 'スポット紹介'
                      : lang === 'zh'
                        ? '地点介绍'
                        : lang === 'es'
                          ? 'Sobre el lugar'
                          : lang === 'ru'
                            ? 'О месте'
                            : 'About this place'}
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  {getPlaceDescription(place, lang)}
                </p>
              </div>

              {getPlaceHighlights(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.highlightsMenuLabel}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {getPlaceHighlights(place, lang)}
                  </p>
                </div>
              )}

              {getPlaceAccess(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.accessRouteLabel}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {getPlaceAccess(place, lang)}
                  </p>
                </div>
              )}

              {getPlaceLocalTip(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.localTipLabel}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {getPlaceLocalTip(place, lang)}
                  </p>
                </div>
              )}

              {/* Address Copy */}
              <div className="flex items-start justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs">
                <div className="flex items-start gap-1.5 min-w-0 flex-1">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">
                      {copy.address}
                    </span>
                    <span className="break-words text-slate-800">{displayAddress}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-sky-50 hover:text-blue-700 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span className="text-emerald-700">{copy.addressCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{copy.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Multi-day Quick Add */}
              <div className="border-t border-slate-200/70 pt-2.5">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  {copy.addNow}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {days.map((day, idx) => {
                    const isAdded = day.stops.some((s) => s.placeId === place.id);
                    const label = formatDayLabel(lang, idx + 1);
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => onAddPlaceToDay(place.id, idx)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          isAdded ? 'lg-pill-added' : 'lg-cta-sky'
                        }`}
                      >
                        {isAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Perforated Ticket Stub (External Maps + Social Reviews + Barcode) */}
          <div className="boarding-pass-perforation px-4 pt-3.5 pb-4 space-y-3">
            {/* Preserved External Maps */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                {copy.external}
              </div>
              {isRussia ? (
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href={buildExternalMapUrl('yandex', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.yandex}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('osm', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.osm}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                </div>
              ) : isJapan ||
                isSingapore ||
                isHongKong ||
                isMacau ||
                isTaiwan ||
                isThailand ||
                isVietnam ||
                isPhilippines ||
                isAustralia ||
                isFrance ||
                isItaly ? (
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('apple', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.apple}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('osm', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.osm}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href={buildExternalMapUrl('naver', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.naver}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('kakao', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.kakao}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                </div>
              )}
            </div>

            {/* Preserved Social Reviews */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                {copy.socialReviewsTitle}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {isRussia ? (
                  <a
                    href={buildExternalSocialUrl(
                      lang === 'ko' ? 'naverBlog' : 'googleYandexReview',
                      place,
                      lang
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      {lang === 'ko' ? copy.naverBlogReview : copy.googleYandexReview}
                    </span>
                  </a>
                ) : isNonKoForeign ? (
                  <a
                    href={buildExternalSocialUrl(
                      lang === 'ko' ? 'naverBlog' : 'googleReview',
                      place,
                      lang
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      {lang === 'ko' ? copy.naverBlogReview : copy.googleReview}
                    </span>
                  </a>
                ) : (
                  <a
                    href={buildExternalSocialUrl('naverPlace', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span className="truncate">{copy.naverPlace}</span>
                  </a>
                )}

                <a
                  href={buildExternalSocialUrl('instagram', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:border-orange-200 hover:bg-orange-50/70 transition-colors"
                >
                  <Instagram className="h-3 w-3 shrink-0 text-[#EA580C]" />
                  <span className="truncate">{copy.instagramTag}</span>
                </a>

                <a
                  href={buildExternalSocialUrl('tiktokYoutube', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                >
                  <Video className="h-3 w-3 shrink-0 text-[#2563EB]" />
                  <span className="truncate">{copy.tiktokYoutubeReview}</span>
                </a>
              </div>
            </div>

            {/* Minimalist Barcode */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex h-6 items-stretch gap-[2px]" aria-hidden="true">
                {BARCODE_BARS.map((w, idx) => (
                  <span
                    key={idx}
                    className="bg-slate-800/75"
                    style={{ width: `${w}px`, opacity: idx % 3 === 0 ? 0.88 : 0.56 }}
                  />
                ))}
              </div>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">
                {countryCode}-{place.id.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
