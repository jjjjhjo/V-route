import { memo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SkyThemeBucket } from '../utils/aircraftWindowSolar';
import type { WeatherKind } from '../utils/openMeteoWeather';

export interface AircraftWindowFrameState {
  solarAlt: number;
  solarHa: number;
  nightFactor: number;
  isAnimating: boolean;
  cityLat?: number;
  weatherKind?: WeatherKind;
  cloudCover?: number;
  isThunderstorm?: boolean;
}

interface AircraftWindowProps {
  arrivalSeq: number;
  paused?: boolean;
  frameRef: React.MutableRefObject<AircraftWindowFrameState>;
  skyTheme?: SkyThemeBucket;
  weatherKind?: WeatherKind;
  ariaLabel?: string;
  blindAriaLabel?: string;
}

interface AircraftWindowBlindProps {
  skyTheme: SkyThemeBucket;
  ariaLabel: string;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2') ||
      probe.getContext('webgl') ||
      probe.getContext('experimental-webgl');
    if (!gl) return true;
    const webgl = gl as WebGLRenderingContext;
    const ext = webgl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : webgl.RENDERER;
    const gpu = String(webgl.getParameter(param) || '');
    webgl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uSolarAlt;
  uniform float uSolarHa;
  uniform float uTime;
  uniform float uCloudCover;
  uniform float uRainMix;
  uniform float uSnowMix;
  uniform float uAuroraMix;
  uniform float uMilkyWayMix;
  uniform float uLightning;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Continuous 3D spherical value noise — completely eliminates seams across any projection angle
  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    return mix(nxy0, nxy1, u.z);
  }

  float skyFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = p * 2.04 + vec2(11.3, 5.7);
      a *= 0.5;
    }
    return v;
  }

  float skyFbm3D(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3D(p);
      p = p * 2.05 + vec3(7.1, 13.7, 3.9);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Horizon sits around y=0.43 with gentle 35,000ft planetary curvature
    float cx = (vUv.x - 0.5) * 2.0;
    float curveOffset = -0.048 * cx * cx;
    float horizonY = 0.43 + curveOffset;
    float altY = vUv.y - horizonY;

    float dayW = smoothstep(-2.0, 12.0, uSolarAlt);
    float duskW = smoothstep(-10.5, -0.5, uSolarAlt) * (1.0 - smoothstep(4.0, 15.0, uSolarAlt));
    float nightW = 1.0 - smoothstep(-13.0, -3.5, uSolarAlt);
    float dawnBias = 1.0 - smoothstep(-0.3, 0.3, sin(uSolarHa));

    // Stratospheric Day Palette
    vec3 dayZenith = vec3(0.032, 0.145, 0.365);
    vec3 dayMid = vec3(0.165, 0.435, 0.785);
    vec3 dayHoriz = vec3(0.715, 0.865, 0.965);

    // Dawn / Sunset Atmospheric Scatter Palette
    vec3 duskZenith = mix(vec3(0.085, 0.115, 0.255), vec3(0.095, 0.135, 0.310), dawnBias);
    vec3 duskMid = mix(vec3(0.545, 0.285, 0.415), vec3(0.495, 0.325, 0.515), dawnBias);
    vec3 duskHoriz = mix(vec3(0.955, 0.545, 0.325), vec3(0.945, 0.635, 0.435), dawnBias);

    // Deep Astronomical Midnight Navy (#030712 .. #0A1326)
    vec3 nightZenith = vec3(0.012, 0.024, 0.062);
    vec3 nightMid = vec3(0.022, 0.045, 0.105);
    vec3 nightHoriz = vec3(0.039, 0.075, 0.149);

    float upper = clamp(altY / 0.58, 0.0, 1.0);
    float horizBand = exp(-max(altY, 0.0) * 6.5);

    vec3 cDay = mix(mix(dayHoriz, dayMid, smoothstep(0.0, 0.34, upper)), dayZenith, smoothstep(0.22, 0.95, upper));
    vec3 cDusk = mix(mix(duskHoriz, duskMid, smoothstep(0.0, 0.32, upper)), duskZenith, smoothstep(0.24, 0.92, upper));
    vec3 cNight = mix(mix(nightHoriz, nightMid, smoothstep(0.0, 0.35, upper)), nightZenith, smoothstep(0.22, 0.95, upper));

    vec3 skyCol = cNight * nightW + cDusk * duskW + cDay * dayW;
    float normW = max(nightW + duskW + dayW, 0.001);
    skyCol /= normW;

    // Directional solar horizon glow
    float sunAzimuthX = clamp(0.5 + 0.34 * sin(uSolarHa), 0.12, 0.88);
    float azDist = abs(vUv.x - sunAzimuthX);
    float scatterAtten = (1.0 - 0.65 * uRainMix) * (1.0 - 0.45 * smoothstep(0.45, 0.95, uCloudCover));
    float mieScatter = exp(-azDist * 3.1) * horizBand * (duskW * 0.65 + dayW * 0.24) * scatterAtten;
    vec3 scatterCol = mix(vec3(1.0, 0.68, 0.38), vec3(0.88, 0.95, 1.0), dayW);
    skyCol += scatterCol * mieScatter;

    // Subtle Rayleigh earth limb glow right along the curved horizon
    float limb = exp(-abs(altY) * 26.0);
    vec3 limbCol = mix(vec3(0.10, 0.22, 0.44), vec3(0.75, 0.89, 1.0), dayW);
    limbCol = mix(limbCol, vec3(0.98, 0.64, 0.42), duskW * 0.72);
    skyCol += limbCol * limb * (0.28 + 0.48 * dayW + 0.45 * duskW) * (1.0 - 0.5 * uRainMix);

    // Weather atmospheric color temperature shift
    float overcastMix = smoothstep(0.42, 0.96, uCloudCover) * 0.52;
    vec3 overcastTint = mix(vec3(0.025, 0.045, 0.095), vec3(0.44, 0.53, 0.64), dayW);
    skyCol = mix(skyCol, overcastTint, overcastMix);

    vec3 rainSkyTint = mix(vec3(0.018, 0.032, 0.078), mix(vec3(0.22, 0.29, 0.39), vec3(0.16, 0.23, 0.33), upper), dayW);
    skyCol = mix(skyCol, rainSkyTint, uRainMix * 0.78);

    vec3 snowSkyTint = mix(vec3(0.042, 0.068, 0.135), mix(vec3(0.68, 0.76, 0.85), vec3(0.48, 0.60, 0.74), upper), dayW);
    skyCol = mix(skyCol, snowSkyTint, uSnowMix * 0.66);

    // Distant intra-cloud thunderstorm flash
    if (uLightning > 0.01) {
      float flashProfile = exp(-abs(altY - 0.06) * 3.8);
      float boltNoise = 0.38 + 0.62 * noise2D(vec2(vUv.x * 4.5 + floor(uTime * 3.0), uTime * 0.3));
      skyCol += vec3(0.76, 0.86, 1.0) * uLightning * flashProfile * boltNoise * 0.52;
    }

    // Lower earth backdrop synced identically to distant ocean/terrain haze
    vec3 belowCol = mix(vec3(0.020, 0.042, 0.098), vec3(0.58, 0.76, 0.92), dayW);
    belowCol = mix(belowCol, vec3(0.76, 0.48, 0.38), duskW * 0.75 * (1.0 - 0.65 * uRainMix));
    belowCol = mix(belowCol, mix(vec3(0.025, 0.045, 0.095), vec3(0.45, 0.53, 0.64), dayW), smoothstep(0.40, 0.96, uCloudCover) * 0.45);
    belowCol = mix(belowCol, mix(vec3(0.018, 0.032, 0.078), vec3(0.24, 0.31, 0.40), dayW), uRainMix * 0.78);
    belowCol = mix(belowCol, mix(vec3(0.042, 0.068, 0.135), vec3(0.68, 0.75, 0.84), dayW), uSnowMix * 0.72);
    belowCol += vec3(0.28, 0.34, 0.48) * uLightning;

    float aboveMask = smoothstep(-0.014, 0.014, altY);
    vec3 col = mix(belowCol, skyCol, aboveMask);

    float clearSkyVis = (1.0 - smoothstep(0.48, 0.84, uCloudCover)) * (1.0 - max(uRainMix, uSnowMix));

    // Seamless 3D spherical-coordinate Milky Way (Astrophotography Style matching reference photo)
    if (uMilkyWayMix > 0.01 && altY > 0.015) {
      vec3 skyDir = normalize(vec3((vUv.x - 0.5) * 1.45, altY * 1.15, -1.0));
      // Tilted galactic basis vectors running diagonally across the window
      vec3 gUp = normalize(vec3(-0.62, 0.74, 0.26));
      vec3 gRight = normalize(cross(vec3(0.0, 0.0, -1.0), gUp));
      vec3 gFwd = cross(gUp, gRight);

      vec3 galCoord = vec3(dot(skyDir, gRight), dot(skyDir, gUp), dot(skyDir, gFwd));
      float latOffset = 0.06;
      float galWarp = 0.052 * (skyFbm3D(galCoord * 3.6 + vec3(1.4, 4.2, 2.1)) - 0.5);
      float galLat = (galCoord.y + latOffset) + galWarp;

      float horizonTaper = smoothstep(0.02, 0.16, altY);

      // Multi-layer galactic glow (outer halo, middle nebula, bright core)
      float broadGlow = exp(-galLat * galLat * 12.0) * horizonTaper;
      float middleNebula = exp(-galLat * galLat * 38.0) * horizonTaper;
      float coreBulge = exp(-galLat * galLat * 95.0) * horizonTaper;

      // Cosmic dust cloud turbulence & dark rift filaments
      float gasTexture = skyFbm3D(galCoord * 7.5 + vec3(2.1, 1.8, 5.7));
      float coreBillow = skyFbm3D(galCoord * 14.0 + vec3(5.8, 3.2, 1.4));

      // Complex dark dust lane carving through the center
      float dustLane1 = skyFbm3D(galCoord * vec3(4.8, 14.0, 4.8) + vec3(4.6, 2.1, 3.3));
      float dustLane2 = skyFbm3D(galCoord * vec3(9.2, 26.0, 9.2) + vec3(1.8, 6.2, 7.5));
      float darkRift = smoothstep(0.38, 0.76, dustLane1 * 0.65 + dustLane2 * 0.35);
      float extinction = 1.0 - darkRift * exp(-galLat * galLat * 120.0) * 0.74;

      // Reference Photo Color Palette:
      // Outer interstellar halo: cosmic violet & deep cyan-indigo
      vec3 outerHaloCol = mix(vec3(0.08, 0.14, 0.36), vec3(0.24, 0.16, 0.48), gasTexture);
      // Mid nebula: rich magenta-rose & soft lavender
      vec3 midNebulaCol = mix(vec3(0.46, 0.22, 0.44), vec3(0.82, 0.48, 0.52), gasTexture);
      // Intense core bulge: warm golden-peach, champagne & radiant salmon
      vec3 coreWarmCol = mix(vec3(0.96, 0.68, 0.54), vec3(1.0, 0.88, 0.74), coreBillow);

      vec3 mwLight = (outerHaloCol * broadGlow * 0.38 +
                      midNebulaCol * middleNebula * 0.52 * gasTexture +
                      coreWarmCol * coreBulge * 0.68 * (0.6 + 0.4 * coreBillow)) * extinction;

      col += mwLight * uMilkyWayMix;

      // Denser multi-tier galactic starfield embedded in the Milky Way
      // Tier 1: Powdery micro-stars across the galactic dust
      vec2 fineGridA = floor(vUv * vec2(420.0, 310.0));
      vec2 fineCellA = fract(vUv * vec2(420.0, 310.0)) - 0.5;
      float rndA = hash21(fineGridA + vec2(19.0, 37.0));
      float densityGate = mix(0.982, 0.885, clamp(broadGlow * 1.25, 0.0, 1.0));
      if (rndA > densityGate) {
        float fDist = length(fineCellA);
        float fSpark = exp(-fDist * fDist * 32.0) * horizonTaper;
        float mag = smoothstep(densityGate, 1.0, rndA);
        float sTintRnd = hash21(fineGridA + vec2(7.0, 15.0));
        vec3 sCol = mix(vec3(0.85, 0.92, 1.0), vec3(1.0, 0.91, 0.78), sTintRnd);
        col += sCol * fSpark * (0.32 + 0.78 * mag) * uMilkyWayMix * (0.42 + 0.58 * extinction);
      }

      // Tier 2: Additional crystalline star cluster sparkles along the core
      vec2 fineGridB = floor(vUv * vec2(280.0, 210.0));
      vec2 fineCellB = fract(vUv * vec2(280.0, 210.0)) - 0.5;
      float rndB = hash21(fineGridB + vec2(43.0, 89.0));
      if (rndB > 0.965 && coreBulge > 0.08) {
        float fDistB = length(fineCellB);
        float fSparkB = exp(-fDistB * fDistB * 24.0) * horizonTaper;
        float magB = smoothstep(0.965, 1.0, rndB);
        vec3 sColB = mix(vec3(1.0, 0.94, 0.85), vec3(0.78, 0.90, 1.0), rndB);
        col += sColB * fSparkB * (0.45 + 0.95 * magB) * coreBulge * uMilkyWayMix;
      }
    }

    // High-latitude emerald-to-violet Aurora curtains on clear nights (|lat| >= 50)
    if (uAuroraMix > 0.01 && altY > 0.04) {
      float waveA = 0.11 + 0.055 * sin(vUv.x * 5.0 + uTime * 0.18) + 0.045 * skyFbm(vec2(vUv.x * 3.4 - uTime * 0.07, 1.7));
      float hA = altY - waveA;
      float curtainA = smoothstep(-0.025, 0.035, hA) * exp(-max(hA, 0.0) * 6.4);

      float waveB = 0.19 + 0.048 * cos(vUv.x * 4.2 - uTime * 0.14) + 0.035 * skyFbm(vec2(vUv.x * 4.5 + uTime * 0.06, 5.2));
      float hB = altY - waveB;
      float curtainB = smoothstep(-0.02, 0.03, hB) * exp(-max(hB, 0.0) * 7.2) * 0.62;

      float rayNoise = skyFbm(vec2(vUv.x * 8.5, uTime * 0.22));
      float rayPhase = 0.5 + 0.5 * sin(vUv.x * 36.0 + rayNoise * 6.0 + uTime * 0.36);
      float rays = 0.42 + 0.58 * rayPhase * rayPhase;

      float gradT = smoothstep(0.015, 0.22, max(hA, 0.0));
      vec3 emerald = vec3(0.204, 0.827, 0.600);
      vec3 violet = vec3(0.659, 0.333, 0.969);
      vec3 auroraCol = mix(emerald, violet, gradT);

      float horizFade = smoothstep(0.04, 0.14, altY) * (1.0 - smoothstep(0.38, 0.56, altY));
      col += auroraCol * (curtainA * rays + curtainB * rays) * horizFade * uAuroraMix * 0.68;
    }

    // Crisp astronomical pinpoint sky stars (multi-layer variation in size & brightness)
    if (nightW > 0.05 && altY > 0.025 && clearSkyVis > 0.04) {
      vec2 starGrid = floor(vUv * vec2(190.0, 140.0));
      vec2 starCell = fract(vUv * vec2(190.0, 140.0)) - 0.5;
      float rnd = hash21(starGrid);
      if (rnd > 0.978) {
        float dist = length(starCell);
        float twinkle = 0.72 + 0.28 * sin(uTime * (1.1 + rnd * 2.2) + rnd * 40.0);
        float starSpark = exp(-dist * dist * (rnd > 0.995 ? 24.0 : 42.0)) * smoothstep(0.025, 0.24, altY);
        vec3 starTint = rnd > 0.992 ? vec3(1.0, 0.94, 0.80) : vec3(0.84, 0.91, 1.0);
        float mag = smoothstep(0.978, 1.0, rnd);
        col += starTint * starSpark * nightW * clearSkyVis * twinkle * (0.35 + 0.85 * mag);
      }
    }

    // Occasional Realistic Shooting Stars (별똥별 / Meteors)
    if (nightW > 0.08 && altY > 0.06 && clearSkyVis > 0.12) {
      // Shooting Star A: repeats every ~6.8s across the upper sky
      float cycleA = mod(uTime + 2.2, 6.8);
      float durA = 0.72;
      if (cycleA < durA) {
        float progA = cycleA / durA;
        vec2 startA = vec2(0.86, 0.44);
        vec2 dirA = normalize(vec2(-0.84, -0.48));
        float totalLenA = 0.36;
        vec2 headPosA = startA + dirA * (progA * totalLenA);

        vec2 toPixelA = vUv - startA;
        float projA = dot(toPixelA, dirA);
        float currentHeadProjA = progA * totalLenA;
        float tailLenA = 0.13 * (1.0 - progA * 0.28);

        if (projA <= currentHeadProjA && projA >= currentHeadProjA - tailLenA) {
          vec2 segPointA = startA + dirA * projA;
          float distToLineA = length(vUv - segPointA);
          float tailFadeA = (projA - (currentHeadProjA - tailLenA)) / tailLenA;
          float streakThickA = mix(0.0006, 0.0016, tailFadeA);
          float streakCoreA = exp(-distToLineA / streakThickA * 1.6);
          float brightnessA = sin(progA * 3.14159) * (0.35 + 0.65 * tailFadeA);

          vec3 tailColA = mix(vec3(0.62, 0.82, 1.0), vec3(1.0, 0.85, 0.58), 1.0 - tailFadeA);
          vec3 headColA = vec3(1.0, 1.0, 1.0);
          vec3 meteorColA = mix(tailColA, headColA, pow(tailFadeA, 2.5));

          col += meteorColA * streakCoreA * brightnessA * 2.2 * nightW * clearSkyVis;
        }
      }

      // Shooting Star B: repeats every ~10.4s at steeper angle
      float cycleB = mod(uTime + 7.5, 10.4);
      float durB = 0.62;
      if (cycleB < durB) {
        float progB = cycleB / durB;
        vec2 startB = vec2(0.42, 0.48);
        vec2 dirB = normalize(vec2(-0.68, -0.73));
        float totalLenB = 0.28;
        vec2 headPosB = startB + dirB * (progB * totalLenB);

        vec2 toPixelB = vUv - startB;
        float projB = dot(toPixelB, dirB);
        float currentHeadProjB = progB * totalLenB;
        float tailLenB = 0.11 * (1.0 - progB * 0.22);

        if (projB <= currentHeadProjB && projB >= currentHeadProjB - tailLenB) {
          vec2 segPointB = startB + dirB * projB;
          float distToLineB = length(vUv - segPointB);
          float tailFadeB = (projB - (currentHeadProjB - tailLenB)) / tailLenB;
          float streakThickB = mix(0.0005, 0.0014, tailFadeB);
          float streakCoreB = exp(-distToLineB / streakThickB * 1.6);
          float brightnessB = sin(progB * 3.14159) * (0.30 + 0.70 * tailFadeB);

          vec3 meteorColB = mix(vec3(0.7, 0.9, 1.0), vec3(1.0, 1.0, 1.0), tailFadeB);
          col += meteorColB * streakCoreB * brightnessB * 1.9 * nightW * clearSkyVis;
        }
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const OCEAN_TERRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vWorldXZ;
  varying float vDist;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float d = length(wp.xz);
    wp.y -= d * d * 0.000042;
    vWorldXZ = wp.xz;
    vDist = d;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vWorldXZ;
  varying float vDist;

  uniform float uFlightTime;
  uniform float uSolarAlt;
  uniform float uSolarHa;
  uniform float uCloudCover;
  uniform float uRainMix;
  uniform float uSnowMix;
  uniform float uLightning;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  // Ultra-dense pinpoint starlight-like aerial city sparks on grid scale
  float pinprickLayer(vec2 coord, float densityField, float seedOffset, float sharpness) {
    vec2 cell = floor(coord);
    vec2 local = fract(coord);
    vec2 jitter = hash22(cell + seedOffset) * 0.72 + 0.14;
    float dist = length(local - jitter);
    float rnd = hash21(cell + seedOffset * 3.7);
    // Higher densityField turns on more pinpricks organically; low field leaves total dark voids
    float activeMask = smoothstep(0.12, 0.92, densityField) * step(1.0 - densityField * 0.72, rnd);
    return exp(-dist * dist * sharpness) * activeMask * (0.45 + 0.55 * hash21(cell + seedOffset * 7.3));
  }

  void main() {
    vec2 flow = vWorldXZ * 0.022 + vec2(-uFlightTime * 0.065, -uFlightTime * 0.025);
    float landNoise = fbm(flow);
    float landMask = smoothstep(0.41, 0.52, landNoise);
    float coastBand = exp(-abs(landNoise - 0.46) * 28.0);
    float relief = fbm(flow * 3.4);

    float dayW = smoothstep(-2.0, 12.0, uSolarAlt);
    float duskW = smoothstep(-10.5, -0.5, uSolarAlt) * (1.0 - smoothstep(4.0, 15.0, uSolarAlt));
    float nightW = 1.0 - smoothstep(-13.0, -3.5, uSolarAlt);

    vec3 oceanDay = mix(vec3(0.035, 0.135, 0.255), vec3(0.075, 0.225, 0.365), relief);
    vec3 landDay = mix(vec3(0.115, 0.165, 0.195), vec3(0.215, 0.245, 0.255), relief);

    vec3 oceanNight = vec3(0.005, 0.011, 0.028);
    vec3 landNight = vec3(0.008, 0.014, 0.026);

    vec3 surfaceCol = mix(oceanNight, landNight, landMask) * nightW +
                      mix(oceanDay, landDay, landMask) * (dayW + duskW * 0.55);

    if (uSnowMix > 0.01) {
      vec3 snowTerrain = mix(vec3(0.085, 0.125, 0.225), vec3(0.84, 0.90, 0.96), dayW + duskW * 0.42);
      surfaceCol = mix(surfaceCol, snowTerrain * (0.72 + 0.34 * relief), landMask * uSnowMix * 0.84);
    }

    float transmittance =
      (1.0 - smoothstep(0.48, 0.96, uCloudCover) * 0.72) *
      (1.0 - uRainMix * 0.70) *
      (1.0 - uSnowMix * 0.58);

    // Subtle golden sun glint on ocean waves
    float waveSpec = smoothstep(0.62, 0.88, noise(flow * 11.0 + vec2(uFlightTime * 0.2, 0.0)));
    float sunAz = clamp(sin(uSolarHa), -0.8, 0.8);
    float glintMask = (1.0 - landMask) * exp(-abs(vWorldXZ.x * 0.015 - sunAz * 0.6) * 2.4);
    vec3 glintCol = mix(vec3(0.95, 0.68, 0.36), vec3(0.85, 0.94, 1.0), dayW);
    surfaceCol += glintCol * waveSpec * glintMask * (dayW * 0.25 + duskW * 0.45) * transmittance;

    // 35,000ft Photographic Pinprick Nocturnal City Lights + Large Dark Voids
    float cityLightOn = 1.0 - smoothstep(-6.5, 3.5, uSolarAlt);
    if (cityLightOn > 0.01) {
      // Multi-scale FBM urban settlement pockets separated by large unlit ocean bays, rivers, and mountains
      float urbanCluster = smoothstep(0.46, 0.72, fbm(flow * 1.45 + vec2(3.1, 7.4)));
      float subCorridor = 1.0 - smoothstep(0.0, 0.085, abs(fbm(flow * 2.6 + vec2(8.7, 1.9)) - 0.5));
      float darkVoids = smoothstep(0.50, 0.74, fbm(flow * 1.15 - vec2(5.4, 2.3)));
      float riverCut = smoothstep(0.0, 0.045, abs(fbm(flow * 2.1 + vec2(1.4, 9.2)) - 0.5));

      float basinMask = clamp((urbanCluster * 0.95 + subCorridor * 0.48 + coastBand * 0.52) * landMask * (1.0 - 0.88 * darkVoids) * mix(0.25, 1.0, riverCut), 0.0, 1.0);

      // Thousands of razor-sharp pinpoint lights at 3 spatial scales (downtown -> arterial -> suburban)
      vec2 domainWarp = vec2(fbm(flow * 3.8), fbm(flow * 3.8 + vec2(6.2, 3.1))) * 0.35;
      float pDense = pinprickLayer((flow + domainWarp) * 62.0, basinMask, 1.3, 64.0);
      float pMid   = pinprickLayer((flow + domainWarp * 0.7) * 34.0, basinMask * 0.9 + subCorridor * 0.25, 5.7, 52.0);
      float pBright = pinprickLayer(flow * 19.0, urbanCluster * basinMask, 11.1, 44.0);

      // Fine high-frequency sodium dust glints
      float sparkleNoise = fract(sin(dot(floor(flow * 88.0), vec2(12.9898, 78.233))) * 43758.5453);
      float fineDust = step(0.84, sparkleNoise) * smoothstep(0.35, 0.85, basinMask) * 0.28;

      vec3 amberSodium = vec3(0.961, 0.620, 0.043); // #F59E0B
      vec3 warmGold = vec3(0.984, 0.749, 0.141);    // #FBBF24
      vec3 crispWhite = vec3(0.996, 0.953, 0.780);  // #FEF3C7

      vec3 pinRadiance =
        amberSodium * (pDense * 1.15 + fineDust) +
        warmGold * (pMid * 1.25) +
        crispWhite * (pBright * 1.45);

      // Subtle atmospheric urban dome glow strictly beneath dense populated cores
      vec3 urbanHaze = amberSodium * pow(basinMask * urbanCluster, 1.8) * 0.12;

      float distFade = 1.0 - smoothstep(220.0, 680.0, vDist);
      surfaceCol += (pinRadiance + urbanHaze) * cityLightOn * distFade * clamp(transmittance + 0.14, 0.14, 1.0);
    }

    // Distance atmospheric perspective haze synced identically to sky belowCol
    float horizonFog = smoothstep(280.0, 780.0, vDist);
    vec3 fogCol = mix(vec3(0.020, 0.042, 0.098), vec3(0.58, 0.76, 0.92), dayW);
    fogCol = mix(fogCol, vec3(0.76, 0.48, 0.38), duskW * 0.75 * (1.0 - 0.65 * uRainMix));
    fogCol = mix(fogCol, mix(vec3(0.025, 0.045, 0.095), vec3(0.45, 0.53, 0.64), dayW), smoothstep(0.40, 0.96, uCloudCover) * 0.45);
    fogCol = mix(fogCol, mix(vec3(0.018, 0.032, 0.078), vec3(0.24, 0.31, 0.40), dayW), uRainMix * 0.78);
    fogCol = mix(fogCol, mix(vec3(0.042, 0.068, 0.135), vec3(0.68, 0.75, 0.84), dayW), uSnowMix * 0.72);
    fogCol += vec3(0.28, 0.34, 0.48) * uLightning;
    surfaceCol = mix(surfaceCol, fogCol, horizonFog);

    gl_FragColor = vec4(surfaceCol, 1.0);
  }
`;

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vWorldXZ;
  varying float vDist;
  varying float vLayerIdx;
  uniform float uLayerIdx;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float d = length(wp.xz);
    wp.y -= d * d * 0.000038;
    vWorldXZ = wp.xz;
    vDist = d;
    vLayerIdx = uLayerIdx;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vWorldXZ;
  varying float vDist;
  varying float vLayerIdx;

  uniform float uFlightTime;
  uniform float uSolarAlt;
  uniform float uSolarHa;
  uniform float uLayerSpeed;
  uniform float uLayerDensity;
  uniform float uLayerSeed;
  uniform float uOctaves;
  uniform float uCloudCover;
  uniform float uRainMix;
  uniform float uSnowMix;
  uniform float uLightning;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uOctaves) break;
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(17.3, 9.2);
      a *= 0.49;
    }
    return v;
  }

  void main() {
    vec2 uv = vWorldXZ * 0.052 + vec2(-uFlightTime * 0.14 * uLayerSpeed, -uFlightTime * 0.048 * uLayerSpeed) + vec2(uLayerSeed, uLayerSeed * 0.7);
    float warp = fbm(uv * 0.65);
    float base = fbm(uv + vec2(warp * 0.45, -warp * 0.35));

    // Broken, volumetric wispy patches even in clear/partly cloudy nights so clouds drift softly over city lights
    float weatherCoverBoost = clamp((uCloudCover - 0.32) * 0.32 + max(uRainMix, uSnowMix) * 0.18, -0.06, 0.26);
    float coverage = smoothstep(0.45 - uLayerDensity * 0.08 - weatherCoverBoost, 0.79 - weatherCoverBoost * 0.35, base);
    if (coverage < 0.015) discard;

    vec2 lightDir = normalize(vec2(sin(uSolarHa) * 0.8, 0.55));
    float dSample = fbm(uv + lightDir * 0.18 + vec2(warp * 0.45, -warp * 0.35));
    float lit = clamp(0.55 + (base - dSample) * 3.8 + vLayerIdx * 0.12, 0.0, 1.0);

    float dayW = smoothstep(-2.0, 12.0, uSolarAlt);
    float duskW = smoothstep(-10.5, -0.5, uSolarAlt) * (1.0 - smoothstep(4.0, 15.0, uSolarAlt));
    float nightW = 1.0 - smoothstep(-13.0, -3.5, uSolarAlt);

    vec3 topDay = vec3(0.98, 0.99, 1.0);
    vec3 botDay = vec3(0.48, 0.62, 0.79);

    vec3 topDusk = vec3(1.0, 0.74, 0.58);
    vec3 botDusk = vec3(0.32, 0.25, 0.44);

    // Moonlit cool indigo cloud tops over deep slate bases at night
    vec3 topNight = vec3(0.10, 0.15, 0.27);
    vec3 botNight = vec3(0.020, 0.036, 0.080);

    topDay = mix(topDay, vec3(0.36, 0.43, 0.53), uRainMix * 0.85);
    botDay = mix(botDay, vec3(0.14, 0.18, 0.27), uRainMix * 0.88);
    topDusk = mix(topDusk, vec3(0.36, 0.30, 0.42), uRainMix * 0.75);
    topNight = mix(topNight, vec3(0.06, 0.09, 0.16), uRainMix * 0.75);

    topDay = mix(topDay, vec3(0.92, 0.96, 1.0), uSnowMix * 0.7);
    botDay = mix(botDay, vec3(0.46, 0.56, 0.69), uSnowMix * 0.75);
    topNight = mix(topNight, vec3(0.20, 0.27, 0.42), uSnowMix * 0.6);

    float normW = max(dayW + duskW + nightW, 0.001);
    vec3 litTop = (topDay * dayW + topDusk * duskW + topNight * nightW) / normW;
    vec3 shadowBot = (botDay * dayW + botDusk * duskW + botNight * nightW) / normW;

    vec3 cloudCol = mix(shadowBot, litTop, smoothstep(0.15, 0.92, lit));

    // Organic warm amber subsurface glow synced seamlessly to terrain urban basins beneath drifting clouds
    float cityGlowOn = 1.0 - smoothstep(-6.5, 3.5, uSolarAlt);
    if (cityGlowOn > 0.02) {
      vec2 groundFlow = vWorldXZ * 0.022 + vec2(-uFlightTime * 0.065, -uFlightTime * 0.025);
      float urbanHeat = smoothstep(0.46, 0.72, fbm(groundFlow * 1.45 + vec2(3.1, 7.4)));
      float landMask = smoothstep(0.41, 0.52, fbm(groundFlow));
      float darkVoids = smoothstep(0.50, 0.74, fbm(groundFlow * 1.15 - vec2(5.4, 2.3)));
      float thicknessDiff = (1.0 - lit * 0.7) * (0.4 + 0.6 * coverage);
      float subsurface = urbanHeat * landMask * (1.0 - 0.85 * darkVoids) * thicknessDiff * (1.0 - 0.55 * uRainMix);
      cloudCol += mix(vec3(0.961, 0.620, 0.043), vec3(0.984, 0.749, 0.141), urbanHeat) * subsurface * cityGlowOn * 0.46;
    }

    if (uLightning > 0.01) {
      cloudCol += vec3(0.74, 0.85, 1.0) * uLightning * (0.35 + 0.65 * (1.0 - lit));
    }

    float horizonFade = 1.0 - smoothstep(260.0, 740.0, vDist);
    float nearFade = smoothstep(14.0, 38.0, vDist);
    float clearAlphaGate = mix(0.62, 1.0, smoothstep(0.32, 0.78, uCloudCover));
    float weatherAlphaBoost = 1.0 + smoothstep(0.45, 0.96, uCloudCover) * 0.30 + max(uRainMix, uSnowMix) * 0.22;
    float nightWispy = 1.0 - nightW * (1.0 - smoothstep(0.42, 0.85, uCloudCover)) * 0.26;
    float alpha = coverage * horizonFade * nearFade * (0.50 + uLayerDensity * 0.32) * clearAlphaGate * weatherAlphaBoost * nightWispy;

    gl_FragColor = vec4(cloudCol, clamp(alpha, 0.0, 0.94));
  }
`;

// Isolated memoized blind overlay using ref-driven DOM updates (zero React parent re-renders)
const AircraftWindowBlind = memo(function AircraftWindowBlind({
  skyTheme,
  ariaLabel,
}: AircraftWindowBlindProps) {
  const blindRef = useRef<HTMLDivElement | null>(null);
  const blindPercentRef = useRef<number>(0);
  const blindDragRef = useRef<{
    pointerId: number;
    startY: number;
    startPct: number;
    moved: number;
  } | null>(null);

  const applyBlindPercent = (rawPct: number) => {
    const pct = Math.max(0, Math.min(100, rawPct));
    blindPercentRef.current = pct;
    const el = blindRef.current;
    if (!el) return;
    el.style.setProperty('--blind-ratio', (pct / 100).toFixed(4));
    el.setAttribute('aria-valuenow', String(Math.round(pct)));
    el.classList.toggle('is-lowered', pct > 4);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    const el = blindRef.current;
    if (!el) return;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
    el.classList.add('is-dragging');
    blindDragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startPct: blindPercentRef.current,
      moved: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = blindDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dy = e.clientY - drag.startY;
    drag.moved = Math.max(drag.moved, Math.abs(dy));
    const apertureH = blindRef.current?.parentElement?.clientHeight || 340;
    const travelRange = Math.max(80, apertureH - 24);
    applyBlindPercent(drag.startPct + (dy / travelRange) * 100);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = blindDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const el = blindRef.current;
    if (el) {
      el.classList.remove('is-dragging');
      try {
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
    blindDragRef.current = null;

    if (drag.moved < 6) {
      applyBlindPercent(blindPercentRef.current < 50 ? 100 : 0);
    } else {
      applyBlindPercent(Math.round(blindPercentRef.current));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      applyBlindPercent(Math.round(blindPercentRef.current + 15));
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      applyBlindPercent(Math.round(blindPercentRef.current - 15));
    } else if (e.key === 'Home') {
      e.preventDefault();
      applyBlindPercent(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      applyBlindPercent(100);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      applyBlindPercent(blindPercentRef.current < 50 ? 100 : 0);
    }
  };

  return (
    <div
      ref={blindRef}
      role="slider"
      tabIndex={0}
      data-testid="aircraft-window-blind"
      data-sky-theme={skyTheme}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
      className="vroute-window-blind"
    >
      <div className="vroute-window-blind-backlight" aria-hidden="true" />
      <div className="vroute-window-blind-handle" aria-hidden="true" />
    </div>
  );
});

export function AircraftWindow({
  arrivalSeq,
  paused = false,
  frameRef,
  skyTheme = 'day',
  weatherKind = 'clear',
  ariaLabel = '항공기 객실 창문',
  blindAriaLabel = '항공기 창문 블라인드',
}: AircraftWindowProps) {
  const windowRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const outerGlassRef = useRef<HTMLDivElement | null>(null);
  const innerGlassRef = useRef<HTMLDivElement | null>(null);
  const dipRef = useRef<HTMLDivElement | null>(null);

  const latestPropsRef = useRef({
    frameRef,
    paused,
  });
  latestPropsRef.current.frameRef = frameRef;
  latestPropsRef.current.paused = paused;

  const flightTimeRef = useRef(0);
  const pointerTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (arrivalSeq <= 0) return;
    const dip = dipRef.current;
    if (!dip) return;
    dip.classList.remove('go');
    void dip.offsetWidth;
    dip.classList.add('go');
  }, [arrivalSeq]);

  useEffect(() => {
    const winEl = windowRef.current;
    if (!winEl) return;

    const onPointerMove = (e: PointerEvent) => {
      const rect = winEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    winEl.addEventListener('pointermove', onPointerMove, { passive: true });
    winEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      winEl.removeEventListener('pointermove', onPointerMove);
      winEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Single-mount Three.js WebGL 3D Flight Scenery Setup & Loop ([])
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.borderRadius = 'inherit';
    canvas.style.clipPath = 'inherit';
    (canvas.style as any).webkitClipPath = 'inherit';
    canvas.style.transform = 'translateZ(0)';
    canvas.className = 'block w-full h-full rounded-[inherit]';
    mount.appendChild(canvas);

    const scene = new THREE.Scene();

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.5, 2400);
    camera.position.set(0, 12.0, 0);
    camera.lookAt(0.4, 5.2, -120);
    renderer.setSize(width, height, false);

    const initFrame = latestPropsRef.current.frameRef.current;
    const initCloud = THREE.MathUtils.clamp(initFrame.cloudCover ?? 0.22, 0.05, 1.0);
    const initRain = initFrame.weatherKind === 'rain' ? 1 : 0;
    const initSnow = initFrame.weatherKind === 'snow' ? 1 : 0;

    // 1. Curved Horizon Atmospheric Scattering Sky Backdrop
    const skyGeo = new THREE.PlaneGeometry(2400, 1600, 1, 1);
    const skyUniforms = {
      uSolarAlt: { value: initFrame.solarAlt },
      uSolarHa: { value: initFrame.solarHa },
      uTime: { value: flightTimeRef.current },
      uCloudCover: { value: initCloud },
      uRainMix: { value: initRain },
      uSnowMix: { value: initSnow },
      uAuroraMix: { value: 0 },
      uMilkyWayMix: { value: 0 },
      uLightning: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.position.set(0, 8, -1350);
    skyMesh.renderOrder = 0;
    scene.add(skyMesh);

    // 2. Wide Ocean, Terrain & Pinprick City Lights Surface below clouds
    const earthSegs = isSoftwareGl ? 16 : 48;
    const earthGeo = new THREE.PlaneGeometry(1800, 1600, earthSegs, earthSegs);
    earthGeo.rotateX(-Math.PI / 2);
    const earthUniforms = {
      uFlightTime: { value: flightTimeRef.current },
      uSolarAlt: { value: initFrame.solarAlt },
      uSolarHa: { value: initFrame.solarHa },
      uCloudCover: { value: initCloud },
      uRainMix: { value: initRain },
      uSnowMix: { value: initSnow },
      uLightning: { value: 0 },
    };
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_TERRAIN_VERTEX_SHADER,
      fragmentShader: OCEAN_TERRAIN_FRAGMENT_SHADER,
      uniforms: earthUniforms,
      depthWrite: true,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.position.set(0, -34, -560);
    earthMesh.renderOrder = 1;
    scene.add(earthMesh);

    // 3. Multi-Layer FBM 3D Volumetric Cloud Sea
    const cloudConfigs = isSoftwareGl
      ? [{ y: -12.8, speed: 0.85, density: 0.92, seed: 1.7, idx: 0.25, order: 2 }]
      : [
          { y: -14.2, speed: 0.7, density: 0.95, seed: 1.7, idx: 0.0, order: 2 },
          { y: -11.4, speed: 1.0, density: 0.72, seed: 8.4, idx: 0.5, order: 3 },
          { y: -8.6, speed: 1.38, density: 0.42, seed: 19.2, idx: 1.0, order: 4 },
        ];

    const cloudMeshes: THREE.Mesh[] = [];
    const cloudMaterials: THREE.ShaderMaterial[] = [];
    const cloudSegs = isSoftwareGl ? 16 : 36;
    const cloudGeo = new THREE.PlaneGeometry(1800, 1600, cloudSegs, cloudSegs);
    cloudGeo.rotateX(-Math.PI / 2);

    for (const cfg of cloudConfigs) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CLOUD_VERTEX_SHADER,
        fragmentShader: CLOUD_FRAGMENT_SHADER,
        uniforms: {
          uFlightTime: { value: flightTimeRef.current },
          uSolarAlt: { value: initFrame.solarAlt },
          uSolarHa: { value: initFrame.solarHa },
          uLayerSpeed: { value: cfg.speed },
          uLayerDensity: { value: cfg.density },
          uLayerSeed: { value: cfg.seed },
          uLayerIdx: { value: cfg.idx },
          uOctaves: { value: isSoftwareGl ? 2.0 : 4.0 },
          uCloudCover: { value: initCloud },
          uRainMix: { value: initRain },
          uSnowMix: { value: initSnow },
          uLightning: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(cloudGeo, mat);
      mesh.position.set(0, cfg.y, -560);
      mesh.renderOrder = cfg.order;
      scene.add(mesh);
      cloudMeshes.push(mesh);
      cloudMaterials.push(mat);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    fallbackRef.current?.classList.add('is-hidden');

    const handleResize = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (resizeObs) resizeObs.observe(mount);

    const _bgColor = new THREE.Color(0x091326);
    scene.background = _bgColor;

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let smoothPx = 0;
    let smoothPy = 0;

    let smoothSolarAlt = initFrame.solarAlt;
    let smoothSolarHa = initFrame.solarHa;
    let smoothCloudCover = initCloud;
    let smoothRainMix = initRain;
    let smoothThunderMix = initFrame.weatherKind === 'rain' && initFrame.isThunderstorm ? 1 : 0;
    let smoothSnowMix = initSnow;
    let smoothAuroraMix = 0;
    let smoothMilkyWayMix = 0;
    let lightningFlash = 0;
    let nextLightningIn = 2.6;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const renderSceneFrame = (safeDelta: number) => {
      if (!prefersReducedMotion) {
        flightTimeRef.current += safeDelta;
      }
      const flightTime = flightTimeRef.current;

      const frame = latestPropsRef.current.frameRef.current;
      const targetAlt = frame.solarAlt;
      const targetHa = frame.solarHa;

      const haDelta = Math.atan2(Math.sin(targetHa - smoothSolarHa), Math.cos(targetHa - smoothSolarHa));
      smoothSolarHa += haDelta * (1 - Math.exp(-16 * safeDelta));
      smoothSolarAlt = THREE.MathUtils.damp(smoothSolarAlt, targetAlt, 16, safeDelta);

      const alt = smoothSolarAlt;
      const ha = smoothSolarHa;
      const wKind = frame.weatherKind ?? 'clear';
      const targetCloud = THREE.MathUtils.clamp(frame.cloudCover ?? 0.22, 0.05, 1.0);
      const targetRain = wKind === 'rain' ? 1 : 0;
      const targetThunder = wKind === 'rain' && frame.isThunderstorm ? 1 : 0;
      const targetSnow = wKind === 'snow' ? 1 : 0;

      const dayW = THREE.MathUtils.smoothstep(alt, -2, 12);
      const duskW =
        THREE.MathUtils.smoothstep(alt, -10.5, -0.5) *
        (1 - THREE.MathUtils.smoothstep(alt, 4, 15));
      const nightW = 1 - THREE.MathUtils.smoothstep(alt, -13, -3.5);

      const clearSkyTarget =
        (1 - THREE.MathUtils.smoothstep(targetCloud, 0.48, 0.84)) *
        (wKind === 'rain' || wKind === 'snow' ? 0 : 1);
      const latEligible = THREE.MathUtils.smoothstep(Math.abs(frame.cityLat ?? 37.5), 48, 54);
      const targetAurora = nightW * clearSkyTarget * latEligible;
      const targetMilkyWay = nightW * clearSkyTarget * (1 - latEligible * 0.65);

      smoothCloudCover = THREE.MathUtils.damp(smoothCloudCover, targetCloud, 2.6, safeDelta);
      smoothRainMix = THREE.MathUtils.damp(smoothRainMix, targetRain, 2.6, safeDelta);
      smoothThunderMix = THREE.MathUtils.damp(smoothThunderMix, targetThunder, 2.6, safeDelta);
      smoothSnowMix = THREE.MathUtils.damp(smoothSnowMix, targetSnow, 2.6, safeDelta);
      smoothMilkyWayMix = THREE.MathUtils.damp(smoothMilkyWayMix, targetMilkyWay, 2.4, safeDelta);
      smoothAuroraMix = THREE.MathUtils.damp(smoothAuroraMix, targetAurora, 2.2, safeDelta);

      if (!prefersReducedMotion && smoothThunderMix > 0.12) {
        nextLightningIn -= safeDelta;
        if (nextLightningIn <= 0) {
          lightningFlash = 1.0;
          nextLightningIn = 3.2 + Math.random() * 4.5;
        }
      }
      lightningFlash = Math.max(0, lightningFlash - safeDelta * 3.8);
      const lightningVal = lightningFlash * smoothThunderMix;

      skyUniforms.uSolarAlt.value = alt;
      skyUniforms.uSolarHa.value = ha;
      skyUniforms.uTime.value = flightTime;
      skyUniforms.uCloudCover.value = smoothCloudCover;
      skyUniforms.uRainMix.value = smoothRainMix;
      skyUniforms.uSnowMix.value = smoothSnowMix;
      skyUniforms.uAuroraMix.value = smoothAuroraMix;
      skyUniforms.uMilkyWayMix.value = smoothMilkyWayMix;
      skyUniforms.uLightning.value = lightningVal;

      earthUniforms.uFlightTime.value = flightTime;
      earthUniforms.uSolarAlt.value = alt;
      earthUniforms.uSolarHa.value = ha;
      earthUniforms.uCloudCover.value = smoothCloudCover;
      earthUniforms.uRainMix.value = smoothRainMix;
      earthUniforms.uSnowMix.value = smoothSnowMix;
      earthUniforms.uLightning.value = lightningVal;

      for (const mat of cloudMaterials) {
        mat.uniforms.uFlightTime.value = flightTime;
        mat.uniforms.uSolarAlt.value = alt;
        mat.uniforms.uSolarHa.value = ha;
        mat.uniforms.uCloudCover.value = smoothCloudCover;
        mat.uniforms.uRainMix.value = smoothRainMix;
        mat.uniforms.uSnowMix.value = smoothSnowMix;
        mat.uniforms.uLightning.value = lightningVal;
      }

      const duskScale = duskW * 0.75 * (1 - 0.65 * smoothRainMix);
      const overcastBlend = THREE.MathUtils.smoothstep(smoothCloudCover, 0.40, 0.96) * 0.45;
      let fogR = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.020, 0.58, dayW), 0.76, duskScale);
      let fogG = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.042, 0.76, dayW), 0.48, duskScale);
      let fogB = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.098, 0.92, dayW), 0.38, duskScale);

      fogR = THREE.MathUtils.lerp(fogR, THREE.MathUtils.lerp(0.025, 0.45, dayW), overcastBlend);
      fogG = THREE.MathUtils.lerp(fogG, THREE.MathUtils.lerp(0.045, 0.53, dayW), overcastBlend);
      fogB = THREE.MathUtils.lerp(fogB, THREE.MathUtils.lerp(0.095, 0.64, dayW), overcastBlend);

      fogR = THREE.MathUtils.lerp(fogR, THREE.MathUtils.lerp(0.018, 0.24, dayW), smoothRainMix * 0.78);
      fogG = THREE.MathUtils.lerp(fogG, THREE.MathUtils.lerp(0.032, 0.31, dayW), smoothRainMix * 0.78);
      fogB = THREE.MathUtils.lerp(fogB, THREE.MathUtils.lerp(0.078, 0.40, dayW), smoothRainMix * 0.78);

      fogR = THREE.MathUtils.lerp(fogR, THREE.MathUtils.lerp(0.042, 0.68, dayW), smoothSnowMix * 0.72);
      fogG = THREE.MathUtils.lerp(fogG, THREE.MathUtils.lerp(0.068, 0.75, dayW), smoothSnowMix * 0.72);
      fogB = THREE.MathUtils.lerp(fogB, THREE.MathUtils.lerp(0.135, 0.84, dayW), smoothSnowMix * 0.72);

      _bgColor.setRGB(
        Math.min(1, fogR + lightningVal * 0.28),
        Math.min(1, fogG + lightningVal * 0.34),
        Math.min(1, fogB + lightningVal * 0.48)
      );

      const tx = prefersReducedMotion ? 0 : pointerTargetRef.current.x;
      const ty = prefersReducedMotion ? 0 : pointerTargetRef.current.y;
      smoothPx = THREE.MathUtils.damp(smoothPx, tx, 6, safeDelta);
      smoothPy = THREE.MathUtils.damp(smoothPy, ty, 6, safeDelta);

      camera.position.x = smoothPx * 0.65;
      camera.position.y = 12.0 - smoothPy * 0.35;
      camera.lookAt(0.4 - smoothPx * 0.9, 5.2 + smoothPy * 0.45, -120);

      if (outerGlassRef.current) {
        outerGlassRef.current.style.transform = `translate3d(${(smoothPx * 15).toFixed(2)}px, ${(smoothPy * 9).toFixed(2)}px, 0)`;
      }
      if (innerGlassRef.current) {
        innerGlassRef.current.style.transform = `translate3d(${(-smoothPx * 7).toFixed(2)}px, ${(-smoothPy * 4).toFixed(2)}px, 0)`;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDelta = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;
      const safeDelta = Math.min(rawDelta, 0.05);

      if (!latestPropsRef.current.paused && !document.hidden && !contextLost) {
        renderSceneFrame(safeDelta);
      }

      scheduleNext();
    };

    renderSceneFrame(0.016);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      skyGeo.dispose();
      skyMat.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      for (const m of cloudMaterials) m.dispose();
      renderer.dispose();

      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={windowRef}
      className="vroute-aircraft-window"
      data-testid="aircraft-window"
      data-sky-theme={skyTheme}
      role="img"
      aria-label={ariaLabel}
    >
      {/* Clipped 3D Exterior Viewport */}
      <div
        className="vroute-window-aperture overflow-hidden isolation-isolate [transform:translateZ(0)] rounded-[inherit]"
        style={{
          clipPath: 'inset(0 round inherit)',
          WebkitClipPath: 'inset(0 round inherit)',
          WebkitMaskImage: '-webkit-radial-gradient(white, black)',
          maskImage: 'radial-gradient(white, black)',
        }}
      >
        <div ref={fallbackRef} className="vroute-webgl-fallback rounded-[inherit]" aria-hidden="true" />
        <div
          ref={mountRef}
          className="vroute-webgl-mount overflow-hidden isolation-isolate rounded-[inherit] [transform:translateZ(0)]"
          style={{
            clipPath: 'inset(0 round inherit)',
            WebkitClipPath: 'inset(0 round inherit)',
            WebkitMaskImage: '-webkit-radial-gradient(white, black)',
            maskImage: 'radial-gradient(white, black)',
          }}
          aria-hidden="true"
        />
        {/* Dual-pane mouse-reactive cabin glass reflections */}
        <div ref={innerGlassRef} className="vroute-glass-inner" aria-hidden="true" />
        <div ref={outerGlassRef} className="vroute-glass-reflection" aria-hidden="true" />
        {/* Inner rubber gasket vignette shadow for deep triple-pane optical depth */}
        <div className="vroute-window-inner-vignette" aria-hidden="true" />
        {/* Subtle outer-pane rain droplets around window perimeter during rainy weather */}
        <div
          className={`vroute-window-raindrop-glass ${weatherKind === 'rain' ? 'is-active' : ''}`}
          aria-hidden="true"
        />
        {/* Isolated 60fps ref-driven interactive pleated cabin shade */}
        <AircraftWindowBlind skyTheme={skyTheme} ariaLabel={blindAriaLabel} />
      </div>

      {/* Fixed Multi-Layer White Aircraft Cabin Window Frame with Ambient Rim Light */}
      <div className="vroute-rim vroute-rim-outer" aria-hidden="true" />
      <div className="vroute-rim vroute-rim-mid" aria-hidden="true" />
      <div className="vroute-rim vroute-rim-gasket" aria-hidden="true" />
      <div className="vroute-rim vroute-rim-inner" aria-hidden="true" />
      <div className="vroute-window-glint" aria-hidden="true" />
      <div className="vroute-window-shade" aria-hidden="true" />
      <div ref={dipRef} className="vroute-window-dip" aria-hidden="true" />
    </div>
  );
}
