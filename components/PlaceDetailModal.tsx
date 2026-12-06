import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import {
  Check,
  Clock,
  Coffee,
  Compass,
  Copy,
  ExternalLink,
  Instagram,
  MapPin,
  MessageSquareHeart,
  Plus,
  Send,
  ShieldAlert,
  Ticket,
  Timer,
  Video,
  X,
} from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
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
import {
  fetchPlacePhoto,
  getCachedPlacePhoto,
  normalizeHttpsUrl,
  resolvePlaceStaticPhotoUrl,
  type PlacePhotoInfo,
} from '../utils/placePhoto';
import { formatTravelDuration } from '../utils/travelTime';
import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';
import { NightWindowExperience } from './NightWindowExperience';

interface PlaceDetailModalProps {
  lang: LanguageCode;
  place: PlaceItem | null;
  days: RouteDay[];
  onClose: () => void;
  onAddPlaceToDay: (placeId: string, dayIdx: number) => void;
  onCopyAddress?: () => void;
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
  const [wikiPhoto, setWikiPhoto] = useState<PlacePhotoInfo | null>(null);
  const [photoResolved, setPhotoResolved] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nightWindowOpen, setNightWindowOpen] = useState(false);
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
    setImgError(false);
    setImgLoaded(false);
    setCopied(false);

    const staticUrl = resolvePlaceStaticPhotoUrl(place);
    if (staticUrl) {
      const isLocal = staticUrl.startsWith('/');
      setWikiPhoto({
        imageUrl: staticUrl,
        sourceType: isLocal ? 'local' : 'wikimedia',
        attributionText: isLocal ? '' : 'Wikimedia Commons',
        sourceUrl: '',
      });
      setPhotoResolved(true);
      return;
    }

    const cached = getCachedPlacePhoto(place.id);
    if (cached.hit) {
      setWikiPhoto(cached.data);
      setPhotoResolved(true);
      return;
    }

    setWikiPhoto(null);
    setPhotoResolved(false);
    let cancelled = false;
    void fetchPlacePhoto(place)
      .then((result) => {
        if (!cancelled) {
          setWikiPhoto(result);
          setPhotoResolved(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPhotoResolved(true);
        }
      });

    return () => {
      cancelled = true;
    };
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

  const copy = COPY[lang];
  const province = getProvince(place.city);
  const countryCode = getCountryCodeForPlace(place);
  const isRussia = countryCode === 'RU';
  const isJapan = countryCode === 'JP';
  const isSingapore = countryCode === 'SG';
  const isHongKong = countryCode === 'HK';
  const isMacau = countryCode === 'MO';
  const isTaiwan = countryCode === 'TW';
  const isThailand = countryCode === 'TH';
  const isVietnam = countryCode === 'VN';
  const isPhilippines = countryCode === 'PH';
  const isCafe = isCafePlace(place);
  const singleCityName = lang === 'ko' ? place.cityKo : place.cityEn;
  const resolvedImageUrl = normalizeHttpsUrl(
    wikiPhoto?.imageUrl || resolvePlaceStaticPhotoUrl(place)
  );
  const hasAttemptedPhoto = Boolean(resolvedImageUrl && !imgError);
  const showAttributionBadge = Boolean(
    wikiPhoto?.imageUrl &&
      imgLoaded &&
      !imgError &&
      wikiPhoto.sourceType === 'wikimedia' &&
      wikiPhoto.attributionText
  );
  const displayAddress = lang === 'ko' ? place.address : place.addressEn;
  const formattedDuration = formatCopy(lang, 'durationApprox', {
    duration: formatTravelDuration(place.durationMinutes, copy),
  });
  const isAddedToDay1 = Boolean(days[0]?.stops.some((stop) => stop.placeId === place.id));
  const day1Label = formatDayLabel(lang, 1);

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
      }
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts; still provide feedback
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
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-200/55 backdrop-blur-2xl p-3 sm:p-5 ${
        isClosing ? 'pointer-events-none' : ''
      }`}
      onClick={() => {
        if (!isClosing) requestClose();
      }}
    >
      {/* Centered Floating 3D Translucent Acrylic Bezel Card */}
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
        className="acrylic-3d-bezel relative flex flex-col overflow-hidden w-full max-w-[460px] sm:max-w-[500px] rounded-[32px] p-3 sm:p-3.5 max-h-[90dvh]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Mobile Drag Pill + Floating Close Button */}
        <div
          onPointerDown={(e) => {
            if (isMobile && !isClosing) dragControls.start(e);
          }}
          className="shrink-0 pt-0.5 pb-1.5 sm:hidden touch-none cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-400/55" />
        </div>

        <motion.button
          type="button"
          data-motion="true"
          whileTap={{ scale: IOS_TAP_SCALE }}
          transition={IOS_SPRING}
          aria-label="Close"
          onClick={requestClose}
          className="acrylic-3d-circle-btn glass-elastic absolute right-5 top-5 z-30 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-800 hover:text-blue-700"
        >
          <X className="h-4 w-4" />
        </motion.button>

        {/* Scrollable Interior Canvas */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-3 pb-1">
          {/* 1. Rounded [22px] Hero Photo Frame with Frosted Badges & Scrim */}
          <div
            data-testid="place-detail-banner"
            className={`relative h-48 sm:h-52 w-full overflow-hidden rounded-[22px] border border-white/80 shadow-inner ${
              isCafe
                ? 'bg-gradient-to-br from-orange-100/90 via-amber-50/85 to-rose-100/80'
                : 'bg-gradient-to-br from-sky-100/95 via-blue-50/90 to-indigo-100/85'
            }`}
          >
            {(!photoResolved || (hasAttemptedPhoto && !imgLoaded)) && (
              <div
                data-testid="place-photo-skeleton"
                className="glass-skeleton absolute inset-0 z-0"
                aria-label={copy.photoLoadingLabel}
              />
            )}

            {photoResolved && !hasAttemptedPhoto && (
              <div
                aria-hidden="true"
                data-testid="place-photo-fallback"
                className="pointer-events-none absolute inset-0 flex items-center justify-end pr-6 opacity-20"
              >
                {isCafe ? (
                  <Coffee className="h-24 w-24 text-[#EA580C]" />
                ) : (
                  <Compass className="h-24 w-24 text-[#007AFF]" />
                )}
              </div>
            )}

            {hasAttemptedPhoto && (
              <img
                src={resolvedImageUrl}
                alt={getPlaceName(place, lang)}
                referrerPolicy="no-referrer"
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
                onError={() => {
                  setImgError(true);
                  setImgLoaded(false);
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            {hasAttemptedPhoto && imgLoaded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/82 via-slate-900/20 to-slate-950/32"
              />
            )}

            <div className="relative z-10 flex h-full w-full flex-col justify-between px-4 pb-3.5 pt-4 box-border min-w-0">
              <div className="flex items-center gap-2 pr-12">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
                    hasAttemptedPhoto && imgLoaded
                      ? 'bg-slate-950/40 text-white/95 border border-white/25'
                      : isCafe
                        ? 'glass-pastel-peach text-[#C2410C]'
                        : 'glass-pastel-blue text-[#1D4ED8]'
                  }`}
                >
                  {isCafe ? (
                    <Coffee className="h-3 w-3 shrink-0" />
                  ) : (
                    <Compass className="h-3 w-3 shrink-0" />
                  )}
                  <span>{getPlaceCategory(place, lang)}</span>
                </span>
              </div>

              <div className="flex items-end justify-between gap-2.5">
                <div className="flex-1 min-w-0">
                  <h2
                    id="place-detail-title"
                    className={`text-lg sm:text-xl font-bold leading-snug tracking-tight ${
                      hasAttemptedPhoto && imgLoaded ? 'text-white drop-shadow-sm' : 'text-slate-900'
                    }`}
                  >
                    {getPlaceName(place, lang)}
                  </h2>
                  <p
                    className={`text-xs font-medium mt-0.5 truncate ${
                      hasAttemptedPhoto && imgLoaded ? 'text-white/85' : 'text-slate-600'
                    }`}
                  >
                    {getPlaceSecondaryName(place, lang)}
                  </p>
                </div>

                {/* Photo Attribution Badge (Duplicate price badge removed) */}
                <div className="flex flex-col items-end gap-1 shrink-0 max-w-[140px]">
                  {showAttributionBadge && wikiPhoto && (
                    wikiPhoto.sourceUrl ? (
                      <a
                        href={wikiPhoto.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="photo-attribution-badge"
                        title={wikiPhoto.attributionText}
                        className="inline-flex items-center max-w-full rounded-full bg-slate-950/55 backdrop-blur-md px-2 py-0.5 text-[9.5px] font-medium leading-tight text-white/95 hover:bg-slate-950/75 transition-colors"
                      >
                        <span className="truncate">{wikiPhoto.attributionText}</span>
                      </a>
                    ) : (
                      <span
                        data-testid="photo-attribution-badge"
                        title={wikiPhoto.attributionText}
                        className="inline-flex items-center max-w-full rounded-full bg-slate-950/55 backdrop-blur-md px-2 py-0.5 text-[9.5px] font-medium leading-tight text-white/95"
                      >
                        <span className="truncate">{wikiPhoto.attributionText}</span>
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Recessed [20px] Metric & Quick-Action Bar (Day 1 Circular Action Button) */}
          <div className="acrylic-3d-recessed rounded-[20px] p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isCafe ? 'text-[#EA580C]' : 'text-[#007AFF]'
                    }`}
                  />
                  <span className="whitespace-normal break-keep leading-snug">
                    {Array.from(new Set([getProvinceLabel(province, lang), singleCityName].map((value) => value.trim()).filter(Boolean))).join(' · ')}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-slate-600 line-clamp-2">
                  {getPlaceHighlight(place, lang)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-300/45 pt-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                    <Clock className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                    <span className="truncate">{copy.hours}</span>
                  </div>
                  <div className="mt-0.5 whitespace-normal break-keep leading-snug text-[11px] font-bold text-slate-900">
                    {place.hours}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                    <Ticket className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                    <span className="truncate">{copy.price}</span>
                  </div>
                  <div className="mt-0.5 whitespace-normal break-keep leading-snug text-[11px] font-bold text-slate-900">
                    {place.price}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                    <Timer className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                    <span className="truncate">{copy.duration}</span>
                  </div>
                  <div className="mt-0.5 whitespace-normal break-keep leading-snug text-[11px] font-bold text-slate-900">
                    {formattedDuration}
                  </div>
                </div>
              </div>
            </div>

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
              title={
                isAddedToDay1
                  ? formatCopy(lang, 'addedToDay', { day: day1Label }).replace(/^[✓+]\s*/, '')
                  : formatCopy(lang, 'addToDay', { day: day1Label }).replace(/^[✓+]\s*/, '')
              }
              onClick={() => onAddPlaceToDay(place.id, 0)}
              className={`acrylic-3d-circle-btn shrink-0 flex h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-full ${
                isAddedToDay1
                  ? 'glass-pastel-mint text-[#059669]'
                  : 'text-slate-900 hover:text-[#007AFF]'
              }`}
            >
              {isAddedToDay1 ? (
                <Check className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </motion.button>
          </div>

          <button type="button" className="night-window-launch" onClick={() => setNightWindowOpen(true)} aria-label={lang === 'ko' ? 'Night Window 여행 장면 열기' : 'Open Night Window journey preview'}>
            <span className="night-window-launch-art"><span className="night-window-launch-moon"/><span className="night-window-launch-horizon"/></span>
            <span className="night-window-launch-copy"><small>V.ROUTE · INTERACTIVE JOURNEY</small><strong>{lang === 'ko' ? '창가에서 여행 미리보기' : 'See the journey from your window'}</strong><em>{lang === 'ko' ? '드래그해서 시간과 풍경을 바꿔보세요' : 'Drag through the changing scenery'}</em></span>
            <span className="night-window-launch-arrow">↗</span>
          </button>

          {/* 3. Full Description, Address & Multi-Day Pill Bar */}
          <div className="acrylic-3d-recessed rounded-[20px] p-3.5 space-y-3">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {lang === 'ko' ? '장소 소개' : lang === 'ja' ? 'スポット紹介' : lang === 'zh' ? '地点介绍' : lang === 'es' ? 'Sobre el lugar' : lang === 'ru' ? 'О месте' : 'About this place'}
              </div>
              <p className="text-[12.5px] leading-relaxed text-slate-800">
                {getPlaceDescription(place, lang)}
              </p>
            </div>

            {getPlaceHighlights(place, lang) && (
              <div className="border-t border-slate-300/45 pt-2.5">
                <div className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">{lang === 'ko' ? '핵심 포인트 · 대표 메뉴' : lang === 'ja' ? '見どころ・おすすめ' : lang === 'zh' ? '亮点 · 推荐项目' : lang === 'es' ? 'Puntos destacados' : lang === 'ru' ? 'Главное · Рекомендации' : 'Highlights & signature picks'}</div>
                <p className="text-[12.5px] leading-relaxed text-slate-800">{getPlaceHighlights(place, lang)}</p>
              </div>
            )}

            {getPlaceAccess(place, lang) && (
              <div className="border-t border-slate-300/45 pt-2.5">
                <div className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">{lang === 'ko' ? '오시는 길' : lang === 'ja' ? 'アクセス' : lang === 'zh' ? '交通方式' : lang === 'es' ? 'Cómo llegar' : lang === 'ru' ? 'Как добраться' : 'How to get there'}</div>
                <p className="text-[12.5px] leading-relaxed text-slate-800">{getPlaceAccess(place, lang)}</p>
              </div>
            )}

            {getPlaceLocalTip(place, lang) && (
              <div className="border-t border-slate-300/45 pt-2.5">
                <div className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">{lang === 'ko' ? '방문 꿀팁' : lang === 'ja' ? '訪問のコツ' : lang === 'zh' ? '到访提示' : lang === 'es' ? 'Consejo local' : lang === 'ru' ? 'Совет для посещения' : 'Local tip'}</div>
                <p className="text-[12.5px] leading-relaxed text-slate-800">{getPlaceLocalTip(place, lang)}</p>
              </div>
            )}

            <div className="border-t border-slate-300/45 pt-2.5 flex items-start justify-between gap-2 text-xs">
              <div className="flex items-start gap-2 min-w-0">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007AFF]" />
                <div className="min-w-0">
                  <span className="text-[10.5px] font-semibold text-slate-500 block">
                    {copy.address}
                  </span>
                  <span className="text-slate-900 break-words">{displayAddress}</span>
                </div>
              </div>
              <motion.button
                type="button"
                data-motion="true"
                whileTap={{ scale: IOS_TAP_SCALE }}
                transition={IOS_SPRING}
                data-action="copy-address"
                onClick={handleCopyAddress}
                className="acrylic-3d-pill glass-elastic shrink-0 min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[#1D4ED8]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" />
                    <span className="text-[#059669]">{copy.addressCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copy.copyAddress}</span>
                  </>
                )}
              </motion.button>
            </div>

            <div className="border-t border-slate-300/45 pt-2.5">
              <div className="text-[11px] font-bold text-slate-700 mb-2">{copy.addNow}</div>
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
                      className={`glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold ${
                        isAdded ? 'glass-pastel-mint text-[#047857] font-bold' : 'lg-cta-sky'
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

          {/* 4. External Map Navigation (Minimap Removed; RU includes Yandex Maps; JP includes Google/Apple/OSM; KR unchanged) */}
          <div className="acrylic-3d-recessed rounded-[20px] p-3.5 space-y-2">
            <div className="text-xs font-bold text-slate-800">{copy.external}</div>
            {isRussia ? (
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={buildExternalMapUrl('yandex', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="yandex"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-[#007AFF] hover:text-blue-800"
                >
                  <span className="truncate">{copy.yandex}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('google', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="google"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-blue-700 hover:text-blue-800"
                >
                  <span className="truncate">{copy.google}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('osm', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="osm"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  <span className="truncate">{copy.osm}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            ) : isJapan || isSingapore || isHongKong || isMacau || isTaiwan || isThailand || isVietnam || isPhilippines ? (
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={buildExternalMapUrl('google', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="google"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-[#007AFF] hover:text-blue-800"
                >
                  <span className="truncate">{copy.google}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('apple', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="apple"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-slate-900 hover:text-blue-700"
                >
                  <span className="truncate">{copy.apple}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('osm', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="osm"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] sm:text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  <span className="truncate">{copy.osm}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={buildExternalMapUrl('naver', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="naver"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>{copy.naver}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('kakao', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="kakao"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-amber-700 hover:text-amber-800"
                >
                  <span>{copy.kakao}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('google', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="google"
                  className="acrylic-3d-pill glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  <span>{copy.google}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            )}
          </div>

          {/* 5. Real-Time Social Reviews & Hashtags (KR untouched; RU/JP language-aware review link) */}
          <div
            className="acrylic-3d-recessed rounded-[20px] p-3.5"
            data-testid="social-review-links"
          >
            <div className="text-xs font-bold text-slate-900 mb-2.5">{copy.socialReviewsTitle}</div>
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
                  className="acrylic-3d-pill glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] font-semibold leading-tight text-emerald-800"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="text-center break-keep">
                    {lang === 'ko' ? copy.naverBlogReview : copy.googleYandexReview}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                </a>
              ) : isJapan || isSingapore || isHongKong || isMacau || isTaiwan || isThailand || isVietnam || isPhilippines ? (
                <a
                  href={buildExternalSocialUrl(
                    lang === 'ko' ? 'naverBlog' : 'googleReview',
                    place,
                    lang
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-social-link={lang === 'ko' ? 'naverBlog' : 'googleReview'}
                  className="acrylic-3d-pill glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] font-semibold leading-tight text-emerald-800"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="text-center break-keep">
                    {lang === 'ko' ? copy.naverBlogReview : copy.googleReview}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                </a>
              ) : (
                <a
                  href={buildExternalSocialUrl('naverPlace', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-social-link="naverPlace"
                  className="acrylic-3d-pill glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] font-semibold leading-tight text-emerald-800"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span className="text-center break-keep">{copy.naverPlace}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                </a>
              )}

              <a
                href={buildExternalSocialUrl('instagram', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                data-social-link="instagram"
                className="acrylic-3d-pill glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] font-semibold leading-tight text-rose-700"
              >
                <Instagram className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                <span className="text-center break-keep">{copy.instagramTag}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
              </a>

              <a
                href={buildExternalSocialUrl('tiktokYoutube', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                data-social-link="tiktokYoutube"
                className="acrylic-3d-pill glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] font-semibold leading-tight text-sky-800"
              >
                <Video className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                <span className="text-center break-keep">{copy.tiktokYoutubeReview}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
              </a>
            </div>
          </div>
        </div>
        {nightWindowOpen && (
          <NightWindowExperience
            lang={lang}
            place={place}
            onClose={() => setNightWindowOpen(false)}
            onAddToTrip={() => {
              onAddPlaceToDay(place.id, 0);
              setNightWindowOpen(false);
            }}
          />
        )}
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
