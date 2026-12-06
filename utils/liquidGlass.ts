export interface SquircleDisplacementPixel {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function detectChromiumBrowser(userAgent?: string): boolean {
  const ua =
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (!ua) return false;
  return /Chrome|Chromium|Edg|CriOS|OPR/i.test(ua) && !/Firefox|FxiOS/i.test(ua);
}

/**
 * Feature-detects the SVG primitives used by the optional optical sheen layer.
 * This deliberately avoids user-agent checks: iOS Chrome and Edge still use WebKit.
 */
export function supportsSvgDisplacementFilter(): boolean {
  if (typeof document === 'undefined' || typeof CSS === 'undefined') return false;
  try {
    const probe = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'feDisplacementMap'
    ) as SVGElement & { scale?: SVGAnimatedNumber };
    return 'scale' in probe && CSS.supports('filter', 'url(#vroute-liquid-glass-probe)');
  } catch {
    return false;
  }
}

export function applyGlassFilterClass(): boolean {
  if (typeof document === 'undefined') return false;
  const supported = supportsSvgDisplacementFilter();
  document.documentElement.classList.toggle('supports-liquid-glass-filter', supported);
  return supported;
}

/** @deprecated Kept as a backwards-compatible alias for older app code. */
export function applyChromiumClass(): boolean {
  return applyGlassFilterClass();
}

/**
 * Computes normalized squircle bevel displacement (0..255 RGBA) at UV coordinates (0..1).
 * The center interior stays flat (128, 128) so typography inside glass remains crystal-sharp,
 * while the rounded perimeter simulates convex Apple Liquid Glass refraction.
 */
export function computeSquircleRimDisplacement(u: number, v: number): SquircleDisplacementPixel {
  const nx = u * 2 - 1;
  const ny = v * 2 - 1;
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);

  // Superellipse (squircle p = 4) radial field
  const squircleDist = Math.pow(Math.pow(ax, 4) + Math.pow(ay, 4), 0.25);

  const rimStart = 0.72;
  if (squircleDist <= rimStart) {
    return { r: 128, g: 128, b: 128, a: 255 };
  }

  const t = Math.min(1, (squircleDist - rimStart) / (1 - rimStart));
  const bevelStrength = Math.sin(t * Math.PI * 0.85);
  const mag = Math.hypot(nx, ny) || 1;
  const dirX = nx / mag;
  const dirY = ny / mag;

  const r = Math.max(0, Math.min(255, Math.round(128 + dirX * bevelStrength * 116)));
  const g = Math.max(0, Math.min(255, Math.round(128 + dirY * bevelStrength * 116)));

  return { r, g, b: 128, a: 255 };
}

/**
 * Generates compact PNG maps for the optional SVG displacement accent used on
 * the pointer-following specular sheen. The main glass material uses native
 * backdrop-filter for consistent cross-browser rendering.
 */
export function createSquircleGlassAssets(width = 160, height = 160): {
  displacementUrl: string;
  specularUrl: string;
} {
  if (typeof document === 'undefined') {
    return { displacementUrl: '', specularUrl: '' };
  }

  const safeW = Math.max(64, Math.min(240, Math.round(width)));
  const safeH = Math.max(64, Math.min(240, Math.round(height)));

  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = safeW;
  dispCanvas.height = safeH;
  const dispCtx = dispCanvas.getContext('2d');
  if (!dispCtx) {
    return { displacementUrl: '', specularUrl: '' };
  }

  const dispData = dispCtx.createImageData(safeW, safeH);
  const data = dispData.data;

  for (let y = 0; y < safeH; y += 1) {
    const v = y / (safeH - 1);
    for (let x = 0; x < safeW; x += 1) {
      const u = x / (safeW - 1);
      const pixel = computeSquircleRimDisplacement(u, v);
      const offset = (y * safeW + x) * 4;
      data[offset] = pixel.r;
      data[offset + 1] = pixel.g;
      data[offset + 2] = pixel.b;
      data[offset + 3] = pixel.a;
    }
  }
  dispCtx.putImageData(dispData, 0, 0);

  const specCanvas = document.createElement('canvas');
  specCanvas.width = safeW;
  specCanvas.height = safeH;
  const specCtx = specCanvas.getContext('2d');
  let specularUrl = '';
  if (specCtx) {
    const topGrad = specCtx.createLinearGradient(0, 0, 0, safeH);
    topGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    topGrad.addColorStop(0.14, 'rgba(255, 255, 255, 0.05)');
    topGrad.addColorStop(0.86, 'rgba(255, 255, 255, 0.0)');
    topGrad.addColorStop(1, 'rgba(147, 197, 253, 0.12)');
    specCtx.fillStyle = topGrad;
    specCtx.fillRect(0, 0, safeW, safeH);
    specularUrl = specCanvas.toDataURL('image/png');
  }

  return {
    displacementUrl: dispCanvas.toDataURL('image/png'),
    specularUrl,
  };
}
