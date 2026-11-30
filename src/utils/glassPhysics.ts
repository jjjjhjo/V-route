/**
 * Initializes 120fps+ GPU-composited Liquid Glass internal specular tracking
 * without moving outer button bounds or triggering React state updates:
 * - Updates internal `--gx` / `--gy` / `--glass-x` / `--glass-y` CSS variables
 *   batched in requestAnimationFrame with passive listeners.
 * - Outer bounds stay completely anchored in place; tap pressure uses `scale(0.97)`
 *   only without any `translate3d` displacement or pointer-capture click blocking.
 */
export function initGlassPointerPhysics(): () => void {
  if (typeof document === 'undefined') return () => {};

  let rafId = 0;
  let pendingEl: HTMLElement | null = null;
  let clientX = 0;
  let clientY = 0;

  const setSpecularVars = (el: HTMLElement, rect: DOMRect, x: number, y: number) => {
    const localX = x - rect.left;
    const localY = y - rect.top;
    const pctX = rect.width > 0 ? Math.max(0, Math.min(100, (localX / rect.width) * 100)) : 50;
    const pctY = rect.height > 0 ? Math.max(0, Math.min(100, (localY / rect.height) * 100)) : 50;
    el.style.setProperty('--glass-x', `${localX.toFixed(1)}px`);
    el.style.setProperty('--glass-y', `${localY.toFixed(1)}px`);
    el.style.setProperty('--gx', `${pctX.toFixed(1)}%`);
    el.style.setProperty('--gy', `${pctY.toFixed(1)}%`);
  };

  const flushSpecular = () => {
    rafId = 0;
    if (!pendingEl) return;
    const rect = pendingEl.getBoundingClientRect();
    setSpecularVars(pendingEl, rect, clientX, clientY);
    pendingEl = null;
  };

  const scheduleSpecular = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    const interactive = target?.closest<HTMLElement>('.glass-interactive, .glass-elastic');
    if (!interactive) return;
    pendingEl = interactive;
    clientX = event.clientX;
    clientY = event.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(flushSpecular);
    }
  };

  document.addEventListener('pointerdown', scheduleSpecular, { passive: true });
  document.addEventListener('pointermove', scheduleSpecular, { passive: true });

  return () => {
    document.removeEventListener('pointerdown', scheduleSpecular);
    document.removeEventListener('pointermove', scheduleSpecular);
    if (rafId) cancelAnimationFrame(rafId);
  };
}
