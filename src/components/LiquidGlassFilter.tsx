import { useEffect, useState } from 'react';
import { applyChromiumClass, createSquircleGlassAssets } from '../utils/liquidGlass';

/**
 * Provides iOS 26 optical squircle lens refraction (`feDisplacementMap`) scoped
 * strictly to `x="0%" y="0%" width="100%" height="100%"` so Chromium backdrop-filter
 * refracts edges cleanly inside clipped rounded glass layers with zero outer box artifacts.
 */
export function LiquidGlassFilter() {
  const [assets, setAssets] = useState<{
    isChromium: boolean;
    displacementUrl: string;
    specularUrl: string;
  }>({
    isChromium: false,
    displacementUrl: '',
    specularUrl: '',
  });

  useEffect(() => {
    const isChromium = applyChromiumClass();
    if (!isChromium) return;
    const generated = createSquircleGlassAssets(140, 140);
    setAssets({
      isChromium,
      displacementUrl: generated.displacementUrl,
      specularUrl: generated.specularUrl,
    });
  }, []);

  if (!assets.isChromium || !assets.displacementUrl) {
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
