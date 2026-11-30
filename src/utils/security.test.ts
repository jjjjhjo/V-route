import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeUserTextInput,
  toHttpsUrl,
  sanitizeExternalUrl,
  sanitizeMediaUrl,
} from './security.ts';

test('sanitizeUserTextInput strips control characters and angle brackets', () => {
  assert.equal(sanitizeUserTextInput('Hello <script>alert(1)</script>\u0000world'), 'Hello scriptalert(1)/scriptworld');
  assert.equal(sanitizeUserTextInput('서울 성수 카페 2박3일', 20), '서울 성수 카페 2박3일');
});

test('toHttpsUrl upgrades http to https', () => {
  assert.equal(toHttpsUrl('http://example.com/img.jpg'), 'https://example.com/img.jpg');
  assert.equal(toHttpsUrl('https://example.com/img.jpg'), 'https://example.com/img.jpg');
  assert.equal(toHttpsUrl('  '), '');
});

test('sanitizeExternalUrl allows only safe https urls without credentials', () => {
  assert.equal(sanitizeExternalUrl('https://naver.com'), 'https://naver.com/');
  assert.equal(sanitizeExternalUrl('http://naver.com'), '');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('https://user:pass@evil.com'), '');
});

test('sanitizeMediaUrl upgrades http image urls and permits relative asset paths', () => {
  assert.equal(sanitizeMediaUrl('/images/places/sl-001.webp'), '/images/places/sl-001.webp');
  assert.equal(sanitizeMediaUrl('http://tong.visitkorea.or.kr/test.jpg'), 'https://tong.visitkorea.or.kr/test.jpg');
  assert.equal(sanitizeMediaUrl('javascript:void(0)'), '');
});
