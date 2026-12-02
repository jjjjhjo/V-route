import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSquircleRimDisplacement } from './liquidGlass.ts';
import {
  computeBreathingRimAngle,
  computeGlassPointerMetrics,
  computeSpecularAngleFromPointer,
  computeSpecularAngleFromTilt,
  initGlassPointerPhysics,
} from './glassPhysics.ts';
import { IOS_SPRING, IOS_TAP_SCALE } from './motionConfig.ts';

test('computeSquircleRimDisplacement keeps interior neutral and bends outer bezel symmetrically', () => {
  const center = computeSquircleRimDisplacement(0.5, 0.5);
  assert.deepEqual(center, { r: 128, g: 128, b: 128, a: 255 });

  const innerNearCenter = computeSquircleRimDisplacement(0.3, 0.7);
  assert.deepEqual(innerNearCenter, { r: 128, g: 128, b: 128, a: 255 });

  const topEdge = computeSquircleRimDisplacement(0.5, 0.05);
  const bottomEdge = computeSquircleRimDisplacement(0.5, 0.95);
  assert.equal(topEdge.r, 128);
  assert.ok(topEdge.g < 128);
  assert.ok(bottomEdge.g > 128);
  assert.equal(topEdge.g + bottomEdge.g, 256);

  const leftEdge = computeSquircleRimDisplacement(0.05, 0.5);
  const rightEdge = computeSquircleRimDisplacement(0.95, 0.5);
  assert.ok(leftEdge.r < 128);
  assert.ok(rightEdge.r > 128);
  assert.equal(leftEdge.r + rightEdge.r, 256);
});

test('IOS_SPRING and IOS_TAP_SCALE match iOS 26 tactile physics specification', () => {
  assert.deepEqual(IOS_SPRING, {
    type: 'spring',
    stiffness: 320,
    damping: 28,
    mass: 0.9,
  });
  assert.equal(IOS_TAP_SCALE, 0.965);
});

test('specular rim angle calculators stay within 0..360 and respond to pointer, tilt, and ambient breathing', () => {
  const topPointer = computeSpecularAngleFromPointer(500, 100, 1000, 800);
  const rightPointer = computeSpecularAngleFromPointer(900, 400, 1000, 800);
  assert.ok(topPointer >= 0 && topPointer < 360);
  assert.ok(rightPointer >= 0 && rightPointer < 360);
  assert.notEqual(topPointer, rightPointer);

  const tilted = computeSpecularAngleFromTilt(15, 25);
  assert.ok(tilted >= 0 && tilted < 360);

  const breath0 = computeBreathingRimAngle(0);
  const breathLater = computeBreathingRimAngle(2400);
  assert.equal(breath0, 135);
  assert.ok(breathLater >= 109 && breathLater <= 161);
  assert.notEqual(breath0, breathLater);
});

test('computeGlassPointerMetrics tracks local pointer position and bounds optical shifts', () => {
  const topLeft = computeGlassPointerMetrics(100, 200, 100, 200, 200, 100);
  assert.equal(topLeft.xPercent, 0);
  assert.equal(topLeft.yPercent, 0);
  assert.equal(topLeft.angle, 315);
  assert.equal(topLeft.shiftX, -3.2);
  assert.equal(topLeft.shiftY, -3.2);

  const center = computeGlassPointerMetrics(200, 250, 100, 200, 200, 100);
  assert.equal(center.xPercent, 50);
  assert.equal(center.yPercent, 50);
  assert.equal(center.angle, 135);
  assert.equal(center.shiftX, 0);
  assert.equal(center.shiftY, 0);

  const outside = computeGlassPointerMetrics(900, -100, 100, 200, 200, 100);
  assert.equal(outside.xPercent, 100);
  assert.equal(outside.yPercent, 0);
  assert.ok(outside.angle >= 0 && outside.angle < 360);
});

test('initGlassPointerPhysics installs delegated pointer tracking and cleanup removes listeners', () => {
  const registeredEvents: string[] = [];
  const removedEvents: string[] = [];
  const props: Record<string, string> = {};
  const rootClasses = new Set<string>();
  const prevDoc = (globalThis as Record<string, unknown>).document;
  const prevWin = (globalThis as Record<string, unknown>).window;

  (globalThis as Record<string, unknown>).document = {
    documentElement: {
      style: {
        setProperty: (k: string, v: string) => { props[k] = v; },
      },
      classList: {
        add: (name: string) => rootClasses.add(name),
        remove: (name: string) => rootClasses.delete(name),
      },
    },
    addEventListener: (name: string) => registeredEvents.push(name),
    removeEventListener: (name: string) => removedEvents.push(name),
  };
  (globalThis as Record<string, unknown>).window = {
    matchMedia: () => ({ matches: false }),
    addEventListener: (name: string) => registeredEvents.push(`window:${name}`),
    removeEventListener: (name: string) => removedEvents.push(`window:${name}`),
  };

  try {
    const cleanup = initGlassPointerPhysics();
    assert.equal(props['--rim-angle'], '135deg');
    assert.equal(props['--glass-x'], undefined);
    assert.equal(props['--glass-y'], undefined);
    assert.equal(props['--mouse-x'], undefined);
    assert.equal(props['--mouse-y'], undefined);
    assert.deepEqual(registeredEvents, [
      'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'window:blur',
    ]);
    assert.ok(rootClasses.has('has-interactive-glass'));
    cleanup();
    assert.deepEqual(removedEvents, [
      'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'window:blur',
    ]);
    assert.equal(rootClasses.has('has-interactive-glass'), false);
  } finally {
    (globalThis as Record<string, unknown>).document = prevDoc;
    (globalThis as Record<string, unknown>).window = prevWin;
  }
});

