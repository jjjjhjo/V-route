import test from 'node:test';
import assert from 'node:assert/strict';
import { getSlideTrackTransform, getTabIndex, resolveSwipeTargetTab } from './navigation.ts';

test('getTabIndex and getSlideTrackTransform map tabs to 300% horizontal track offsets', () => {
  assert.equal(getTabIndex('explore'), 0);
  assert.equal(getTabIndex('route'), 1);
  assert.equal(getTabIndex('share'), 2);

  assert.equal(getSlideTrackTransform('explore'), 'translate3d(0%, 0, 0)');
  assert.equal(getSlideTrackTransform('route'), `translate3d(${-(100 / 3)}%, 0, 0)`);
  assert.equal(getSlideTrackTransform('share'), `translate3d(${-(200 / 3)}%, 0, 0)`);
});

test('resolveSwipeTargetTab transitions cleanly on horizontal swipes and ignores vertical/short drags', () => {
  assert.equal(resolveSwipeTargetTab('explore', -80, 10), 'route');
  assert.equal(resolveSwipeTargetTab('route', -80, 15), 'share');
  assert.equal(resolveSwipeTargetTab('share', -80, 5), null);
  assert.equal(resolveSwipeTargetTab('share', 80, 10), 'route');
  assert.equal(resolveSwipeTargetTab('explore', 80, 10), null);

  // Too short or vertical
  assert.equal(resolveSwipeTargetTab('explore', -30, 5), null);
  assert.equal(resolveSwipeTargetTab('explore', -70, 90), null);
});
