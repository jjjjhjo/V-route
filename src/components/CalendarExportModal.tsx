import { useEffect, useMemo, useState } from 'react';
import { Calendar, CalendarCheck2, Download, ExternalLink, X } from 'lucide-react';
import { COPY, formatCopy, formatDayLabel } from '../data/copy';
import {
  addDaysToIsoDate,
  buildGoogleCalendarUrl,
  buildScheduledEvents,
  downloadIcsFile,
  generateIcsCalendar,
  type CalendarExportScope,
} from '../utils/calendarExport';
import type { LanguageCode, RouteDay } from '../types/kroute';

interface CalendarExportModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  days: RouteDay[];
  activeDayIdx: number;
  tripStartDate: string;
  onChangeStartDate: (nextDate: string) => void;
  onClose: () => void;
  onExportSuccess: (exportedCount: number) => void;
}

export function CalendarExportModal({
  isOpen,
  lang,
  days,
  activeDayIdx,
  tripStartDate,
  onChangeStartDate,
  onClose,
  onExportSuccess,
}: CalendarExportModalProps) {
  const copy = COPY[lang];
  const currentDay = days[activeDayIdx] || days[0];
  const currentDayCount = currentDay?.stops.length || 0;
  const totalCount = useMemo(
    () => days.reduce((sum, day) => sum + day.stops.length, 0),
    [days]
  );

  const [scope, setScope] = useState<CalendarExportScope>(
    currentDayCount > 0 ? 'current' : 'all'
  );
  const [rendered, setRendered] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setScope(currentDayCount > 0 ? 'current' : 'all');
      setRendered(true);
      return;
    }
    setRendered(false);
  }, [isOpen, currentDayCount]);

  useEffect(() => {
    if (!rendered) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rendered, onClose]);

  const scheduledEvents = useMemo(
    () =>
      buildScheduledEvents({
        days,
        activeDayIdx,
        startDate: tripStartDate,
        scope,
        lang,
      }),
    [days, activeDayIdx, tripStartDate, scope, lang]
  );

  const googleCalendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl({
        days,
        activeDayIdx,
        startDate: tripStartDate,
        scope,
        lang,
      }),
    [days, activeDayIdx, tripStartDate, scope, lang]
  );

  if (!rendered) return null;

  const activeDayLabel = formatDayLabel(lang, activeDayIdx + 1);
  const allDaysRange =
    days.length <= 1
      ? formatDayLabel(lang, 1)
      : `${formatDayLabel(lang, 1)}~${formatDayLabel(lang, days.length)}`;

  const selectedEndDate = addDaysToIsoDate(
    tripStartDate,
    scope === 'current' ? activeDayIdx : Math.max(0, days.length - 1)
  );
  const selectedStartDate = addDaysToIsoDate(
    tripStartDate,
    scope === 'current' ? activeDayIdx : 0
  );

  const handleExportIcs = () => {
    const { icsContent, eventCount, filename } = generateIcsCalendar({
      days,
      activeDayIdx,
      startDate: tripStartDate,
      scope,
      lang,
    });
    if (eventCount === 0) return;
    downloadIcsFile(icsContent, filename);
    onClose();
    onExportSuccess(eventCount);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-export-title"
      data-testid="calendar-export-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden bg-slate-900/35 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="ios-glass-sheet flex flex-col overflow-hidden w-full sm:max-w-[560px] rounded-t-[28px] sm:rounded-[28px] max-h-[90dvh] text-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 pt-3 pb-1 sm:hidden">
          <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] text-[#0284C7] font-semibold mb-1.5">
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>RFC 5545 · {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}</span>
              </div>
              <h2 id="calendar-export-title" className="font-serif-display text-2xl text-slate-900 font-bold">
                {copy.calendarModalTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {copy.calendarModalSub}
              </p>
            </div>

            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white/85 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 rounded-[16px] border border-slate-200/80 bg-white/75 p-3.5">
            <label
              htmlFor="calendar-start-date"
              className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2"
            >
              <Calendar className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>{copy.tripStartDate}</span>
            </label>
            <input
              id="calendar-start-date"
              data-testid="calendar-start-date-input"
              type="date"
              value={tripStartDate}
              onChange={(event) => {
                if (event.target.value) {
                  onChangeStartDate(event.target.value);
                }
              }}
              className="w-full min-h-[44px] rounded-[12px] border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <div className="text-xs font-bold text-slate-800 mb-2">{copy.exportScope}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                data-export-scope="current"
                disabled={currentDayCount === 0}
                aria-pressed={scope === 'current'}
                onClick={() => setScope('current')}
                className={`min-h-[48px] flex items-center justify-between gap-2 rounded-[16px] border px-3.5 py-3 text-left disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${
                  scope === 'current'
                    ? 'border-[#38BDF8] bg-[#EFF6FF] font-bold text-slate-900'
                    : 'border-slate-200/80 bg-white/75 text-slate-700 hover:border-sky-300'
                }`}
              >
                <span className="text-xs font-semibold leading-snug tracking-tight">
                  {formatCopy(lang, 'currentDayOnly', { day: activeDayLabel })}
                </span>
                <span
                  className={`shrink-0 text-xs font-bold tabular-nums ${
                    scope === 'current' ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                >
                  {currentDayCount}
                </span>
              </button>

              <button
                type="button"
                data-export-scope="all"
                disabled={totalCount === 0}
                aria-pressed={scope === 'all'}
                onClick={() => setScope('all')}
                className={`min-h-[48px] flex items-center justify-between gap-2 rounded-[16px] border px-3.5 py-3 text-left disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${
                  scope === 'all'
                    ? 'border-[#38BDF8] bg-[#EFF6FF] font-bold text-slate-900'
                    : 'border-slate-200/80 bg-white/75 text-slate-700 hover:border-sky-300'
                }`}
              >
                <span className="text-xs font-semibold leading-snug tracking-tight">
                  {formatCopy(lang, 'allDaysExport', { range: allDaysRange })}
                </span>
                <span
                  className={`shrink-0 text-xs font-bold tabular-nums ${
                    scope === 'all' ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                >
                  {totalCount}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-[16px] border border-slate-200/80 bg-white/75 px-3.5 py-2.5 text-xs text-slate-700">
            <div className="font-semibold text-[#0284C7]">
              {formatCopy(lang, 'calendarStopsPreview', { count: scheduledEvents.length })}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
              {selectedStartDate === selectedEndDate
                ? selectedStartDate
                : `${selectedStartDate} ~ ${selectedEndDate}`}
              {scheduledEvents[0] ? ` · ${scheduledEvents[0].summary}` : ''}
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              data-action="export-ics"
              disabled={scheduledEvents.length === 0}
              onClick={handleExportIcs}
              className="lg-cta-sky w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] px-4 py-3 text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{copy.exportIcsButton}</span>
            </button>

            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-action="open-google-calendar"
              className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#2563EB] hover:border-sky-300 hover:bg-sky-50/70 transition-colors ${
                scheduledEvents.length === 0 ? 'pointer-events-none opacity-45' : ''
              }`}
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{copy.openGoogleCalendar}</span>
            </a>
          </div>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
            {copy.calendarModalHint}
          </p>
        </div>
      </div>
    </div>
  );
}
