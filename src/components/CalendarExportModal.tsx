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
  const [visible, setVisible] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setScope(currentDayCount > 0 ? 'current' : 'all');
      setRendered(true);
      setVisible(false);
      let activated = false;
      const activate = () => {
        if (activated) return;
        activated = true;
        setVisible(true);
      };
      const rafId = requestAnimationFrame(() => requestAnimationFrame(activate));
      const fallbackTimer = window.setTimeout(activate, 32);
      return () => {
        activated = true;
        cancelAnimationFrame(rafId);
        window.clearTimeout(fallbackTimer);
      };
    }

    setVisible(false);
    const exitTimer = window.setTimeout(() => {
      setRendered(false);
    }, 280);
    return () => window.clearTimeout(exitTimer);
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
      className={`sheet-overlay fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-4 ${
        visible ? 'is-open' : 'is-closing'
      }`}
      onClick={onClose}
    >
      <div
        className={`sheet-card ios-glass-sheet is-responsive-modal flex flex-col overflow-hidden w-full sm:max-w-[560px] rounded-t-[28px] sm:rounded-[28px] max-h-[90dvh] ${
          visible ? 'is-open' : 'is-closing'
        }`}
        onTransitionEnd={(event) => {
          if (!visible && event.target === event.currentTarget && event.propertyName === 'transform') {
            setRendered(false);
          }
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 pt-3 pb-1 sm:hidden">
          <div className="mx-auto h-1 w-10 rounded-full bg-slate-400/50" />
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-6">

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 mb-1.5">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>RFC 5545 · Asia/Seoul</span>
            </div>
            <h2 id="calendar-export-title" className="text-lg sm:text-xl font-bold text-slate-900">
              {copy.calendarModalTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              {copy.calendarModalSub}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="lg-refraction glass-interactive glass-elastic flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-slate-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trip Start Date Picker */}
        <div className="mt-5 glass-subsurface rounded-[16px] p-3.5">
          <label
            htmlFor="calendar-start-date"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-700" />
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
            className="glass-subsurface-subtle w-full min-h-[44px] rounded-[12px] px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors duration-150"
          />
        </div>

        {/* Export Scope Selector */}
        <div className="mt-4">
          <div className="text-xs font-bold text-slate-800 mb-2">{copy.exportScope}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-export-scope="current"
              disabled={currentDayCount === 0}
              aria-pressed={scope === 'current'}
              onClick={() => setScope('current')}
              className={`glass-interactive glass-elastic min-h-[48px] flex items-center justify-between gap-2 rounded-[16px] px-3.5 py-3 text-left disabled:opacity-45 disabled:cursor-not-allowed ${
                scope === 'current'
                  ? 'ios-glass-dock lg-chip-active font-bold'
                  : 'glass-subsurface text-slate-800 hover:text-slate-950'
              }`}
            >
              <span className="text-xs font-semibold leading-snug tracking-tight">
                {formatCopy(lang, 'currentDayOnly', { day: activeDayLabel })}
              </span>
              <span
                className={`shrink-0 text-xs font-bold tabular-nums ${
                  scope === 'current' ? 'text-blue-700' : 'text-slate-600'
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
              className={`glass-interactive glass-elastic min-h-[48px] flex items-center justify-between gap-2 rounded-[16px] px-3.5 py-3 text-left disabled:opacity-45 disabled:cursor-not-allowed ${
                scope === 'all'
                  ? 'ios-glass-dock lg-chip-active font-bold'
                  : 'glass-subsurface text-slate-800 hover:text-slate-950'
              }`}
            >
              <span className="text-xs font-semibold leading-snug tracking-tight">
                {formatCopy(lang, 'allDaysExport', { range: allDaysRange })}
              </span>
              <span
                className={`shrink-0 text-xs font-bold tabular-nums ${
                  scope === 'all' ? 'text-blue-700' : 'text-slate-600'
                }`}
              >
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {/* Schedule Preview Summary */}
        <div className="mt-4 glass-subsurface rounded-[16px] px-3.5 py-2.5 text-xs text-slate-800">
          <div className="font-semibold text-blue-700">
            {formatCopy(lang, 'calendarStopsPreview', { count: scheduledEvents.length })}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
            {selectedStartDate === selectedEndDate
              ? selectedStartDate
              : `${selectedStartDate} ~ ${selectedEndDate}`}
            {scheduledEvents[0] ? ` · ${scheduledEvents[0].summary}` : ''}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            data-action="export-ics"
            disabled={scheduledEvents.length === 0}
            onClick={handleExportIcs}
            className="lg-cta-sky glass-interactive glass-elastic w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] px-4 py-3 text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{copy.exportIcsButton}</span>
          </button>

          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-action="open-google-calendar"
            className={`lg-card glass-interactive glass-elastic w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] px-4 py-3 text-sm font-semibold text-slate-800 hover:text-blue-700 ${
              scheduledEvents.length === 0 ? 'pointer-events-none opacity-45' : ''
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-blue-700" />
            <span>{copy.openGoogleCalendar}</span>
          </a>
        </div>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-700">
          {copy.calendarModalHint}
        </p>
        </div>
      </div>
    </div>
  );
}
