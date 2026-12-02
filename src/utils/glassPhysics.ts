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
 * Computes the local optical response for a pointer inside a glass surface.
 * The returned values are intentionally bounded so a fast pointer cannot
 * produce abrupt highlight jumps or excessive transforms.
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

/**
 * Computes the dynamic specular rim highlight angle (0..360 deg) from viewport coordinates.
 * Kept for compatibility with the existing tests and optional sensor input.
 */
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

/** Computes a dynamic highlight angle from optional mobile device tilt. */
export function computeSpecularAngleFromTilt(beta: number, gamma: number): number {
  const clampedGamma = clamp(gamma, -45, 45);
  const clampedBeta = clamp((Number.isFinite(beta) ? beta : 30) - 30, -45, 45);
  if (Math.hypot(clampedGamma, clampedBeta) < 0.5) return 135;
  const rad = Math.atan2(clampedBeta, clampedGamma);
  const deg = (rad * 180) / Math.PI + 135;
  return ((deg % 360) + 360) % 360;
}

/** Smooth ambient breathing highlight fallback angle when pointer input is idle. */
export function computeBreathingRimAngle(elapsedMs: number): number {
  const safeMs = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const wave = Math.sin((safeMs / 1000) * 0.65) * 26;
  return (((135 + wave) % 360) + 360) % 360;
}

type PointerSnapshot = {
  clientX: number;
  clientY: number;
  pointerType: string;
  target: EventTarget | null;
};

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

function resetGlassSurface(element: HTMLElement): void {
  element.removeAttribute('data-glass-pointer-active');
  element.removeAttribute('data-glass-pressed');
  element.style.setProperty('--glass-x', '50%');
  element.style.setProperty('--glass-y', '35%');
  element.style.setProperty('--gx', '50%');
  element.style.setProperty('--gy', '35%');
  element.style.setProperty('--rim-angle', '135deg');
  element.style.setProperty('--glass-shift-x', '0px');
  element.style.setProperty('--glass-shift-y', '0px');
  element.style.setProperty('--glass-tilt-x', '0');
  element.style.setProperty('--glass-tilt-y', '0');
}

/**
 * Installs one delegated pointer engine for all glass controls.
 * - Mouse/pen movement steers local highlights and the prism rim.
 * - Touch pointer movement does the same while the finger is down.
 * - The dedicated landing-card grip adds a short elastic drag and spring return.
 * No React state updates or continuous animation loops are used.
 */
export function initGlassPointerPhysics(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const root = document.documentElement;
  root.style.setProperty('--rim-angle', '135deg');
  root.classList.add('has-interactive-glass');

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let activeSurface: HTMLElement | null = null;
  let pressedSurface: HTMLElement | null = null;
  let drag: GlassDragState | null = null;
  let pendingPointer: PointerSnapshot | null = null;
  let frameId = 0;
  let returnTimer: number | null = null;

  const applyPointer = (snapshot: PointerSnapshot) => {
    const surface = findGlassSurface(snapshot.target);
    if (activeSurface && activeSurface !== surface) {
      resetGlassSurface(activeSurface);
    }
    activeSurface = surface;
    if (!surface) return;

    const rect = surface.getBoundingClientRect();
    const metrics = computeGlassPointerMetrics(
      snapshot.clientX,
      snapshot.clientY,
      rect.left,
      rect.top,
      rect.width,
      rect.height
    );

    surface.setAttribute('data-glass-pointer-active', 'true');
    surface.style.setProperty('--glass-x', `${metrics.xPercent.toFixed(2)}%`);
    surface.style.setProperty('--glass-y', `${metrics.yPercent.toFixed(2)}%`);
    surface.style.setProperty('--gx', `${metrics.xPercent.toFixed(2)}%`);
    surface.style.setProperty('--gy', `${metrics.yPercent.toFixed(2)}%`);
    surface.style.setProperty('--rim-angle', `${metrics.angle.toFixed(2)}deg`);
    surface.style.setProperty('--glass-shift-x', `${metrics.shiftX.toFixed(2)}px`);
    surface.style.setProperty('--glass-shift-y', `${metrics.shiftY.toFixed(2)}px`);
    surface.style.setProperty('--glass-tilt-x', metrics.tiltX.toFixed(3));
    surface.style.setProperty('--glass-tilt-y', metrics.tiltY.toFixed(3));
    surface.style.setProperty(
      '--glass-hotspot-alpha',
      snapshot.pointerType === 'touch' ? '0.78' : '0.62'
    );
  };

  const flushPointerFrame = () => {
    frameId = 0;
    const snapshot = pendingPointer;
    pendingPointer = null;
    if (snapshot) applyPointer(snapshot);
  };

  const cancelQueuedPointer = () => {
    pendingPointer = null;
    if (frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  const queuePointer = (event: PointerEvent) => {
    pendingPointer = {
      clientX: event.clientX,
      clientY: event.clientY,
      pointerType: event.pointerType,
      target: event.target,
    };
    if (!frameId) frameId = window.requestAnimationFrame(flushPointerFrame);
  };

  const updateDrag = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const pendingDx = event.clientX - drag.startX;
    const pendingDy = event.clientY - drag.startY;
    if (!drag.started) {
      if (Math.hypot(pendingDx, pendingDy) < 6) return;
      // Preserve natural vertical page scrolling on touch. Horizontal intent
      // becomes a short, elastic glass-surface drag after the gesture is clear.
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
        // Continue tracking at document level if pointer capture is unavailable.
      }
    }
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    const dx = clamp(event.clientX - drag.startX, -44, 44);
    const dy = clamp(event.clientY - drag.startY, -34, 34);
    const vx = (event.clientX - drag.lastX) / dt;
    const vy = (event.clientY - drag.lastY) / dt;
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
    drag.element.classList.add('is-glass-dragging');
    drag.element.classList.remove('is-glass-returning');
    drag.element.setAttribute('data-glass-dragging', 'true');
  };

  const beginDrag = (event: PointerEvent) => {
    if (reducedMotion || event.button > 0) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const handle = target.closest<HTMLElement>('[data-glass-drag-handle]');
    const element = handle?.closest<HTMLElement>('[data-glass-draggable="true"]')
      ?? target.closest<HTMLElement>('[data-glass-draggable="true"]');
    if (!element) return;

    // Buttons, inputs, the globe canvas and map SVG keep their own gestures.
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
        // Pointer capture can be unavailable in synthetic events; document listeners remain active.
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
      // Ignore release errors when the browser already cancelled the pointer.
    }

    returnTimer = window.setTimeout(() => {
      current.element.classList.remove('is-glass-returning');
      returnTimer = null;
    }, 760);
  };

  const onPointerDown = (event: PointerEvent) => {
    queuePointer(event);
    if (pressedSurface) pressedSurface.removeAttribute('data-glass-pressed');
    pressedSurface = findGlassSurface(event.target);
    pressedSurface?.setAttribute('data-glass-pressed', 'true');
    beginDrag(event);
  };

  const onPointerMove = (event: PointerEvent) => {
    queuePointer(event);
    if (drag && event.pointerId === drag.pointerId) updateDrag(event);
  };

  const onPointerUp = (event: PointerEvent) => {
    finishDrag(event);
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
    if (event.pointerType === 'touch') {
      cancelQueuedPointer();
      if (activeSurface) resetGlassSurface(activeSurface);
      activeSurface = null;
    }
  };

  const onPointerCancel = (event: PointerEvent) => {
    cancelQueuedPointer();
    finishDrag(event);
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
    if (activeSurface) resetGlassSurface(activeSurface);
    activeSurface = null;
  };

  const onPointerOut = (event: PointerEvent) => {
    if (event.relatedTarget !== null) return;
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      cancelQueuedPointer();
      if (activeSurface) resetGlassSurface(activeSurface);
      activeSurface = null;
    }
  };

  const onWindowBlur = () => {
    cancelQueuedPointer();
    pressedSurface?.removeAttribute('data-glass-pressed');
    pressedSurface = null;
    if (drag) {
      const synthetic = { pointerId: drag.pointerId } as PointerEvent;
      finishDrag(synthetic);
    }
    if (activeSurface) resetGlassSurface(activeSurface);
    activeSurface = null;
  };

  document.addEventListener('pointerdown', onPointerDown, { passive: false });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointercancel', onPointerCancel, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  window.addEventListener('blur', onWindowBlur);

  return () => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('pointerout', onPointerOut);
    window.removeEventListener('blur', onWindowBlur);
    cancelQueuedPointer();
    if (returnTimer !== null) {
      window.clearTimeout(returnTimer);
      returnTimer = null;
    }
    if (activeSurface) resetGlassSurface(activeSurface);
    pressedSurface?.removeAttribute('data-glass-pressed');
    root.classList.remove('has-interactive-glass');
  };
}
