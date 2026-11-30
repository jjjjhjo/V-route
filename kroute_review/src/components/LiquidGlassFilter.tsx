import { useEffect, useState } from 'react';
import { applyChromiumClass, createSquircleGlassAssets } from '../utils/liquidGlass';

/**
 * Renders an optional Chromium SVG displacement enhancement. Safari/WebKit uses
 * the shared CSS Clear Liquid Glass material, so it does not pay the Canvas-map cost.
 * The displacement map is generated only for browsers that receive the enhancement.
 */
export function LiquidGlassFilter() {
  const [assets, setAssets] = useState<{
    displacementUrl: string;
    specularUrl: string;
  }>({ displacementUrl: '', specularUrl: '' });

  useEffect(() => {
    const useChromiumRefraction = applyChromiumClass();
    if (!useChromiumRefraction) return;

    const computeForViewport = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const w = vw >= 1024 ? 192 : 144;
      const h = 144;
      setAssets(createSquircleGlassAssets(w, h));
    };

    computeForViewport();

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(computeForViewport, 220);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
    };
  }, []);

  if (!assets.displacementUrl) {
    return null;
  }

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden opacity-0"
    >
      <defs>
        <filter
          id="ios-liquid-glass"
          x="-6%"
          y="-6%"
          width="112%"
          height="112%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={assets.displacementUrl}
            preserveAspectRatio="none"
            result="dispMap"
          />

          {/* Red Channel Dispersion (scale 14) */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redRaw"
          />
          <feDisplacementMap
            in="redRaw"
            in2="dispMap"
            scale="14"
            xChannelSelector="R"
            yChannelSelector="G"
            result="redDisp"
          />

          {/* Green Channel Dispersion (scale 10) */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenRaw"
          />
          <feDisplacementMap
            in="greenRaw"
            in2="dispMap"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
            result="greenDisp"
          />

          {/* Blue Channel Dispersion (scale 7) */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueRaw"
          />
          <feDisplacementMap
            in="blueRaw"
            in2="dispMap"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
            result="blueDisp"
          />

          {/* Recompose RGB chromatic prism */}
          <feBlend in="redDisp" in2="greenDisp" mode="screen" result="rgScreen" />
          <feBlend in="rgScreen" in2="blueDisp" mode="screen" result="rgbRefracted" />

          {assets.specularUrl ? (
            <>
              <feImage
                href={assets.specularUrl}
                preserveAspectRatio="none"
                result="specularRim"
              />
              <feBlend in="rgbRefracted" in2="specularRim" mode="screen" />
            </>
          ) : (
            <feOffset in="rgbRefracted" dx="0" dy="0" />
          )}
        </filter>
      </defs>
    </svg>
  );
}
