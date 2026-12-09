/**
 * GPU-composited Liquid Glass specular rim angle physics.
 * Updates `--rim-angle` smoothly on pointer movement via requestAnimationFrame
 * without triggering layout or paint thrashing.
 */
export function initGlassPointerPhysics(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (reducedMotionQuery?.matches) {
    root.style.setProperty('--rim-angle', '135deg');
    return () => {};
  }

  let targetAngle = 135;
  let currentAngle = 135;
  let rafId: number | null = null;
  let lastApplied = '';

  const tick = () => {
    rafId = null;
    const diff = ((targetAngle - currentAngle + 540) % 360) - 180;
    currentAngle += diff * 0.16;

    const formatted = `${currentAngle.toFixed(1)}deg`;
    if (formatted !== lastApplied) {
      lastApplied = formatted;
      root.style.setProperty('--rim-angle', formatted);
    }

    if (Math.abs(diff) > 0.15) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const schedule = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    const nx = (event.clientX / width) * 2 - 1;
    const ny = (event.clientY / height) * 2 - 1;
    const deg = (Math.atan2(ny, nx) * 180) / Math.PI + 135;
    targetAngle = ((deg % 360) + 360) % 360;
    schedule();
  };

  const onPointerLeave = () => {
    targetAngle = 135;
    schedule();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}
