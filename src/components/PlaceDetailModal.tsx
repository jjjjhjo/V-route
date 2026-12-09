import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import {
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
  X,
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
import { isCafePlace } from '../utils/aiPlanner';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import { COUNTRY_CATALOG } from '../utils/multilingualSearch';
import { usePlacePhoto } from '../hooks/usePlacePhoto';
import { formatTravelDuration } from '../utils/travelTime';
import { SHORT_COUNTRY_LABELS_KO } from './MinimalWorldMapSvg';
import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';

interface PlaceDetailModalProps {
  lang: LanguageCode;
  place: PlaceItem | null;
  days: RouteDay[];
  onClose: () => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onCopyAddress?: () => void;
}

const BARCODE_BARS = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2];

function BoardingBarcode({ code }: { code: string }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <div className="flex h-6 items-stretch gap-[2px]" aria-hidden="true">
        {BARCODE_BARS.map((w, idx) => (
          <span
            key={idx}
            className="bg-slate-800/75"
            style={{ width: `${w}px`, opacity: idx % 3 === 0 ? 0.88 : 0.56 }}
          />
        ))}
      </div>
      <div className="text-right font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
        {code.toUpperCase()}
      </div>
    </div>
  );
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

function PlaceDetailSheet({
  lang,
  place,
  days,
  onClose,
  onAddPlaceToDay,
  onCopyAddress,
}: {
  lang: LanguageCode;
  place: PlaceItem;
  days: RouteDay[];
  onClose: () => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onCopyAddress?: () => void;
}) {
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
  const [closeTargetY, setCloseTargetY] = useState<number | null>(null);
  const isClosing = closeTargetY !== null;
  const copyTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closedRef = useRef(false);
  const dragControls = useDragControls();
  const isMobile = useIsMobileViewport();

  const finishClose = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    onClose();
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (closeTargetY !== null || closedRef.current) return;
    const viewportH = typeof window !== 'undefined' ? window.innerHeight : 844;
    const sheetH = sheetRef.current?.offsetHeight ?? 0;
    setCloseTargetY(Math.max(sheetH, viewportH));
    closeTimerRef.current = window.setTimeout(finishClose, 260);
  }, [closeTargetY, finishClose]);

  useEffect(() => {
    setCopied(false);
  }, [place]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [requestClose]);

  useEffect(() => {
    if (!hasAttemptedPhoto || imgLoaded || imgError) return undefined;
    const timer = setTimeout(() => {
      if (!imgLoaded && !imgError) {
        handleImageError();
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [hasAttemptedPhoto, imgLoaded, imgError, handleImageError]);

  const copy = COPY[lang];
  const province = getProvince(place.city);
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

  const isCafe = isCafePlace(place);
  const displayAddress = lang === 'ko' && !isNonKoForeign ? place.address : place.addressEn;
  const showAttributionBadge = Boolean(
    wikiPhoto?.imageUrl &&
      imgLoaded &&
      !imgError &&
      wikiPhoto.sourceType === 'wikimedia' &&
      wikiPhoto.attributionText
  );
  const formattedDuration = formatTravelDuration(place.durationMinutes, copy);
  const isAddedToDay1 = Boolean(days[0]?.stops.some((stop) => stop.placeId === place.id));
  const day1Label = formatDayLabel(lang, 1);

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

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
      }
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
    onCopyAddress?.();
  };

  const fallbackMobileY = typeof window !== 'undefined' ? window.innerHeight : 844;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-detail-title"
      data-testid="place-detail-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: isClosing ? 0 : 1 }}
      exit={{ opacity: 0, transition: { duration: isClosing ? 0 : 0.22, ease: [0.32, 0.72, 0, 1] } }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-900/35 backdrop-blur-sm p-3 sm:p-5 ${
        isClosing ? 'pointer-events-none' : ''
      }`}
      onClick={() => {
        if (!isClosing) requestClose();
      }}
    >
      {/* Bright White/Ivory Liquid Glass Boarding Pass Ticket */}
      <motion.div
        ref={sheetRef}
        initial={isMobile ? { y: fallbackMobileY, opacity: 0 } : { y: 28, opacity: 0, scale: 0.96 }}
        animate={
          isClosing
            ? isMobile
              ? {
                  y: closeTargetY,
                  opacity: 0,
                  transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
                }
              : {
                  y: 28,
                  opacity: 0,
                  scale: 0.96,
                  transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] },
                }
            : {
                y: 0,
                opacity: 1,
                scale: 1,
                transition: IOS_SPRING,
              }
        }
        exit={
          isClosing
            ? isMobile
              ? { y: closeTargetY, opacity: 0, transition: { duration: 0 } }
              : { y: 28, opacity: 0, scale: 0.96, transition: { duration: 0 } }
            : isMobile
              ? {
                  y: fallbackMobileY,
                  opacity: 0,
                  transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
                }
              : {
                  y: 28,
                  opacity: 0,
                  scale: 0.96,
                  transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] },
                }
        }
        onAnimationComplete={() => {
          if (isClosing) finishClose();
        }}
        drag={isMobile && !isClosing ? 'y' : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0, bottom: 0.45 }}
        onDragEnd={(_, info) => {
          if (!isClosing && (info.offset.y > 88 || info.velocity.y > 420)) {
            requestClose();
          }
        }}
        style={{ pointerEvents: isClosing ? 'none' : 'auto' }}
        className="boarding-pass-paper relative flex flex-col overflow-hidden w-full max-w-[480px] sm:max-w-[520px] max-h-[90dvh]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Mobile Drag Pill */}
        <div
          onPointerDown={(e) => {
            if (isMobile && !isClosing) dragControls.start(e);
          }}
          className="shrink-0 pt-2 pb-1 sm:hidden touch-none cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-300" />
        </div>

        {/* Boarding Pass Top Header */}
        <div className="flex shrink-0 items-start justify-between gap-2 px-4 sm:px-5 pt-3 pb-3 border-b border-slate-200/80">
          <div className="min-w-0 flex-1 space-y-1">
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
                <span className="truncate">{getPlaceCategory(place, lang)}</span>
              </span>
            </div>

            <h2
              id="place-detail-title"
              className="text-xl sm:text-2xl font-bold leading-snug tracking-tight text-slate-900"
            >
              {getPlaceName(place, lang)}
            </h2>
            <p className="text-[11px] text-slate-500 truncate">
              {getPlaceSecondaryName(place, lang)}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              data-action="quick-add-day1"
              aria-label={
                isAddedToDay1
                  ? formatCopy(lang, 'addedToDay', { day: day1Label }).replace(/^[✓+]\s*/, '')
                  : formatCopy(lang, 'addToDay', { day: day1Label }).replace(/^[✓+]\s*/, '')
              }
              onClick={() => onAddPlaceToDay(place.id, 0)}
              className={`inline-flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-bold transition-colors cursor-pointer ${
                isAddedToDay1 ? 'lg-pill-added' : 'lg-cta-sky'
              }`}
            >
              {isAddedToDay1 ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{isAddedToDay1 ? copy.added : `${day1Label} ${copy.add}`}</span>
            </motion.button>

            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              aria-label="Close"
              onClick={requestClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* Scrollable Interior Canvas */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
          <div className="px-4 sm:px-5 py-3.5 space-y-3.5">
            {/* Photo Frame */}
            <div
              data-testid="place-detail-banner"
              className="relative w-full aspect-[16/9] min-h-[168px] max-h-60 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100"
            >
              {(!photoResolved || (hasAttemptedPhoto && !imgLoaded)) && (
                <div
                  data-testid="place-photo-skeleton"
                  className="glass-skeleton absolute inset-0 z-10 bg-white/45 backdrop-blur-md"
                  aria-label={copy.photoLoadingLabel}
                />
              )}

              {photoResolved && !hasAttemptedPhoto && (
                <div
                  data-testid="place-photo-fallback"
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
                  className={`block h-full w-full object-cover transition-opacity duration-300 ease-out ${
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
                <div className="absolute bottom-2.5 left-2.5 z-20 max-w-[150px]">
                  {wikiPhoto.sourceUrl ? (
                    <a
                      href={wikiPhoto.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="photo-attribution-badge"
                      title={wikiPhoto.attributionText}
                      className="inline-flex items-center max-w-full rounded-full bg-slate-900/72 backdrop-blur-md px-2.5 py-0.5 text-[9px] font-medium text-white hover:bg-slate-900 transition-colors"
                    >
                      <span className="truncate">{wikiPhoto.attributionText}</span>
                    </a>
                  ) : (
                    <span
                      data-testid="photo-attribution-badge"
                      title={wikiPhoto.attributionText}
                      className="inline-flex items-center max-w-full rounded-full bg-slate-900/72 backdrop-blur-md px-2.5 py-0.5 text-[9px] font-medium text-white"
                    >
                      <span className="truncate">{wikiPhoto.attributionText}</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Boarding Pass 3-Column Spec Grid: 권역 · 카테고리 · 추천 체류시간 */}
            <div className="grid grid-cols-3 gap-2 rounded-[14px] border border-slate-200/85 bg-slate-50/90 p-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-[#0284C7]" />
                  <span className="truncate">{regionFieldLabel}</span>
                </div>
                <div className="mt-0.5 text-[11.5px] font-bold text-slate-900 truncate">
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
                  className={`mt-0.5 text-[11.5px] font-bold truncate ${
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
                <div className="mt-0.5 text-[11.5px] font-bold text-slate-900 truncate">
                  {formattedDuration}
                </div>
              </div>
            </div>

            {/* Highlight & Hours/Price Strip */}
            <div className="space-y-2 rounded-[14px] border border-slate-200/75 bg-white/75 p-3">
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

            {/* Detailed Place Sections */}
            <div className="space-y-3 pt-0.5">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-1">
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
                <p className="text-[12.5px] leading-relaxed text-slate-700">
                  {getPlaceDescription(place, lang)}
                </p>
              </div>

              {getPlaceHighlights(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.highlightsMenuLabel}
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-slate-700">
                    {getPlaceHighlights(place, lang)}
                  </p>
                </div>
              )}

              {getPlaceAccess(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.accessRouteLabel}
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-slate-700">
                    {getPlaceAccess(place, lang)}
                  </p>
                </div>
              )}

              {getPlaceLocalTip(place, lang) && (
                <div className="border-t border-slate-200/70 pt-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                    {copy.localTipLabel}
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-slate-700">
                    {getPlaceLocalTip(place, lang)}
                  </p>
                </div>
              )}

              {/* Address + Copy */}
              <div className="border-t border-slate-200/70 pt-2.5 flex items-start justify-between gap-2 text-xs">
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 block">
                      {copy.address}
                    </span>
                    <span className="text-slate-800 break-words">{displayAddress}</span>
                  </div>
                </div>
                <button
                  type="button"
                  data-action="copy-address"
                  onClick={handleCopyAddress}
                  className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-sky-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">{copy.addressCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copy.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Multi-Day Add Bar */}
            <div className="border-t border-slate-200/70 pt-2.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-2">
                {copy.addNow}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {days.map((day, idx) => {
                  const isAdded = day.stops.some((stop) => stop.placeId === place.id);
                  const label = formatDayLabel(lang, idx + 1);
                  return (
                    <motion.button
                      key={day.id}
                      type="button"
                      data-motion="true"
                      whileTap={{ scale: IOS_TAP_SCALE }}
                      transition={IOS_SPRING}
                      onClick={() => onAddPlaceToDay(place.id, idx)}
                      className={`min-h-[38px] inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isAdded ? 'lg-pill-added' : 'lg-cta-sky'
                      }`}
                    >
                      {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Perforated Ticket Stub (External Maps + Social Reviews + Barcode) */}
          <div className="boarding-pass-perforation px-4 sm:px-5 pt-3.5 pb-4 space-y-3">
            {/* External Map Navigation */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                {copy.external}
              </div>
              {isRussia ? (
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={buildExternalMapUrl('yandex', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="yandex"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.yandex}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="google"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('osm', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="osm"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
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
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="google"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('apple', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="apple"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.apple}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('osm', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="osm"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span className="truncate">{copy.osm}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={buildExternalMapUrl('naver', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="naver"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span>{copy.naver}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('kakao', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="kakao"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span>{copy.kakao}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                  <a
                    href={buildExternalMapUrl('google', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-map-link="google"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <span>{copy.google}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                </div>
              )}
            </div>

            {/* Social Reviews */}
            <div data-testid="social-review-links">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">
                {copy.socialReviewsTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {isRussia ? (
                  <a
                    href={buildExternalSocialUrl(
                      lang === 'ko' ? 'naverBlog' : 'googleYandexReview',
                      place,
                      lang
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-social-link={lang === 'ko' ? 'naverBlog' : 'googleYandexReview'}
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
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
                    data-social-link={lang === 'ko' ? 'naverBlog' : 'googleReview'}
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      {lang === 'ko' ? copy.naverBlogReview : copy.googleReview}
                    </span>
                  </a>
                ) : (
                  <a
                    href={buildExternalSocialUrl('naverPlace', place, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-social-link="naverPlace"
                    className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                  >
                    <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="truncate">{copy.naverPlace}</span>
                  </a>
                )}

                <a
                  href={buildExternalSocialUrl('instagram', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-social-link="instagram"
                  className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-800 hover:border-orange-200 hover:bg-orange-50/70 transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                  <span className="truncate">{copy.instagramTag}</span>
                </a>

                <a
                  href={buildExternalSocialUrl('tiktokYoutube', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-social-link="tiktokYoutube"
                  className="min-h-[38px] flex items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 transition-colors"
                >
                  <Video className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                  <span className="truncate">{copy.tiktokYoutubeReview}</span>
                </a>
              </div>
            </div>

            <BoardingBarcode code={`${countryCode}-${place.id}`} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function PlaceDetailModal({
  lang,
  place,
  days,
  onClose,
  onAddPlaceToDay,
  onCopyAddress,
}: PlaceDetailModalProps) {
  return (
    <AnimatePresence>
      {place && (
        <PlaceDetailSheet
          key={place.id}
          lang={lang}
          place={place}
          days={days}
          onClose={onClose}
          onAddPlaceToDay={onAddPlaceToDay}
          onCopyAddress={onCopyAddress}
        />
      )}
    </AnimatePresence>
  );
}
