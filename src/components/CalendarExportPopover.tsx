import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, ChevronDown, Download, ExternalLink } from 'lucide-react';
import { COPY, formatDayLabel } from '../data/copy';
import {
  addDaysToIsoDate,
  buildGoogleCalendarTripUrl,
  downloadIcsFile,
  formatShortDateLabel,
  generateIcsCalendar,
} from '../utils/calendarExport';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import type { LanguageCode, RouteDay } from '../types/kroute';

interface CalendarExportPopoverProps {
  lang: LanguageCode;
  days: RouteDay[];
  activeDayIdx?: number;
  tripStartDate: string;
  onChangeStartDate: (nextDate: string) => void;
  onExportSuccess?: (exportedCount: number) => void;
  onOpenChange?: (open: boolean) => void;
  align?: 'left' | 'right';
  buttonTestId?: string;
}

export function CalendarExportPopover({
  lang,
  days,
  activeDayIdx = 0,
  tripStartDate,
  onChangeStartDate,
  onExportSuccess,
  onOpenChange,
  align = 'right',
  buttonTestId = 'open-calendar-export',
}: CalendarExportPopoverProps) {
  const copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const setOpenState = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenState(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenState(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const totalStops = useMemo(
    () => days.reduce((sum, day) => sum + day.stops.length, 0),
    [days]
  );

  const nonEmptyDayEntries = useMemo(
    () =>
      days
        .map((day, idx) => ({
          day,
          idx,
          dateIso: addDaysToIsoDate(tripStartDate, idx),
        }))
        .filter(({ day }) => day.stops.length > 0),
    [days, tripStartDate]
  );

  const fullTripGoogleUrl = useMemo(
    () =>
      buildGoogleCalendarTripUrl({
        days,
        startDate: tripStartDate,
        lang,
      }),
    [days, tripStartDate, lang]
  );

  const handleDownloadIcs = () => {
    const { icsContent, eventCount, filename } = generateIcsCalendar({
      days,
      activeDayIdx,
      startDate: tripStartDate,
      scope: 'all',
      lang,
    });
    if (eventCount === 0) return;
    downloadIcsFile(icsContent, filename);
    setOpenState(false);
    onExportSuccess?.(eventCount);
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${open ? 'z-50' : 'z-10'}`}
    >
      <motion.button
        type="button"
        data-motion="true"
        whileTap={{ scale: IOS_TAP_SCALE }}
        transition={IOS_SPRING}
        data-action={buttonTestId}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpenState(!open)}
        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 hover:text-blue-700 whitespace-nowrap transition-colors shadow-xs"
      >
        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
        <span>{copy.addToCalendar}</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 opacity-75 transition-transform duration-300 ease-out ${
            open ? 'rotate-180' : ''
          }`}
        />
      </motion.button>

      <motion.div
        role="dialog"
        aria-label={copy.addToCalendar}
        aria-hidden={!open}
        inert={!open}
        data-testid="calendar-export-popover"
        initial={false}
        animate={
          open
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: -6, scale: 0.97 }
        }
        transition={IOS_SPRING}
        style={{
          pointerEvents: open ? 'auto' : 'none',
          transformOrigin: align === 'left' ? 'top left' : 'top right',
        }}
        className={`ios-glass-sheet is-floating-panel absolute top-full mt-2 w-[min(84vw,320px)] rounded-2xl p-3.5 z-50 text-slate-900 ${
          align === 'left' ? 'left-0' : 'left-0 sm:left-auto sm:right-0'
        }`}
      >
        <div className="space-y-3">
          {/* Departure Date Selector */}
          <div className="rounded-xl border border-slate-200/80 bg-white/75 p-2.5">
            <label className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#0284C7] shrink-0" />
                <span>{copy.calendarStartDateShort}</span>
              </span>
              <span className="font-mono-meta text-[10px] text-slate-500 tabular-nums">
                {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}
              </span>
            </label>
            <input
              type="date"
              data-testid="calendar-popover-date-input"
              value={tripStartDate}
              onChange={(event) => {
                if (event.target.value) {
                  onChangeStartDate(event.target.value);
                }
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#0284C7] focus:outline-none"
            />
            {days.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 tabular-nums">
                {days.slice(0, 4).map((d, idx) => (
                  <span key={d.id}>
                    {formatDayLabel(lang, idx + 1)} {formatShortDateLabel(addDaysToIsoDate(tripStartDate, idx))}
                  </span>
                ))}
                {days.length > 4 && <span>+{days.length - 4}</span>}
              </div>
            )}
          </div>

          {totalStops === 0 ? (
            <p className="rounded-xl border border-slate-200/75 bg-white/75 px-3 py-2 text-center text-[11.5px] font-medium text-slate-600">
              {copy.calendarEmptyToast}
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <a
                  href={fullTripGoogleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-action="open-google-calendar-trip"
                  onClick={() => setOpenState(false)}
                  className="lg-cta-sky min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  <span>{copy.calendarGoogleFullTrip}</span>
                </a>

                {nonEmptyDayEntries.length > 1 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600 px-0.5">
                      {copy.calendarByDayLabel}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {nonEmptyDayEntries.map(({ idx, dateIso }) => {
                        const dayUrl = buildGoogleCalendarTripUrl({
                          days,
                          startDate: tripStartDate,
                          lang,
                          dayIdx: idx,
                        });
                        return (
                          <a
                            key={`gcal-day-${idx}`}
                            href={dayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpenState(false)}
                            className="min-h-[40px] inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#2563EB] hover:border-sky-300 hover:bg-sky-50/70 whitespace-nowrap tabular-nums transition-colors"
                          >
                            <span>{formatDayLabel(lang, idx + 1)}</span>
                            <span className="text-slate-500">({formatShortDateLabel(dateIso)})</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-70" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                data-action="download-ics-popover"
                onClick={handleDownloadIcs}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-sky-300 hover:bg-sky-50/70 hover:text-blue-700 whitespace-nowrap transition-colors"
              >
                <Download className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                <span>{copy.calendarDownloadIcsShort}</span>
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
