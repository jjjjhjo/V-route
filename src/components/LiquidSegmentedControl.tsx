import {
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type MouseEvent,
  type MutableRefObject,
  type PointerEvent,
} from 'react';
import { animate, motion, useMotionValue, type MotionValue } from 'motion/react';
import {
  IOS_SPRING,
  isSegmentedDragGesture,
  resolveSegmentedSnapIndex,
} from '../utils/motionConfig';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
  dataAttributes?: Record<string, string>;
}

interface LiquidSegmentedControlProps<T extends string> {
  items: SegmentedTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  layoutId?: string;
  className?: string;
  buttonClassName?: string;
  activeButtonClassName?: string;
  inactiveButtonClassName?: string;
  iconClassName?: string;
  activeIconClassName?: string;
  ariaLabel?: string;
  ariaCurrentPage?: boolean;
}

interface ActiveDropletHandle {
  el: HTMLDivElement | null;
  x: MotionValue<number>;
  scaleX: MotionValue<number>;
  scaleY: MotionValue<number>;
}

function ActiveDropletPill({
  layoutId,
  handleRef,
}: {
  layoutId: string;
  handleRef: MutableRefObject<ActiveDropletHandle | null>;
}) {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);

  useEffect(() => {
    handleRef.current = { el: pillRef.current, x, scaleX, scaleY };
    return () => {
      if (handleRef.current?.el === pillRef.current) {
        handleRef.current = null;
      }
    };
  }, [handleRef, scaleX, scaleY, x]);

  return (
    <motion.div
      ref={pillRef}
      layoutId={layoutId}
      aria-hidden="true"
      transition={IOS_SPRING}
      style={{ x, scaleX, scaleY }}
      className="nav-glass-indicator pointer-events-none absolute inset-0 z-0 rounded-full"
    />
  );
}

const TRACK_PADDING_PX = 6;

export function LiquidSegmentedControl<T extends string>({
  items,
  activeId,
  onSelect,
  layoutId,
  className = '',
  buttonClassName = '',
  activeButtonClassName = 'text-sky-900',
  inactiveButtonClassName = 'text-slate-700 hover:text-slate-950',
  iconClassName = 'h-4 w-4 shrink-0',
  activeIconClassName = '',
  ariaLabel,
  ariaCurrentPage = false,
}: LiquidSegmentedControlProps<T>) {
  const autoId = useId();
  const resolvedLayoutId = layoutId || `liquid-droplet-${autoId}`;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const activeDropletRef = useRef<ActiveDropletHandle | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number | null;
    startX: number;
    lastClientX: number;
    lastClientY: number;
    moved: boolean;
    trackLeft: number;
    trackTop: number;
    trackHeight: number;
    slotWidth: number;
    maxX: number;
    activeIdxAtStart: number;
    startOffsetInPill: number;
    currentX: number;
    prevX: number;
    prevTime: number;
    rafId: number;
    suppressClick: boolean;
    suppressTimer: number | null;
  }>({
    active: false,
    captured: false,
    pointerId: null,
    startX: 0,
    lastClientX: 0,
    lastClientY: 0,
    moved: false,
    trackLeft: 0,
    trackTop: 0,
    trackHeight: 44,
    slotWidth: 100,
    maxX: 100,
    activeIdxAtStart: 0,
    startOffsetInPill: 50,
    currentX: 0,
    prevX: 0,
    prevTime: 0,
    rafId: 0,
    suppressClick: false,
    suppressTimer: null,
  });

  const activeIdx = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );

  useEffect(() => {
    const state = dragStateRef.current;
    return () => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
      if (state.suppressTimer !== null) window.clearTimeout(state.suppressTimer);
    };
  }, []);

  const flushDragFrame = () => {
    const state = dragStateRef.current;
    state.rafId = 0;
    const handle = activeDropletRef.current;
    if (!state.active || !handle) return;

    const now = performance.now();
    const dt = Math.max(1, now - state.prevTime);
    const localX = state.lastClientX - state.trackLeft - TRACK_PADDING_PX;
    const rawTarget = localX - state.startOffsetInPill;
    const clampedX = Math.max(0, Math.min(state.maxX, rawTarget));
    const deltaFromActiveSlot = clampedX - state.activeIdxAtStart * state.slotWidth;

    const vx = (clampedX - state.prevX) / dt;
    const speedRatio = Math.min(1, Math.abs(vx) * 0.55);
    const stretch = 1 + speedRatio * 0.14;
    const squash = 1 - speedRatio * 0.08;

    state.prevX = clampedX;
    state.prevTime = now;
    state.currentX = clampedX;

    handle.x.set(deltaFromActiveSlot);
    handle.scaleX.set(stretch);
    handle.scaleY.set(squash);

    if (handle.el) {
      const pillPctX =
        state.slotWidth > 0
          ? Math.max(8, Math.min(92, ((localX - clampedX) / state.slotWidth) * 100))
          : 50;
      const pillPctY =
        state.trackHeight > 0
          ? Math.max(10, Math.min(90, (state.lastClientY / state.trackHeight) * 100))
          : 35;
      handle.el.style.setProperty('--gx', `${pillPctX.toFixed(1)}%`);
      handle.el.style.setProperty('--gy', `${pillPctY.toFixed(1)}%`);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track || items.length < 2) return;

    const rect = track.getBoundingClientRect();
    const innerWidth = Math.max(1, rect.width - TRACK_PADDING_PX * 2);
    const slotWidth = innerWidth / items.length;
    const maxX = Math.max(0, innerWidth - slotWidth);
    const currentPillX = activeIdx * slotWidth;
    const localX = event.clientX - rect.left - TRACK_PADDING_PX;
    const insideCurrentPill =
      localX >= currentPillX && localX <= currentPillX + slotWidth;

    const state = dragStateRef.current;
    state.active = true;
    state.captured = false;
    state.pointerId = event.pointerId;
    state.startX = event.clientX;
    state.lastClientX = event.clientX;
    state.lastClientY = event.clientY - rect.top;
    state.moved = false;
    state.trackLeft = rect.left;
    state.trackTop = rect.top;
    state.trackHeight = rect.height;
    state.slotWidth = slotWidth;
    state.maxX = maxX;
    state.activeIdxAtStart = activeIdx;
    state.startOffsetInPill = insideCurrentPill ? localX - currentPillX : slotWidth / 2;
    state.currentX = currentPillX;
    state.prevX = currentPillX;
    state.prevTime = performance.now();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    state.lastClientX = event.clientX;
    state.lastClientY = event.clientY - state.trackTop;

    if (!state.moved) {
      if (!isSegmentedDragGesture(event.clientX - state.startX)) {
        return;
      }
      state.moved = true;
      if (!state.captured && trackRef.current) {
        state.captured = true;
        try {
          trackRef.current.setPointerCapture?.(event.pointerId);
        } catch {
          // Ignore synthetic pointer capture limitations
        }
      }
    }

    if (!state.rafId) {
      state.rafId = requestAnimationFrame(flushDragFrame);
    }
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }

    const wasMoved = state.moved;
    const wasCaptured = state.captured;
    const targetIdx = resolveSegmentedSnapIndex(
      state.currentX,
      state.slotWidth,
      items.length,
      activeIdx
    );

    state.active = false;
    state.captured = false;
    state.pointerId = null;
    state.moved = false;

    if (wasCaptured) {
      try {
        if (trackRef.current?.hasPointerCapture?.(event.pointerId)) {
          trackRef.current.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore synthetic capture cleanup
      }
    }

    if (!wasMoved) {
      return;
    }

    state.suppressClick = true;
    if (state.suppressTimer !== null) {
      window.clearTimeout(state.suppressTimer);
    }
    state.suppressTimer = window.setTimeout(() => {
      state.suppressClick = false;
      state.suppressTimer = null;
    }, 140);

    const nextItem = items[targetIdx];
    if (nextItem && nextItem.id !== activeId) {
      onSelect(nextItem.id);
      return;
    }

    const handle = activeDropletRef.current;
    if (handle) {
      animate(handle.x, 0, IOS_SPRING);
      animate(handle.scaleX, 1, IOS_SPRING);
      animate(handle.scaleY, 1, IOS_SPRING);
    }
  };

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    state.suppressClick = false;
  };

  const gridColsClass =
    items.length === 2
      ? 'grid-cols-2'
      : items.length === 3
      ? 'grid-cols-3'
      : 'grid-cols-4';

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClickCapture={handleClickCapture}
      className={`ios-glass-dock relative grid ${gridColsClass} touch-pan-y select-none rounded-full p-1.5 ${className}`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-current={ariaCurrentPage && isActive ? 'page' : undefined}
            onClick={() => onSelect(item.id)}
            {...(item.dataAttributes ?? {})}
            className={`glass-interactive relative z-10 inline-flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${buttonClassName} ${
              isActive ? activeButtonClassName : inactiveButtonClassName
            }`}
          >
            {isActive && (
              <ActiveDropletPill
                layoutId={resolvedLayoutId}
                handleRef={activeDropletRef}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              {Icon && (
                <Icon
                  className={`${iconClassName} ${isActive ? activeIconClassName : ''}`}
                  strokeWidth={isActive ? 2.3 : 2}
                />
              )}
              <span className="whitespace-nowrap">{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                    isActive
                      ? 'bg-sky-600/14 text-sky-800'
                      : 'bg-slate-900/8 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
