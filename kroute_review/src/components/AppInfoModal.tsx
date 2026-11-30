import { useEffect, useRef, useState, type ChangeEvent } from 'react';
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

export function AppInfoModal({
  isOpen,
  lang,
  plannerState,
  onClose,
  onRestoreState,
  onNotify,
}: AppInfoModalProps) {
  const copy = COPY[lang];
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    if (isOpen) {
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
    setShowIosGuide(false);
    const exitTimer = window.setTimeout(() => {
      setRendered(false);
    }, 420);
    return () => window.clearTimeout(exitTimer);
  }, [isOpen]);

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

  if (!rendered) return null;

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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-info-modal-title"
      data-testid="app-info-modal"
      className={`sheet-overlay fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-4 ${
        visible ? 'is-open' : 'is-closing'
      }`}
      onClick={onClose}
    >
      <div
        className={`sheet-card ios-glass-sheet is-responsive-modal w-full sm:max-w-[540px] rounded-t-[28px] sm:rounded-[28px] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:p-6 max-h-[88vh] overflow-y-auto ${
          visible ? 'is-open' : 'is-closing'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-400/50 sm:hidden" />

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

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="lg-refraction glass-interactive flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-slate-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3.5">
          {/* 1. Privacy Policy */}
          <section className="glass-subsurface rounded-2xl p-4" data-testid="privacy-section">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" />
              <h3>{copy.privacyTitle}</h3>
            </div>
            <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
              {copy.privacyBody}
            </p>
          </section>

          {/* 2. Data & Photo Attribution */}
          <section className="glass-subsurface rounded-2xl p-4" data-testid="attribution-section">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-sky-600 shrink-0" />
              <h3>{copy.attributionTitle}</h3>
            </div>
            <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700">
              {copy.attributionBody}
            </p>
          </section>

          {/* 3. Itinerary Backup & Restore */}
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
              <button
                type="button"
                data-action="backup-export"
                onClick={handleBackupDownload}
                className="lg-cta-sky glass-interactive min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-bold"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{copy.backupDownload}</span>
              </button>

              <button
                type="button"
                data-action="backup-restore"
                onClick={() => fileInputRef.current?.click()}
                className="glass-subsurface-subtle glass-interactive min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
              >
                <Upload className="h-4 w-4 shrink-0" />
                <span>{copy.backupRestore}</span>
              </button>
            </div>
          </section>

          {/* Optional PWA Install Prompt (Hidden in standalone mode) */}
          {!isInstalled && (isInstallable || isIOS) && (
            <section className="glass-subsurface rounded-2xl p-4">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="glass-subsurface-subtle glass-interactive w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
                >
                  <Smartphone className="h-4 w-4 shrink-0" />
                  <span>{copy.pwaInstallButton}</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowIosGuide((prev) => !prev)}
                    className="glass-subsurface-subtle glass-interactive w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-sky-700"
                  >
                    <Smartphone className="h-4 w-4 shrink-0" />
                    <span>{copy.pwaInstallIosButton}</span>
                  </button>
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
    </div>
  );
}
