import { useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
}

export function ToastBanner({ toast }: ToastBannerProps) {
  const [renderedToast, setRenderedToast] = useState<ToastMessage | null>(toast);
  const [visible, setVisible] = useState(Boolean(toast));

  useEffect(() => {
    if (toast) {
      setRenderedToast(toast);
      const rafId = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(rafId);
    }

    setVisible(false);
    const exitTimer = window.setTimeout(() => {
      setRenderedToast(null);
    }, 300);
    return () => window.clearTimeout(exitTimer);
  }, [toast]);

  if (!renderedToast) return null;

  const isSuccess = renderedToast.tone !== 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-banner"
      className={`toast-shell pointer-events-none fixed bottom-[calc(88px+env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(92vw,420px)] flex justify-center ${
        visible ? 'is-visible' : 'is-hidden'
      }`}
    >
      <div
        className="toast-banner inline-flex items-center gap-2.5 rounded-full border border-white/90 bg-white/92 backdrop-blur-xl px-4 py-2.5 text-[13px] font-semibold text-slate-900 shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
      >
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-[#0284C7]" />
        )}
        <span className="leading-snug">{renderedToast.text}</span>
      </div>
    </div>
  );
}
