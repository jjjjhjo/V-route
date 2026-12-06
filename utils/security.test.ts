import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeUserTextInput,
  toHttpsUrl,
  sanitizeExternalUrl,
  sanitizeMediaUrl,
  sanitizeDokdoNaming,
  DOKDO_STANDARD_NAMES,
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
  assert.equal(sanitizeMediaUrl('//evil.example/image.png'), '');
  assert.equal(sanitizeMediaUrl('/\\evil.example/image.png'), '');
  assert.equal(sanitizeMediaUrl('/\\\\evil.example/image.png'), '');
});

test('sanitizeDokdoNaming replaces international misnomers with standard name per language', () => {
  assert.equal(sanitizeDokdoNaming('Visiting Liancourt Rocks today', 'en'), 'Visiting Dokdo today');
  assert.equal(sanitizeDokdoNaming('Trip to Takeshima and Ulleungdo', 'ko'), 'Trip to 독도 and Ulleungdo');
  assert.equal(sanitizeDokdoNaming('竹島への旅', 'ja'), '独島（トクト）への旅');
  assert.equal(sanitizeDokdoNaming('Путешествие на Лианкур и Уллындо', 'ru'), 'Путешествие на Токто и Уллындо');
  assert.equal(sanitizeDokdoNaming('Excursión a Rocas de Liancourt', 'es'), 'Excursión a Dokdo');
  assert.equal(sanitizeDokdoNaming('竹岛之旅', 'zh'), '独岛之旅');
  assert.equal(DOKDO_STANDARD_NAMES.ja, '独島（トクト）');
  assert.equal(DOKDO_STANDARD_NAMES.ru, 'Токто');
});

