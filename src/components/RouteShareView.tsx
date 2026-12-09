import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ClipboardPaste,
  Compass,
  FolderPlus,
  Replace,
} from 'lucide-react';
import { COPY, formatDayLabel } from '../data/copy';
import { ensureAllCountriesLoaded, useCountryCacheVersion } from '../data/countryRegistry';
import { CURATED_ROUTES } from '../data/curatedRoutes';
import { getPlace, getPlaceName } from '../data/masterData';
import type { CuratedRouteDaySpec, LanguageCode, RouteDay } from '../types/kroute';
import { decodeRouteShareCode, type DecodedRouteShare } from '../utils/routeShareCode';
import { CalendarExportPopover } from './CalendarExportPopover';

interface RouteShareViewProps {
  lang: LanguageCode;
  days: RouteDay[];
  activeDayIdx: number;
  tripStartDate: string;
  onChangeTripStartDate: (nextDate: string) => void;
  onCalendarExportSuccess: (count: number) => void;
  onApplyDays: (
    daySpecs: CuratedRouteDaySpec[],
    mode: 'replace' | 'append',
    toastMessage: string
  ) => void;
  onOpenDetail: (placeId: string) => void;
}

export function RouteShareView({
  lang,
  days,
  activeDayIdx,
  tripStartDate,
  onChangeTripStartDate,
  onCalendarExportSuccess,
  onApplyDays,
  onOpenDetail,
}: RouteShareViewProps) {
  const copy = COPY[lang];
  const countryCacheVersion = useCountryCacheVersion();
  const [rawCodeInput, setRawCodeInput] = useState('');
  const [decodedShare, setDecodedShare] = useState<DecodedRouteShare | null>(null);
  const [decodeError, setDecodeError] = useState(false);
  const [activeRegionKey, setActiveRegionKey] = useState<string>('ALL');
  const [topCalendarOpen, setTopCalendarOpen] = useState(false);
  const [previewCalendarOpen, setPreviewCalendarOpen] = useState(false);

  useEffect(() => {
    void ensureAllCountriesLoaded();
  }, []);

  const previewRouteDays = useMemo<RouteDay[]>(
    () =>
      decodedShare
        ? decodedShare.days.map((spec, idx) => ({
            id: `preview-day-${idx + 1}`,
            stops: spec.placeIds.map((placeId) => ({ placeId, note: '' })),
          }))
        : [],
    [decodedShare]
  );

  const regionFilters = useMemo(() => {
    const seen = new Set<string>();
    const list: { key: string; label: string }[] = [];
    for (const route of CURATED_ROUTES) {
      if (seen.has(route.regionKey)) continue;
      seen.add(route.regionKey);
      list.push({
        key: route.regionKey,
        label: route.regionLabel[lang],
      });
    }
    return list;
  }, [lang]);

  const visibleCuratedRoutes = useMemo(() => {
    if (activeRegionKey === 'ALL') return CURATED_ROUTES;
    return CURATED_ROUTES.filter((route) => route.regionKey === activeRegionKey);
  }, [activeRegionKey]);

  const parseAndPreview = async (text: string) => {
    await ensureAllCountriesLoaded();
    const parsed = decodeRouteShareCode(text, getPlace);
    if (!parsed) {
      setDecodedShare(null);
      setDecodeError(true);
      return;
    }
    setDecodeError(false);
    setDecodedShare(parsed);
  };

  const handlePasteAndLoad = async () => {
    if (rawCodeInput.trim().length > 0) {
      await parseAndPreview(rawCodeInput);
      return;
    }

    try {
      if (navigator.clipboard?.readText) {
        const clipText = await navigator.clipboard.readText();
        if (clipText && clipText.trim().length > 0) {
          setRawCodeInput(clipText);
          await parseAndPreview(clipText);
          return;
        }
      }
    } catch {
      // Clipboard access denied; fall through to inline validation prompt
    }

    setDecodedShare(null);
    setDecodeError(true);
  };

  const handleApplyDecoded = (mode: 'replace' | 'append') => {
    if (!decodedShare) return;
    onApplyDays(decodedShare.days, mode, copy.friendCodeAppliedToast);
    setDecodedShare(null);
    setRawCodeInput('');
    setDecodeError(false);
  };

  return (
    <section className="space-y-5 text-slate-900">
      {/* Top Section: Friend Course Code Import */}
      <div
        className={`glass-frosted-panel relative rounded-[24px] p-4 sm:p-6 overflow-visible ${
          topCalendarOpen || previewCalendarOpen ? 'z-30' : 'z-10'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/70">
          <div className="min-w-0">
            <h1 className="font-serif-display text-2xl sm:text-[28px] text-slate-900">
              {copy.shareTabTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {copy.shareTabSubtitle}
            </p>
          </div>
          <CalendarExportPopover
            lang={lang}
            days={days}
            activeDayIdx={activeDayIdx}
            tripStartDate={tripStartDate}
            onChangeStartDate={onChangeTripStartDate}
            onExportSuccess={onCalendarExportSuccess}
            onOpenChange={setTopCalendarOpen}
            buttonTestId="open-share-calendar-export"
          />
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              {copy.friendCodeTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
              {copy.friendCodeHelp}
            </p>
          </div>

          <label htmlFor="share-code-textarea" className="sr-only">
            {copy.friendCodeTitle}
          </label>
          <textarea
            id="share-code-textarea"
            data-testid="share-code-input"
            rows={3}
            value={rawCodeInput}
            onChange={(event) => {
              setRawCodeInput(event.target.value);
              if (decodeError) setDecodeError(false);
            }}
            placeholder={copy.friendCodePlaceholder}
            className="w-full rounded-[16px] border border-slate-200/80 bg-white/85 px-3.5 py-2.5 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none transition-colors duration-150 resize-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-action="paste-load-code"
              onClick={() => void handlePasteAndLoad()}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 text-xs sm:text-[13px] font-semibold text-[#0284C7] hover:border-sky-300 hover:bg-sky-50/70 transition-colors cursor-pointer"
            >
              <ClipboardPaste className="h-4 w-4 shrink-0" />
              <span>{copy.friendCodePasteLoadButton}</span>
            </button>

            {rawCodeInput.trim().length > 0 && (
              <button
                type="button"
                data-action="load-share-code"
                onClick={() => void parseAndPreview(rawCodeInput)}
                className="lg-cta-sky min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold cursor-pointer"
              >
                <span>{copy.friendCodeLoadButton}</span>
              </button>
            )}
          </div>

          {decodeError && (
            <p
              role="alert"
              data-testid="share-code-error"
              className="rounded-[12px] border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              {copy.friendCodeInvalid}
            </p>
          )}

          {decodedShare && (
            <div
              data-testid="share-code-preview"
              className="rounded-[16px] border border-[#38BDF8]/50 bg-[#EFF6FF]/75 p-4 space-y-3"
            >
              <div className="font-mono-meta text-[11px] text-[#0284C7]">
                {copy.friendCodePreviewTitle}
              </div>

              <div className="space-y-2">
                {decodedShare.days.map((daySpec, dIdx) => (
                  <div
                    key={`preview-day-${dIdx}`}
                    className="rounded-[12px] border border-white/90 bg-white/85 px-3 py-2 text-xs text-slate-700 shadow-xs"
                  >
                    <span className="font-bold text-[#2563EB] mr-2">
                      {formatDayLabel(lang, dIdx + 1)}
                    </span>
                    <span className="leading-relaxed">
                      {daySpec.placeIds
                        .map((id) => {
                          const p = getPlace(id);
                          return p ? getPlaceName(p, lang) : id;
                        })
                        .join(' → ')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  data-action="apply-share-replace"
                  onClick={() => handleApplyDecoded('replace')}
                  className="lg-cta-sky min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Replace className="h-3.5 w-3.5 shrink-0" />
                  <span>{copy.friendCodeReplaceButton}</span>
                </button>
                <button
                  type="button"
                  data-action="apply-share-append"
                  onClick={() => handleApplyDecoded('append')}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-xs font-semibold text-[#0284C7] hover:border-sky-300 hover:bg-sky-50/70 transition-colors cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 shrink-0" />
                  <span>{copy.friendCodeAppendButton}</span>
                </button>
                <CalendarExportPopover
                  lang={lang}
                  days={previewRouteDays}
                  activeDayIdx={0}
                  tripStartDate={tripStartDate}
                  onChangeStartDate={onChangeTripStartDate}
                  onExportSuccess={onCalendarExportSuccess}
                  onOpenChange={setPreviewCalendarOpen}
                  align="left"
                  buttonTestId="open-preview-calendar-export"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Curated Travel Courses */}
      <div className="glass-frosted-panel rounded-[24px] p-4 sm:p-6">
        <div className="pb-4 border-b border-slate-200/70">
          <h2 className="font-serif-display text-2xl sm:text-[26px] text-slate-900">
            {copy.curatedRoutesTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {copy.curatedRoutesSubtitle}
          </p>
        </div>

        {/* Region Filter Strip */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            data-curated-filter="ALL"
            onClick={() => setActiveRegionKey('ALL')}
            className={`shrink-0 min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeRegionKey === 'ALL'
                ? 'border-[#2563EB] bg-[#2563EB] text-white font-bold shadow-xs'
                : 'border-slate-200/80 bg-white/80 text-slate-700 hover:border-sky-300 hover:text-blue-700'
            }`}
          >
            {copy.all}
          </button>
          {regionFilters.map((region) => {
            const isActive = activeRegionKey === region.key;
            return (
              <button
                key={region.key}
                type="button"
                data-curated-filter={region.key}
                onClick={() => setActiveRegionKey(region.key)}
                className={`shrink-0 min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#2563EB] bg-[#2563EB] text-white font-bold shadow-xs'
                    : 'border-slate-200/80 bg-white/80 text-slate-700 hover:border-sky-300 hover:text-blue-700'
                }`}
              >
                {region.label}
              </button>
            );
          })}
        </div>

        {/* Curated Route Cards */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleCuratedRoutes.map((route) => (
            <article
              key={route.id}
              data-curated-route={route.id}
              className="rounded-[18px] border border-white/90 bg-white/80 p-4 flex flex-col justify-between gap-3.5 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 font-mono-meta text-[10px]">
                  <span className="inline-flex items-center gap-1 text-[#0284C7]">
                    <Compass className="h-3 w-3 shrink-0" />
                    <span>{route.regionLabel[lang]}</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500 tabular-nums">
                    {route.durationLabel[lang]}
                  </span>
                </div>

                <div>
                  <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">
                    {route.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {route.subtitle[lang]}
                  </p>
                </div>

                <div className="space-y-1.5 pt-0.5" data-cache-version={countryCacheVersion}>
                  {route.days.map((daySpec, dIdx) => (
                    <div
                      key={`${route.id}-day-${dIdx}`}
                      className="rounded-[12px] border border-slate-200/75 bg-slate-50/85 px-3 py-2 text-[11.5px] leading-relaxed text-slate-700"
                    >
                      <span className="font-bold text-[#2563EB] mr-1.5">
                        {formatDayLabel(lang, dIdx + 1)}
                      </span>
                      <span className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5">
                        {daySpec.placeIds.map((id, idx) => {
                          const place = getPlace(id);
                          const displayName = place ? getPlaceName(place, lang) : id;
                          return (
                            <span key={`${route.id}-${dIdx}-${id}`} className="inline-flex items-center gap-1">
                              {idx > 0 && (
                                <ArrowRight className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                              )}
                              <button
                                type="button"
                                onClick={() => onOpenDetail(id)}
                                className="font-medium text-slate-800 hover:text-[#0284C7] underline-offset-2 hover:underline text-left cursor-pointer"
                              >
                                {displayName}
                              </button>
                            </span>
                          );
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                data-action="apply-curated-route"
                onClick={() => {
                  void ensureAllCountriesLoaded().then(() => {
                    onApplyDays(route.days, 'replace', copy.curatedRouteAppliedToast);
                  });
                }}
                className="lg-cta-sky min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <span>{copy.applyCuratedRoute}</span>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
