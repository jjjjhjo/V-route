import type { TabName } from '../types/kroute';

export const TAB_ORDER: readonly TabName[] = ['explore', 'route', 'share'];

export function getTabIndex(tab: TabName): number {
  const idx = TAB_ORDER.indexOf(tab);
  return idx >= 0 ? idx : 0;
}

export function getSlideTrackTransform(tab: TabName, dragOffsetPx = 0): string {
  const idx = getTabIndex(tab);
  const basePercent = -(idx * (100 / TAB_ORDER.length));
  if (Math.abs(dragOffsetPx) < 0.5) {
    return `translate3d(${basePercent}%, 0, 0)`;
  }
  return `translate3d(calc(${basePercent}% + ${dragOffsetPx.toFixed(1)}px), 0, 0)`;
}

export function resolveSwipeTargetTab(
  currentTab: TabName,
  dx: number,
  dy: number,
  thresholdPx = 56
): TabName | null {
  if (Math.abs(dx) < thresholdPx) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.25) return null;

  const idx = getTabIndex(currentTab);
  if (dx < 0 && idx < TAB_ORDER.length - 1) {
    return TAB_ORDER[idx + 1];
  }
  if (dx > 0 && idx > 0) {
    return TAB_ORDER[idx - 1];
  }
  return null;
}
