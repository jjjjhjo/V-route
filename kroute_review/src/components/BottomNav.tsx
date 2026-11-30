import { CalendarRange, MapPinned, Share2 } from 'lucide-react';
import { COPY } from '../data/copy';
import type { LanguageCode, TabName } from '../types/kroute';

interface BottomNavProps {
  lang: LanguageCode;
  activeTab: TabName;
  totalStops: number;
  onSelectTab: (tab: TabName) => void;
}

export function BottomNav({
  lang,
  activeTab,
  totalStops,
  onSelectTab,
}: BottomNavProps) {
  const copy = COPY[lang];
  const tabs: { id: TabName; label: string; badge?: number; icon: typeof MapPinned }[] = [
    { id: 'explore', label: copy.explore, icon: MapPinned },
    { id: 'route', label: copy.route, badge: totalStops, icon: CalendarRange },
    { id: 'share', label: copy.share, icon: Share2 },
  ];

  const activeIdx = Math.max(
    0,
    tabs.findIndex((item) => item.id === activeTab)
  );

  return (
    <nav
      aria-label={copy.mainNav}
      className="lg:hidden fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-40 w-[min(95vw,412px)] -translate-x-1/2"
    >
      <div className="bottom-nav ios-glass-dock relative grid grid-cols-3 rounded-full p-1.5">
        <div
          aria-hidden="true"
          className="nav-glass-indicator pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 z-0 rounded-full transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: 'calc((100% - 12px) / 3)',
            transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
          }}
        />
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              data-tab={tab.id}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`glass-interactive relative z-10 flex min-h-[44px] items-center justify-center gap-1 sm:gap-1.5 rounded-full py-2.5 px-1.5 sm:px-2 text-[11.5px] sm:text-[13px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                isActive ? 'text-sky-700 font-bold' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-105 text-sky-600' : ''
                }`}
                strokeWidth={isActive ? 2.3 : 2}
              />
              <span className="whitespace-nowrap">{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold transition-colors duration-200 ${
                    isActive
                      ? 'bg-sky-600/14 text-sky-800'
                      : 'bg-slate-900/8 text-slate-600'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
