import { useEffect, useState } from 'react';
import { applyGlassFilterClass, createSquircleGlassAssets } from '../utils/liquidGlass';

/**
 * Provides a lightweight SVG displacement accent for the moving specular sheen.
 * Native backdrop-filter remains the cross-browser material fallback; this filter
 * gently bends the highlight layer where SVG displacement filters are supported.
 */
export function LiquidGlassFilter() {
  const [assets, setAssets] = useState<{
    supported: boolean;
    displacementUrl: string;
    specularUrl: string;
  }>({
    supported: false,
    displacementUrl: '',
    specularUrl: '',
  });

  useEffect(() => {
    const supported = applyGlassFilterClass();
    if (!supported) return;
    const generated = createSquircleGlassAssets(140, 140);
    setAssets({
      supported,
      displacementUrl: generated.displacementUrl,
      specularUrl: generated.specularUrl,
    });
  }, []);

  if (!assets.supported || !assets.displacementUrl) {
    return null;
  }

  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{
        position: 'fixed',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <filter
          id="ios-liquid-glass"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          filterUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={assets.displacementUrl}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="dispMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="dispMap"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
          {assets.specularUrl && (
            <>
              <feImage
                href={assets.specularUrl}
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="specularRim"
              />
              <feBlend in="refracted" in2="specularRim" mode="screen" />
            </>
          )}
        </filter>
      </defs>
    </svg>
  );
}
