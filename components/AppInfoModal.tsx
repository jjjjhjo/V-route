import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import {
  BookOpen,
  Download,
  ExternalLink,
  History,
  Info,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { COPY } from '../data/copy';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageCode, PersistedPlannerState } from '../types/kroute';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';
import {
  downloadJsonFile,
  exportPlannerBackupJson,
  parsePlannerBackupJson,
} from '../utils/storage';

interface AppInfoModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  plannerState: PersistedPlannerState;
  focusSection?: 'privacy' | null;
  onClose: () => void;
  onRestoreState: (nextState: PersistedPlannerState) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
  onPurgeAllData?: () => Promise<void> | void;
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

function AppInfoSheet({
  lang,
  plannerState,
  focusSection = null,
  onClose,
  onRestoreState,
  onNotify,
  onPurgeAllData,
}: Omit<AppInfoModalProps, 'isOpen'>) {
  const copy = COPY[lang];
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [closeTargetY, setCloseTargetY] = useState<number | null>(null);
  const isClosing = closeTargetY !== null;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const privacySectionRef = useRef<HTMLElement | null>(null);
  const closedRef = useRef(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const dragControls = useDragControls();
  const isMobile = useIsMobileViewport();

  useEffect(() => {
    if (focusSection !== 'privacy') return;
    const timer = window.setTimeout(() => {
      privacySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusSection]);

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
    return () => {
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

  const handleBackupDownload = () => {
    const { jsonContent, filename } = exportPlannerBackupJson(plannerState);
    if (downloadJsonFile(jsonContent, filename)) {
      onNotify(copy.backupExportSuccess, 'success');
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const restored = parsePlannerBackupJson(text);
      if (!restored) {
        onNotify(copy.backupRestoreError, 'info');
        return;
      }
      onRestoreState(restored);
      onNotify(copy.backupRestoreSuccess, 'success');
      requestClose();
    } catch {
      onNotify(copy.backupRestoreError, 'info');
    }
  };

  const fallbackMobileY = typeof window !== 'undefined' ? window.innerHeight : 844;

  return (
    <motion.div
      key="app-info-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-info-modal-title"
      data-testid="app-info-modal"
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
        className="ios-glass-sheet is-responsive-modal flex flex-col overflow-hidden w-full sm:max-w-[540px] rounded-t-[28px] sm:rounded-[28px] max-h-[90dvh]"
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
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 mb-1 tabular-nums">
                <Info className="h-3.5 w-3.5" />
                <span>V.ROUTE</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-bold text-slate-900">{copy.appVersionLabel}</span>
              </div>
              <h2 id="app-info-modal-title" className="text-lg sm:text-xl font-bold text-slate-900">
                {copy.appInfoTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                {copy.appInfoSubtitle}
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

              <div className="mt-5 space-y-3.5">
                <section
                  ref={privacySectionRef}
                  data-testid="privacy-section"
                  className={`glass-subsurface squircle-inner-16 rounded-[16px] p-4 ${
                    focusSection === 'privacy' ? 'ring-2 ring-[#007AFF]/45' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <h3>{copy.privacyTitle}</h3>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {copy.privacyBody}
                  </p>
                </section>

                <section className="glass-subsurface squircle-inner-16 rounded-[16px] p-4" data-testid="release-notes-section">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <History className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                      <h3>{copy.releaseNotesTitle}</h3>
                    </span>
                    <span className="text-[11px] font-bold text-[#1D4ED8] tabular-nums">
                      {copy.appVersionLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {copy.releaseNotesSummary}
                  </p>
                </section>

                <section className="glass-subsurface squircle-inner-16 rounded-[16px] p-4" data-testid="attribution-section">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <BookOpen className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <h3>{copy.attributionTitle}</h3>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {copy.attributionBody}
                  </p>
                </section>

                <section className="glass-subsurface squircle-inner-16 rounded-[16px] p-4" data-testid="backup-section">
                  <div className="text-xs font-bold text-slate-900">{copy.backupTitle}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{copy.backupHelp}</p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="hidden"
                    data-testid="backup-restore-input"
                  />

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <motion.button
                      type="button"
                      data-motion="true"
                      whileTap={{ scale: IOS_TAP_SCALE }}
                      transition={IOS_SPRING}
                      data-action="backup-export"
                      onClick={handleBackupDownload}
                      className="lg-cta-sky glass-interactive glass-elastic min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs sm:text-[13px] font-bold"
                    >
                      <Download className="h-4 w-4 shrink-0" />
                      <span>{copy.backupDownload}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      data-motion="true"
                      whileTap={{ scale: IOS_TAP_SCALE }}
                      transition={IOS_SPRING}
                      data-action="backup-restore"
                      onClick={() => fileInputRef.current?.click()}
                      className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-[#1D4ED8]"
                    >
                      <Upload className="h-4 w-4 shrink-0" />
                      <span>{copy.backupRestore}</span>
                    </motion.button>
                  </div>

                  <div className="mt-2.5">
                    <motion.button
                      type="button"
                      data-motion="true"
                      whileTap={{ scale: IOS_TAP_SCALE }}
                      transition={IOS_SPRING}
                      data-action="purge-all-data"
                      onClick={() => void onPurgeAllData?.()}
                      className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs sm:text-[13px] font-bold text-rose-700 hover:text-rose-800"
                    >
                      <Trash2 className="h-4 w-4 shrink-0 text-rose-600" />
                      <span>{copy.purgeAllDataButton}</span>
                    </motion.button>
                  </div>
                </section>

                {!isInstalled && (isInstallable || isIOS) && (
                  <section className="glass-subsurface squircle-inner-16 rounded-[16px] p-4">
                    {isInstallable ? (
                      <motion.button
                        type="button"
                        data-motion="true"
                        whileTap={{ scale: IOS_TAP_SCALE }}
                        transition={IOS_SPRING}
                        onClick={() => void install()}
                        className="glass-subsurface-subtle glass-interactive glass-elastic w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-[#1D4ED8]"
                      >
                        <Smartphone className="h-4 w-4 shrink-0" />
                        <span>{copy.pwaInstallButton}</span>
                      </motion.button>
                    ) : (
                      <div className="space-y-2">
                        <motion.button
                          type="button"
                          data-motion="true"
                          whileTap={{ scale: IOS_TAP_SCALE }}
                          transition={IOS_SPRING}
                          onClick={() => setShowIosGuide((prev) => !prev)}
                          className="glass-subsurface-subtle glass-interactive glass-elastic w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-[#1D4ED8]"
                        >
                          <Smartphone className="h-4 w-4 shrink-0" />
                          <span>{copy.pwaInstallIosButton}</span>
                        </motion.button>
                        {showIosGuide && (
                          <p className="text-xs leading-relaxed text-slate-700 px-1">
                            {copy.pwaInstallIosHint}
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                )}
                <div className="pt-0.5" data-testid="feedback-section">
                  <motion.a
                    href="https://forms.gle/rcuJnYZYNCqZZZ9Q8"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-motion="true"
                    data-testid="settings-feedback-button"
                    whileTap={{ scale: IOS_TAP_SCALE }}
                    transition={IOS_SPRING}
                    className="glass-subsurface-subtle glass-interactive glass-elastic w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[14px] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-[#1D4ED8] hover:text-blue-800"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    <span>{copy.sendFeedbackButton}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  </motion.a>
                </div>
              </div>

              <div
                data-testid="app-version"
                className="mt-5 pt-3 border-t border-slate-900/8 text-center text-[11px] font-semibold text-slate-500 tabular-nums"
              >
                V.ROUTE {copy.appVersionLabel}
              </div>
            </div>
          </motion.div>
        </motion.div>
  );
}

export function AppInfoModal({
  isOpen,
  lang,
  plannerState,
  focusSection = null,
  onClose,
  onRestoreState,
  onNotify,
  onPurgeAllData,
}: AppInfoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <AppInfoSheet
          key="app-info-sheet"
          lang={lang}
          plannerState={plannerState}
          focusSection={focusSection}
          onClose={onClose}
          onRestoreState={onRestoreState}
          onNotify={onNotify}
          onPurgeAllData={onPurgeAllData}
        />
      )}
    </AnimatePresence>
  );
}
