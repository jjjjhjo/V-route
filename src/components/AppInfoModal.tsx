import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import {
  BookOpen,
  Download,
  Info,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import { COPY } from '../data/copy';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageCode, PersistedPlannerState } from '../types/kroute';
import { IOS_SPRING } from '../utils/motionConfig';
import {
  downloadJsonFile,
  exportPlannerBackupJson,
  parsePlannerBackupJson,
} from '../utils/storage';

interface AppInfoModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  plannerState: PersistedPlannerState;
  onClose: () => void;
  onRestoreState: (nextState: PersistedPlannerState) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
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

export function AppInfoModal({
  isOpen,
  lang,
  plannerState,
  onClose,
  onRestoreState,
  onNotify,
}: AppInfoModalProps) {
  const copy = COPY[lang];
  const [showIosGuide, setShowIosGuide] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const dragControls = useDragControls();
  const isMobile = useIsMobileViewport();

  useEffect(() => {
    if (!isOpen) {
      setShowIosGuide(false);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
      onClose();
    } catch {
      onNotify(copy.backupRestoreError, 'info');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="app-info-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-info-modal-title"
          data-testid="app-info-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden bg-slate-950/28 backdrop-blur-sm p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 48, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 48, opacity: 0, scale: 0.98 }}
            transition={IOS_SPRING}
            drag={isMobile ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.08, bottom: 0.55 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 88 || info.velocity.y > 420) {
                onClose();
              }
            }}
            className="ios-glass-sheet is-responsive-modal flex flex-col overflow-hidden w-full sm:max-w-[540px] rounded-t-[28px] sm:rounded-[28px] max-h-[90dvh]"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              onPointerDown={(e) => {
                if (isMobile) dragControls.start(e);
              }}
              className="shrink-0 pt-3 pb-2 sm:hidden touch-none cursor-grab active:cursor-grabbing"
              aria-hidden="true"
            >
              <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-400/55" />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 mb-1">
                    <Info className="h-3.5 w-3.5" />
                    <span>V.ROUTE</span>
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
                  whileTap={{ scale: 0.97 }}
                  transition={IOS_SPRING}
                  aria-label="Close"
                  onClick={onClose}
                  className="lg-refraction glass-interactive glass-elastic flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-slate-950"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="mt-5 space-y-3.5">
                <section className="glass-subsurface rounded-2xl p-4" data-testid="privacy-section">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" />
                    <h3>{copy.privacyTitle}</h3>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {copy.privacyBody}
                  </p>
                </section>

                <section className="glass-subsurface rounded-2xl p-4" data-testid="attribution-section">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <BookOpen className="h-4 w-4 text-sky-600 shrink-0" />
                    <h3>{copy.attributionTitle}</h3>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {copy.attributionBody}
                  </p>
                </section>

                <section className="glass-subsurface rounded-2xl p-4" data-testid="backup-section">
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
                      whileTap={{ scale: 0.97 }}
                      transition={IOS_SPRING}
                      data-action="backup-export"
                      onClick={handleBackupDownload}
                      className="lg-cta-sky glass-interactive glass-elastic min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-bold"
                    >
                      <Download className="h-4 w-4 shrink-0" />
                      <span>{copy.backupDownload}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      data-motion="true"
                      whileTap={{ scale: 0.97 }}
                      transition={IOS_SPRING}
                      data-action="backup-restore"
                      onClick={() => fileInputRef.current?.click()}
                      className="glass-subsurface-subtle glass-interactive glass-elastic min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
                    >
                      <Upload className="h-4 w-4 shrink-0" />
                      <span>{copy.backupRestore}</span>
                    </motion.button>
                  </div>
                </section>

                {!isInstalled && (isInstallable || isIOS) && (
                  <section className="glass-subsurface rounded-2xl p-4">
                    {isInstallable ? (
                      <motion.button
                        type="button"
                        data-motion="true"
                        whileTap={{ scale: 0.97 }}
                        transition={IOS_SPRING}
                        onClick={() => void install()}
                        className="glass-subsurface-subtle glass-interactive glass-elastic w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
                      >
                        <Smartphone className="h-4 w-4 shrink-0" />
                        <span>{copy.pwaInstallButton}</span>
                      </motion.button>
                    ) : (
                      <div className="space-y-2">
                        <motion.button
                          type="button"
                          data-motion="true"
                          whileTap={{ scale: 0.97 }}
                          transition={IOS_SPRING}
                          onClick={() => setShowIosGuide((prev) => !prev)}
                          className="glass-subsurface-subtle glass-interactive glass-elastic w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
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
      )}
    </AnimatePresence>
  );
}
