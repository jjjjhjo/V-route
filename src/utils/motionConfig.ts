export const IOS_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SEGMENTED_DRAG_THRESHOLD_PX = 6;

export function isSegmentedDragGesture(deltaX: number, thresholdPx = SEGMENTED_DRAG_THRESHOLD_PX): boolean {
  return Math.abs(deltaX) >= thresholdPx;
}

export function resolveSegmentedSnapIndex(
  currentX: number,
  slotWidth: number,
  itemCount: number,
  fallbackIndex = 0
): number {
  if (itemCount <= 1 || slotWidth <= 0) {
    return Math.max(0, Math.min(Math.max(0, itemCount - 1), fallbackIndex));
  }
  return Math.max(0, Math.min(itemCount - 1, Math.round(currentX / slotWidth)));
}
