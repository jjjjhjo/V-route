import { BookOpen, CalendarRange, Compass, Globe2, Route, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { COPY } from '../data/copy';
import type { LanguageCode } from '../types/kroute';
import { IOS_SPRING, IOS_TAP_SCALE } from '../utils/motionConfig';

export type DesktopInspectorMode = 'inspector' | 'route' | 'courses' | 'tips';

interface DesktopIconRailProps {
  lang: LanguageCode;
  activePanel: DesktopInspectorMode;
  totalStops: number;
  onSelectPanel: (panel: DesktopInspectorMode) => void;
  onOpenGlobe: () => void;
  onOpenSettings: () => void;
}

export function DesktopIconRail({
  lang,
  activePanel,
  totalStops,
  onSelectPanel,
  onOpenGlobe,
  onOpenSettings,
}: DesktopIconRailProps) {
  const copy = COPY[lang];

  const navItems: {
    id: DesktopInspectorMode;
    label: string;
    icon: typeof Compass;
    badge?: number;
    testId: string;
  }[] = [
    {
      id: 'route',
      label: copy.desktopNavRoute,
      icon: CalendarRange,
      badge: totalStops,
      testId: 'desktop-rail-route',
    },
    {
      id: 'courses',
      label: copy.desktopNavCourses,
      icon: Route,
      testId: 'desktop-rail-courses',
    },
    {
      id: 'tips',
      label: copy.desktopNavTips,
      icon: BookOpen,
      testId: 'desktop-rail-tips',
    },
  ];

  return (
    <aside
      aria-label={copy.mainNav}
      data-testid="desktop-icon-rail"
      className="glass-frosted-panel flex h-full w-full flex-col items-center justify-between rounded-[24px] px-1.5 py-3 select-none"
    >
      <div className="flex w-full flex-col items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              data-testid={item.testId}
              whileTap={{ scale: IOS_TAP_SCALE }}
              transition={IOS_SPRING}
              onClick={() => onSelectPanel(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-pressed={isActive}
              className={`relative flex w-full flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive ? 'text-blue-800' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="desktop-rail-lens"
                  transition={IOS_SPRING}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[16px] border border-white/95 bg-white/85 shadow-[0_6px_18px_rgba(37,99,235,0.16)]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.3 : 1.9} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 py-0.5 text-[9px] font-extrabold leading-none text-white shadow-sm tabular-nums">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="relative z-10 max-w-full truncate text-[9.5px] font-bold leading-none">
                {item.label}
              </span>
            </motion.button>
          );
        })}


      </div>

      <motion.button
        type="button"
        data-testid="desktop-rail-settings"
        whileTap={{ scale: IOS_TAP_SCALE }}
        transition={IOS_SPRING}
        onClick={onOpenSettings}
        title={copy.desktopNavSettings}
        aria-label={copy.desktopNavSettings}
        className="flex w-full flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2.5 text-center text-slate-600 transition-colors hover:bg-white/60 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <Settings className="h-[18px] w-[18px]" strokeWidth={1.9} />
        <span className="max-w-full truncate text-[9.5px] font-bold leading-none">
          {copy.desktopNavSettings}
        </span>
      </motion.button>
    </aside>
  );
}
