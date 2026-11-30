import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSquircleRimDisplacement } from './liquidGlass.ts';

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
