import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import {
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Instagram,
  MapPin,
  MessageSquareHeart,
  Plus,
  ShieldAlert,
  Ticket,
  Timer,
  Video,
  X,
} from 'lucide-react';
import { OsmMapView } from './OsmMapView';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  getCountryCodeForPlace,
  getPlaceCategory,
  getPlaceHighlight,
  getPlaceName,
  getPlaceSecondaryName,
  getProvince,
  getProvinceLabel,
} from '../data/masterData';
import { RUSSIA_GUIDE_BY_LANG } from '../data/russiaPlaces';
import { buildExternalMapUrl, buildExternalSocialUrl } from '../utils/mapGeometry';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import {
  fetchPlacePhoto,
  getCachedPlacePhoto,
  type PlacePhotoInfo,
} from '../utils/placePhoto';
import { formatTravelDuration } from '../utils/travelTime';
import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';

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
  const isRussia = getCountryCodeForPlace(place) === 'RU';
  const singleCityName = lang === 'ko' ? place.cityKo : place.cityEn;
  const resolvedImageUrl = wikiPhoto?.imageUrl || place.photos?.[0] || '';
  const hasAttemptedPhoto = Boolean(resolvedImageUrl && !imgError);
  const showAttributionBadge = Boolean(
    wikiPhoto?.imageUrl &&
      imgLoaded &&
      !imgError &&
      (wikiPhoto.sourceType === 'tourapi' || wikiPhoto.sourceType === 'wikimedia') &&
      wikiPhoto.attributionText
  );
  const displayAddress = lang === 'ko' ? place.address : place.addressEn;
  const formattedDuration = formatCopy(lang, 'durationApprox', {
    duration: formatTravelDuration(place.durationMinutes, copy),
  });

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
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden bg-slate-950/28 backdrop-blur-sm p-0 sm:p-4 ${
        isClosing ? 'pointer-events-none' : ''
      }`}
      onClick={() => {
        if (!isClosing) requestClose();
      }}
    >
      <motion.div
        ref={sheetRef}
        initial={isMobile ? { y: fallbackMobileY, opacity: 0 } : { y: 32, opacity: 0, scale: 0.98 }}
        animate={
          isClosing
            ? isMobile
              ? {
                  y: closeTargetY,
                  opacity: 0,
                  transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
                }
              : {
                  y: 32,
                  opacity: 0,
                  scale: 0.98,
                  transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] },
                }
            : isMobile
              ? {
                  y: 0,
                  opacity: 1,
                  transition: { y: IOS_SPRING, opacity: { duration: 0.2 } },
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
              : { y: 32, opacity: 0, scale: 0.98, transition: { duration: 0 } }
            : isMobile
              ? {
                  y: fallbackMobileY,
                  opacity: 0,
                  transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
                }
              : {
                  y: 32,
                  opacity: 0,
                  scale: 0.98,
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
        className="ios-glass-sheet is-responsive-modal flex flex-col overflow-hidden w-full sm:max-w-[600px] rounded-t-[28px] sm:rounded-[28px] max-h-[90dvh]"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          onPointerDown={(e) => {
            if (isMobile && !isClosing) dragControls.start(e);
          }}
          className="shrink-0 pt-3 pb-2 sm:hidden touch-none cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-400/55" />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-6">
          {/* Photo Banner (Skeleton Shimmer -> Photo Fade-In or Clean Fallback) */}
          <div
            data-testid="place-detail-banner"
            className="squircle-inner-16 relative mb-4 h-44 sm:h-48 w-full overflow-hidden rounded-[16px] border border-slate-200/70 bg-gradient-to-br from-sky-100/90 via-blue-50 to-indigo-100/85"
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
                className="pointer-events-none absolute inset-0 flex items-center justify-end pr-6 opacity-15"
              >
                <Compass className="h-24 w-24 text-blue-700" />
              </div>
            )}

            {hasAttemptedPhoto && (
              <img
                src={resolvedImageUrl}
                alt={getPlaceName(place, lang)}
                referrerPolicy="strict-origin-when-cross-origin"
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
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/78 via-slate-900/20 to-slate-950/38"
              />
            )}

            <div className="relative z-10 flex h-full w-full flex-col justify-between p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    hasAttemptedPhoto && imgLoaded ? 'text-white/95 drop-shadow-sm' : 'text-sky-800'
                  }`}
                >
                  <Compass
                    className={`h-3.5 w-3.5 shrink-0 ${
                      hasAttemptedPhoto && imgLoaded ? 'text-sky-300' : 'text-[#1D4ED8]'
                    }`}
                  />
                  <span>{getPlaceCategory(place, lang)}</span>
                  <span className="opacity-60" aria-hidden="true">·</span>
                  <span>{lang === 'ko' ? place.cityKo : place.cityEn}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1.5">
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      hasAttemptedPhoto && imgLoaded ? 'text-sky-200' : 'text-sky-800'
                    }`}
                  >
                    {getProvinceLabel(province, lang)}
                  </div>
                  <div
                    className={`truncate text-base sm:text-lg font-bold ${
                      hasAttemptedPhoto && imgLoaded ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {getPlaceName(place, lang)}
                  </div>
                </div>

                {showAttributionBadge && wikiPhoto && (
                  wikiPhoto.sourceUrl ? (
                    <a
                      href={wikiPhoto.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="photo-attribution-badge"
                      title={wikiPhoto.attributionText}
                      className="inline-flex items-center max-w-full rounded-[10px] bg-slate-950/55 backdrop-blur-md px-2 py-0.5 text-[10px] font-medium leading-tight text-white/95 hover:bg-slate-950/75 transition-colors"
                    >
                      <span className="break-keep">{wikiPhoto.attributionText}</span>
                    </a>
                  ) : (
                    <span
                      data-testid="photo-attribution-badge"
                      title={wikiPhoto.attributionText}
                      className="inline-flex items-center max-w-full rounded-[10px] bg-slate-950/55 backdrop-blur-md px-2 py-0.5 text-[10px] font-medium leading-tight text-white/95"
                    >
                      <span className="break-keep">{wikiPhoto.attributionText}</span>
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5 text-[11px]">
                <span className="font-semibold text-sky-700">
                  {getPlaceCategory(place, lang)}
                </span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <MapPin className="h-3 w-3 text-sky-600" />
                  <span>
                    {getProvinceLabel(province, lang)} · {singleCityName}
                  </span>
                </span>
              </div>
              <h2 id="place-detail-title" className="text-lg sm:text-xl font-bold text-slate-900">
                {getPlaceName(place, lang)}
              </h2>
              <p className="text-xs font-medium text-slate-600 mt-0.5">
                {getPlaceSecondaryName(place, lang)}
              </p>
            </div>

            <motion.button
              type="button"
              data-motion="true"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              aria-label="Close"
              onClick={requestClose}
              className="lg-refraction glass-interactive glass-elastic flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-slate-950"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Highlight & Place Practical Info */}
          <div className="mt-4 glass-subsurface squircle-inner-16 rounded-[16px] p-4 space-y-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                {copy.quickNote}
              </div>
              <p className="text-[13px] leading-relaxed text-slate-800">
                {getPlaceHighlight(place, lang)}
              </p>
            </div>

            <div className="border-t border-slate-200/75 pt-3 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-600 block">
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
                  className="glass-subsurface-subtle glass-interactive glass-elastic shrink-0 min-h-[44px] inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[11px] font-semibold text-[#1D4ED8]"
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
                </motion.button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <div className="glass-subsurface-subtle squircle-inner-12 rounded-[12px] px-3 py-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                    <Clock className="h-3 w-3 text-[#1D4ED8]" />
                    <span>{copy.hours}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-900 break-keep">
                    {place.hours}
                  </div>
                </div>

                <div className="glass-subsurface-subtle squircle-inner-12 rounded-[12px] px-3 py-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                    <Ticket className="h-3 w-3 text-[#1D4ED8]" />
                    <span>{copy.price}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-900 break-keep">
                    {place.price}
                  </div>
                </div>

                <div className="glass-subsurface-subtle squircle-inner-12 rounded-[12px] px-3 py-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                    <Timer className="h-3 w-3 text-[#1D4ED8]" />
                    <span>{copy.duration}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-900 break-keep">
                    {formattedDuration}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive OpenStreetMap Mini Detail Map (Zoom 16) */}
          <div className="mt-4">
            <div className="text-xs font-bold text-slate-800 mb-2">{copy.miniMapTitle}</div>
            <div className="overflow-hidden rounded-[16px] border border-slate-200/75 shadow-sm">
              <OsmMapView
                mode="detail"
                lang={lang}
                place={place}
                testId="place-detail-minimap"
                className="w-full h-[180px] sm:h-[200px]"
              />
            </div>
          </div>

          {/* External Map Navigation */}
          <div className="mt-4">
            <div className="text-xs font-bold text-slate-800 mb-2">{copy.external}</div>
            {isRussia ? (
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={buildExternalMapUrl('google', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="google"
                  className="glass-subsurface glass-interactive glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-blue-700 hover:text-blue-800"
                >
                  <span>{copy.google}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('osm', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="osm"
                  className="glass-subsurface glass-interactive glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  <span>{copy.osm}</span>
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
                  className="glass-subsurface glass-interactive glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>{copy.naver}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('kakao', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="kakao"
                  className="glass-subsurface glass-interactive glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-amber-700 hover:text-amber-800"
                >
                  <span>{copy.kakao}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildExternalMapUrl('google', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-map-link="google"
                  className="glass-subsurface glass-interactive glass-elastic min-h-[44px] flex items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-xs font-bold text-sky-700 hover:text-sky-800"
                >
                  <span>{copy.google}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            )}
          </div>

          {/* Real-Time Social Reviews & Hashtags */}
          <div className="mt-4 glass-subsurface squircle-inner-16 rounded-[16px] p-4" data-testid="social-review-links">
            <div className="text-xs font-bold text-slate-900 mb-2.5">{copy.socialReviewsTitle}</div>
            <div className={`grid grid-cols-1 ${isRussia ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2`}>
              {!isRussia && (
                <a
                  href={buildExternalSocialUrl('naverPlace', place, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-social-link="naverPlace"
                  className="glass-subsurface-subtle glass-interactive glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] sm:text-[11.5px] font-semibold leading-tight text-emerald-800"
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
                className="glass-subsurface-subtle glass-interactive glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] sm:text-[11.5px] font-semibold leading-tight text-rose-700"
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
                className="glass-subsurface-subtle glass-interactive glass-elastic h-auto min-h-[44px] flex items-center justify-center gap-1 rounded-[12px] px-2.5 py-2 text-[11px] sm:text-[11.5px] font-semibold leading-tight text-sky-800"
              >
                <Video className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                <span className="text-center break-keep">{copy.tiktokYoutubeReview}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
              </a>
            </div>
          </div>

          {/* 2026 Russia Local Practical Guide */}
          {isRussia && (
            <div
              data-testid="place-russia-guide"
              className="mt-4 glass-subsurface squircle-inner-16 rounded-[16px] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                <span>{RUSSIA_GUIDE_BY_LANG[lang].title}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RUSSIA_GUIDE_BY_LANG[lang].items.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="glass-subsurface-subtle rounded-[12px] px-3 py-2 space-y-0.5"
                  >
                    <div className="text-[11px] font-bold text-slate-900">{item.label}</div>
                    <p className="text-[11px] leading-relaxed text-slate-700">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add to any Itinerary Day */}
          <div className="mt-5 pb-1">
            <div className="text-xs font-bold text-slate-900 mb-2">{copy.addNow}</div>
            <div className="flex flex-wrap gap-2">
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
                    className={`glass-interactive glass-elastic min-h-[44px] inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold ${
                      isAdded ? 'lg-pill-added font-bold' : 'lg-cta-sky'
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
