import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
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
  Ticket,
  Timer,
  Video,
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
import type { LanguageCode, PlaceItem, RouteDay } from '../types/kroute';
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
import { NightWindowExperience } from './NightWindowExperience';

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
  const [wikiPhoto, setWikiPhoto] = useState<PlacePhotoInfo | null>(null);
  const [photoResolved, setPhotoResolved] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nightWindowOpen, setNightWindowOpen] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!place) return undefined;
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
      return undefined;
    }

    const cached = getCachedPlacePhoto(place.id);
    if (cached.hit) {
      setWikiPhoto(cached.data);
      setPhotoResolved(true);
      return undefined;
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
    };
  }, []);

  if (!place) {
    return (
      <div
        data-testid="desktop-inspector-empty"
        className="flex h-full flex-col items-center justify-center p-6 text-center"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/12 text-blue-600">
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
  const isRussia = countryCode === 'RU';
  const isJapan = countryCode === 'JP';
  const isSingapore = countryCode === 'SG';
  const isHongKong = countryCode === 'HK';
  const isMacau = countryCode === 'MO';
  const isTaiwan = countryCode === 'TW';
  const isThailand = countryCode === 'TH';
  const isVietnam = countryCode === 'VN';
  const isPhilippines = countryCode === 'PH';
  const isNonKoForeign = isRussia || isJapan || isSingapore || isHongKong || isMacau || isTaiwan || isThailand || isVietnam || isPhilippines;
  const formattedDuration = formatTravelDuration(place.durationMinutes, copy);
  const displayAddress = lang === 'ko' && !isNonKoForeign ? place.address : place.addressEn;
  const singleCityName = lang === 'ko' && !isNonKoForeign ? place.cityKo : place.cityEn;
  const fallbackPhoto = resolvePlaceStaticPhotoUrl(place);
  const resolvedImageUrl = normalizeHttpsUrl(
    wikiPhoto?.imageUrl || (photoResolved ? fallbackPhoto : '')
  );
  const hasAttemptedPhoto = Boolean(resolvedImageUrl) && !imgError;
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
      className="flex h-full flex-col overflow-hidden"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/60 px-4 py-3">
        {variant === 'side' && onBackToRoute ? (
          <button
            type="button"
            onClick={onBackToRoute}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-[11px] font-bold text-slate-800 shadow-sm transition-colors hover:bg-white hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{copy.backToRoutePanel}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/90 bg-white/85 px-2.5 py-1 text-[11px] font-extrabold text-slate-900 shadow-xs">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              <span className="truncate">{getProvinceLabel(province, lang)}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                isCafe ? 'bg-orange-500/12 text-[#C2410C]' : 'bg-blue-500/12 text-[#1D4ED8]'
              }`}
            >
              {isCafe ? <Coffee className="h-3 w-3" /> : <Compass className="h-3 w-3" />}
              <span className="max-w-[140px] truncate">{getPlaceCategory(place, lang)}</span>
            </span>
          </div>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: IOS_TAP_SCALE }}
          transition={IOS_SPRING}
          onClick={() => onAddPlaceToDay(place.id, targetDayIdx)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all shadow-xs ${
            isAddedToTargetDay
              ? 'border border-emerald-300 bg-emerald-50 text-emerald-700'
              : isCafe
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isAddedToTargetDay ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>
            {isAddedToTargetDay
              ? `${targetDayLabel} ${copy.added}`
              : `${targetDayLabel} ${copy.add}`}
          </span>
        </motion.button>
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
        {/* Hero photo banner */}
        <div
          className={`relative h-44 w-full overflow-hidden rounded-[18px] border border-white/80 ${
            isCafe
              ? 'bg-gradient-to-br from-orange-100/95 via-amber-50/85 to-rose-100/80'
              : 'bg-gradient-to-br from-sky-100/95 via-blue-50/85 to-indigo-100/80'
          }`}
        >
          {(!photoResolved || (hasAttemptedPhoto && !imgLoaded)) && (
            <div className="glass-skeleton absolute inset-0" />
          )}
          {photoResolved && !hasAttemptedPhoto && (
            <div
              aria-hidden="true"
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
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
          {hasAttemptedPhoto && imgLoaded && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/20 to-transparent"
            />
          )}

          <div className="relative z-10 flex h-full w-full items-end justify-between gap-2 px-3.5 pb-3 pt-4 box-border min-w-0">
            <div className="min-w-0 flex-1">
              <h2
                className={`text-base font-extrabold leading-snug tracking-tight ${
                  hasAttemptedPhoto && imgLoaded ? 'text-white' : 'text-slate-900'
                }`}
              >
                {getPlaceName(place, lang)}
              </h2>
              <p
                className={`mt-0.5 truncate text-[11px] font-medium ${
                  hasAttemptedPhoto && imgLoaded ? 'text-white/85' : 'text-slate-600'
                }`}
              >
                {getPlaceSecondaryName(place, lang)}
              </p>
            </div>

            {showAttributionBadge && wikiPhoto && (
              <span
                title={wikiPhoto.attributionText}
                className="max-w-[120px] shrink-0 truncate rounded-full bg-slate-950/60 px-2 py-0.5 text-[9px] font-medium text-white/95 backdrop-blur-md"
              >
                {wikiPhoto.attributionText}
              </span>
            )}
          </div>
        </div>

        <button type="button" className="night-window-launch" onClick={() => setNightWindowOpen(true)} aria-label={lang === 'ko' ? 'Night Window 여행 장면 열기' : 'Open Night Window journey preview'}>
          <span className="night-window-launch-art"><span className="night-window-launch-moon"/><span className="night-window-launch-horizon"/></span>
          <span className="night-window-launch-copy"><small>V.ROUTE · INTERACTIVE JOURNEY</small><strong>{lang === 'ko' ? '창가에서 여행 미리보기' : 'See the journey from your window'}</strong><em>{lang === 'ko' ? '드래그해서 시간과 풍경을 바꿔보세요' : 'Drag through the changing scenery'}</em></span>
          <span className="night-window-launch-arrow">↗</span>
        </button>

        {/* Summary & Quick Day 1 Add */}
        <div className="rounded-[18px] border border-white/80 bg-white/65 p-3.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <MapPin
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isCafe ? 'text-[#EA580C]' : 'text-[#007AFF]'
                  }`}
                />
                <span className="truncate">
                  {Array.from(
                    new Set(
                      [getProvinceLabel(province, lang), singleCityName]
                        .map((v) => v.trim())
                        .filter(Boolean)
                    )
                  ).join(' · ')}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-slate-600">
                {getPlaceHighlight(place, lang)}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              onClick={() => onAddPlaceToDay(place.id, targetDayIdx)}
              title={
                isAddedToTargetDay
                  ? `${targetDayLabel} ${copy.added}`
                  : `${targetDayLabel} ${copy.add}`
              }
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                isAddedToTargetDay
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-white/90 bg-white text-slate-900 shadow-sm hover:text-blue-700'
              }`}
            >
              {isAddedToTargetDay ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            </motion.button>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <Clock className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                <span className="truncate">{copy.hours}</span>
              </div>
              <div className="mt-0.5 text-[11px] font-bold leading-snug text-slate-900">
                {place.hours}
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <Ticket className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                <span className="truncate">{copy.price}</span>
              </div>
              <div className="mt-0.5 text-[11px] font-bold leading-snug text-slate-900">
                {place.price}
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <Timer className="h-2.5 w-2.5 shrink-0 text-[#007AFF]" />
                <span className="truncate">{copy.duration}</span>
              </div>
              <div className="mt-0.5 text-[11px] font-bold leading-snug text-slate-900">
                {formattedDuration}
              </div>
            </div>
          </div>
        </div>

        {/* Description, Highlights, Access, Local Tip & Address */}
        <div className="rounded-[18px] border border-white/80 bg-white/65 p-3.5 space-y-3">
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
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
            <p className="text-xs leading-relaxed text-slate-800">
              {getPlaceDescription(place, lang)}
            </p>
          </div>

          {getPlaceHighlights(place, lang) && (
            <div className="border-t border-slate-200/70 pt-2.5">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {copy.highlightsMenuLabel}
              </div>
              <p className="text-xs leading-relaxed text-slate-800">
                {getPlaceHighlights(place, lang)}
              </p>
            </div>
          )}

          {getPlaceAccess(place, lang) && (
            <div className="border-t border-slate-200/70 pt-2.5">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {copy.accessRouteLabel}
              </div>
              <p className="text-xs leading-relaxed text-slate-800">
                {getPlaceAccess(place, lang)}
              </p>
            </div>
          )}

          {getPlaceLocalTip(place, lang) && (
            <div className="border-t border-slate-200/70 pt-2.5">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {copy.localTipLabel}
              </div>
              <p className="text-xs leading-relaxed text-slate-800">
                {getPlaceLocalTip(place, lang)}
              </p>
            </div>
          )}

          <div className="flex items-start justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs">
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold text-slate-500">
                {copy.address}
              </span>
              <span className="break-words text-slate-900">{displayAddress}</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/90 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#1D4ED8] shadow-sm hover:bg-blue-50"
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

          <div className="border-t border-slate-200/70 pt-2.5">
            <div className="mb-1.5 text-[11px] font-bold text-slate-700">{copy.addNow}</div>
            <div className="flex flex-wrap gap-1.5">
              {days.map((day, idx) => {
                const isAdded = day.stops.some((s) => s.placeId === place.id);
                const label = formatDayLabel(lang, idx + 1);
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => onAddPlaceToDay(place.id, idx)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      isAdded
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'lg-cta-sky'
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

        {/* Preserved External Maps */}
        <div className="rounded-[18px] border border-white/80 bg-white/65 p-3.5 space-y-2">
          <div className="text-xs font-bold text-slate-800">{copy.external}</div>
          {isRussia ? (
            <div className="grid grid-cols-3 gap-1.5">
              <a
                href={buildExternalMapUrl('yandex', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-[#007AFF] hover:bg-white"
              >
                <span className="truncate">{copy.yandex}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('google', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-white"
              >
                <span className="truncate">{copy.google}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('osm', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-white"
              >
                <span className="truncate">{copy.osm}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          ) : isJapan || isSingapore || isHongKong || isMacau || isTaiwan || isThailand || isVietnam || isPhilippines ? (
            <div className="grid grid-cols-3 gap-1.5">
              <a
                href={buildExternalMapUrl('google', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-[#007AFF] hover:bg-white"
              >
                <span className="truncate">{copy.google}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('apple', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-slate-900 hover:bg-white"
              >
                <span className="truncate">{copy.apple}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('osm', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-white"
              >
                <span className="truncate">{copy.osm}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              <a
                href={buildExternalMapUrl('naver', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-white"
              >
                <span className="truncate">{copy.naver}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('kakao', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-amber-700 hover:bg-white"
              >
                <span className="truncate">{copy.kakao}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              <a
                href={buildExternalMapUrl('google', place, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-white"
              >
                <span className="truncate">{copy.google}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          )}
        </div>

        {/* Preserved Social Reviews */}
        <div className="rounded-[18px] border border-white/80 bg-white/65 p-3.5 space-y-2">
          <div className="text-xs font-bold text-slate-900">{copy.socialReviewsTitle}</div>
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
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[10.5px] font-semibold text-emerald-800 hover:bg-white"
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
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[10.5px] font-semibold text-emerald-800 hover:bg-white"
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
                className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[10.5px] font-semibold text-emerald-800 hover:bg-white"
              >
                <MessageSquareHeart className="h-3 w-3 shrink-0 text-emerald-600" />
                <span className="truncate">{copy.naverPlace}</span>
              </a>
            )}

            <a
              href={buildExternalSocialUrl('instagram', place, lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[10.5px] font-semibold text-rose-700 hover:bg-white"
            >
              <Instagram className="h-3 w-3 shrink-0 text-rose-500" />
              <span className="truncate">{copy.instagramTag}</span>
            </a>

            <a
              href={buildExternalSocialUrl('tiktokYoutube', place, lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-white/90 bg-white/80 px-2 py-1.5 text-[10.5px] font-semibold text-sky-800 hover:bg-white"
            >
              <Video className="h-3 w-3 shrink-0 text-[#1D4ED8]" />
              <span className="truncate">{copy.tiktokYoutubeReview}</span>
            </a>
          </div>
        </div>

        {/* Prominent Bottom Action Button */}
        <div className="pt-1 pb-1">
          <motion.button
            type="button"
            whileTap={{ scale: IOS_TAP_SCALE }}
            transition={IOS_SPRING}
            onClick={() => onAddPlaceToDay(place.id, targetDayIdx)}
            className={`flex w-full items-center justify-center gap-2 rounded-[16px] py-3 text-[13px] font-extrabold shadow-sm transition-all ${
              isAddedToTargetDay
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-700'
                : isCafe
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:from-orange-600 hover:to-amber-700 shadow-orange-500/20'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/20'
            }`}
          >
            {isAddedToTargetDay ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>
              {isAddedToTargetDay
                ? `${targetDayLabel} ${copy.added}`
                : `${targetDayLabel} ${copy.add}`}
            </span>
          </motion.button>
        </div>
      </div>
      {nightWindowOpen && (
        <NightWindowExperience
          lang={lang}
          place={place}
          onClose={() => setNightWindowOpen(false)}
          onAddToTrip={() => {
            onAddPlaceToDay(place.id, targetDayIdx);
            setNightWindowOpen(false);
          }}
        />
      )}
    </div>
  );
}
