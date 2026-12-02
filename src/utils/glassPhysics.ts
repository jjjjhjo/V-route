export interface GlassPointerMetrics {
  xPercent: number;
  yPercent: number;
  angle: number;
  shiftX: number;
  shiftY: number;
  tiltX: number;
  tiltY: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Number.isFinite(value) ? value : 0));

/**
 * Pure optical geometry helper kept for math utility tests.
 * Static 3D frosted acrylic surfaces no longer track cursor spotlight gradients.
 */
export function computeGlassPointerMetrics(
  clientX: number,
  clientY: number,
  left: number,
  top: number,
  width: number,
  height: number
): GlassPointerMetrics {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const nx = clamp((clientX - left) / safeW, 0, 1);
  const ny = clamp((clientY - top) / safeH, 0, 1);
  const dx = nx * 2 - 1;
  const dy = ny * 2 - 1;
  const angle = Math.hypot(dx, dy) < 0.015
    ? 135
    : ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;

  return {
    xPercent: nx * 100,
    yPercent: ny * 100,
    angle,
    shiftX: clamp(dx * 3.2, -3.2, 3.2),
    shiftY: clamp(dy * 3.2, -3.2, 3.2),
    tiltX: clamp(dx, -1, 1),
    tiltY: clamp(dy, -1, 1),
  };
}

export function computeSpecularAngleFromPointer(
  clientX: number,
  clientY: number,
  viewportWidth: number,
  viewportHeight: number
): number {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const dx = clientX - safeW / 2;
  const dy = clientY - safeH / 2;
  if (Math.hypot(dx, dy) < 1) return 135;
  const rad = Math.atan2(dy, dx);
  const deg = (rad * 180) / Math.PI + 90;
  return ((deg % 360) + 360) % 360;
}

export function computeSpecularAngleFromTilt(beta: number, gamma: number): number {
  const clampedGamma = clamp(gamma, -45, 45);
  const clampedBeta = clamp((Number.isFinite(beta) ? beta : 30) - 30, -45, 45);
  if (Math.hypot(clampedGamma, clampedBeta) < 0.5) return 135;
  const rad = Math.atan2(clampedBeta, clampedGamma);
  const deg = (rad * 180) / Math.PI + 135;
  return ((deg % 360) + 360) % 360;
}

export function computeBreathingRimAngle(elapsedMs: number): number {
  const safeMs = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const wave = Math.sin((safeMs / 1000) * 0.65) * 26;
  return (((135 + wave) % 360) + 360) % 360;
}

type GlassDragState = {
  element: HTMLElement;
  captureElement: HTMLElement;
  pointerId: number;
  pointerType: string;
  started: boolean;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
};

const GLASS_SURFACE_SELECTOR = [
  '.glass-interactive',
  '.ios-glass-dock',
  '.ios-glass-sheet',
  '.lg-sheet',
  '.sheet-card',
  '.language-menu',
  '.lg-refraction',
  '.ios-glass-card',
  '.bottom-nav',
  '.landing-glass-card',
  '.atlas-card',
  '.map-stage-surface',
  '.glass-subsurface',
  '.glass-subsurface-subtle',
].join(',');

function findGlassSurface(target: EventTarget | null): HTMLElement | null {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return null;
  return target.closest<HTMLElement>(GLASS_SURFACE_SELECTOR);
}

/**
 * Installs tactile press feedback and optional landing-card spring drag.
 * Cursor-tracking spotlight/glow highlights are disabled globally in favor of static 3D acrylic glass.
 */
export function initGlassPointerPhysics(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const root = document.documentElement;
  root.style.setProperty('--rim-angle', '135deg');
  root.classList.add('has-interactive-glass');

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let pressedSurface: HTMLElement | null = null;
  let drag: GlassDragState | null = null;
  let returnTimer: number | null = null;

  const updateDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const pendingDx = event.clientX - drag.startX;
    const pendingDy = event.clientY - drag.startY;
    if (!drag.started) {
      if (Math.hypot(pendingDx, pendingDy) < 6) return;
      if (drag.pointerType === 'touch' && Math.abs(pendingDy) > Math.abs(pendingDx) * 1.15) {
        drag = null;
        return;
      }
      drag.started = true;
      drag.element.classList.add('is-glass-dragging');
      drag.element.classList.remove('is-glass-returning');
      drag.element.setAttribute('data-glass-dragging', 'true');
      try {
        drag.captureElement.setPointerCapture(event.pointerId);
      } catch {
        // Ignore unavailable pointer capture.
      }
    }
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    const dx = clamp(event.clientX - drag.startX, -44, 44);
    const dy = clamp(event.clientY - drag.startY, -34, 34);
    const vx = (event.clientX - drag.lastX) / dt;
    const stretch = clamp(1 + Math.min(0.035, Math.abs(vx) * 0.018 + Math.abs(dx) * 0.00022), 1, 1.04);
    const squash = clamp(1 - (stretch - 1) * 0.46, 0.982, 1);
    const tilt = clamp(dx * 0.018 + vx * 0.55, -1.4, 1.4);

    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = now;

    drag.element.style.setProperty('--glass-drag-x', `${dx.toFixed(2)}px`);
    drag.element.style.setProperty('--glass-drag-y', `${dy.toFixed(2)}px`);
    drag.element.style.setProperty('--glass-drag-scale-x', stretch.toFixed(4));
    drag.element.style.setProperty('--glass-drag-scale-y', squash.toFixed(4));
    drag.element.style.setProperty('--glass-drag-rotate', `${tilt.toFixed(3)}deg`);
  };

  const beginDrag = (event: PointerEvent) => {
    if (reducedMotion || event.button > 0) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const handle = target.closest<HTMLElement>('[data-glass-drag-handle]');
    const element = handle?.closest<HTMLElement>('[data-glass-draggable="true"]')
      ?? target.closest<HTMLElement>('[data-glass-draggable="true"]');
    if (!element) return;

    if (!handle && target.closest('button,a,input,textarea,select,canvas,svg,[role="button"],[data-no-glass-drag]')) {
      return;
    }

    if (returnTimer !== null) {
      window.clearTimeout(returnTimer);
      returnTimer = null;
    }
    drag = {
      element,
      captureElement: element,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      started: Boolean(handle),
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
    };
    if (handle) {
      element.classList.add('is-glass-dragging');
      element.classList.remove('is-glass-returning');
      element.setAttribute('data-glass-dragging', 'true');
      try {
        element.setPointerCapture(event.pointerId);
      } catch {
        // Ignore unavailable pointer capture.
      }
      event.preventDefault();
    }
  };

  const finishDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const current = drag;
    drag = null;
    if (!current.started) return;
    current.element.classList.remove('is-glass-dragging');
    current.element.classList.add('is-glass-returning');
    current.element.removeAttribute('data-glass-dragging');
    current.element.style.setProperty('--glass-drag-x', '0px');
    current.element.style.setProperty('--glass-drag-y', '0px');
    current.element.style.setProperty('--glass-drag-scale-x', '1');
    current.element.style.setProperty('--glass-drag-scale-y', '1');
    current.element.style.setProperty('--glass-drag-rotate', '0deg');

    try {
      if (current.captureElement.hasPointerCapture(event.pointerId)) {
        current.captureElement.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore release errors.
    }

    returnTimer = window.setTimeout(() => {
      current.element.classList.remove('is-glass-returning');
      returnTimer = null;
    }, 760);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (pressedSurface) pressedSurface.removeAttribute('data-glass-pressed');
    pressedSurface = findGlassSurface(event.target);
    pressedSurface?.setAttribute('data-glass-pressed', 'true');
    beginDrag(event);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (drag && event.pointerId === drag.pointerId) updateDrag(event);
  };

  const onPointerUp = (event: PointerEvent) => {
    finishDrag(event);
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
  };

  const onPointerCancel = (event: PointerEvent) => {
    finishDrag(event);
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
  };

  const onWindowBlur = () => {
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
    if (drag) {
      const synthetic = { pointerId: drag.pointerId } as PointerEvent;
      finishDrag(synthetic);
    }
  };

  document.addEventListener('pointerdown', onPointerDown, { passive: false });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointercancel', onPointerCancel, { passive: true });
  window.addEventListener('blur', onWindowBlur);

  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('blur', onWindowBlur);
    if (returnTimer !== null) {
      window.clearTimeout(returnTimer);
      returnTimer = null;
    }
    pressedSurface?.removeAttribute('data-glass-pressed');
    root.classList.remove('has-interactive-glass');
  };
}
