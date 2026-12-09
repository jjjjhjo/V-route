import { ArrowLeft, CalendarRange, MapPinned, Share2 } from 'lucide-react';
import { COPY } from '../data/copy';
import type { ExploreStage, LanguageCode, TabName } from '../types/kroute';
import { LiquidSegmentedControl } from './LiquidSegmentedControl';

interface BottomNavProps {
  lang: LanguageCode;
  activeTab: TabName;
  exploreStage?: ExploreStage;
  totalStops: number;
  onSelectTab: (tab: TabName) => void;
  onBack?: () => void;
}

export function BottomNav({
  lang,
  activeTab,
  exploreStage = 'overview',
  totalStops,
  onSelectTab,
  onBack,
}: BottomNavProps) {
  const copy = COPY[lang];
  const tabs: { id: TabName; label: string; badge?: number; icon: typeof MapPinned }[] = [
    { id: 'explore', label: copy.explore, icon: MapPinned },
    { id: 'route', label: copy.route, badge: totalStops, icon: CalendarRange },
    { id: 'share', label: copy.share, icon: Share2 },
  ];

  const showBack = Boolean(onBack) && (activeTab !== 'explore' || exploreStage === 'city');

  return (
    <nav
      aria-label={copy.mainNav}
      className="pointer-events-none fixed bottom-[calc(16px+env(safe-area-inset-bottom))] inset-x-0 z-40 flex items-center justify-center px-3"
    >
      <div className="pointer-events-auto flex w-full max-w-[460px] items-center justify-center gap-2">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            className="vroute-bottom-pill flex h-12 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-slate-700 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">{copy.back || 'Back'}</span>
          </button>
        )}

        <LiquidSegmentedControl
          layoutId="mobile-bottom-droplet"
          activeId={activeTab}
          items={tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: tab.icon,
            badge: tab.badge,
            dataAttributes: { 'data-tab': tab.id },
          }))}
          onSelect={onSelectTab}
          ariaLabel={copy.mainNav}
          ariaCurrentPage
          className="bottom-nav vroute-bottom-pill flex-1"
          buttonClassName="min-h-[44px] gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2 text-[11.5px] sm:text-[13px] font-semibold"
          activeButtonClassName="text-blue-800 font-bold"
          inactiveButtonClassName="text-slate-700 hover:text-slate-950"
          iconClassName="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
          activeIconClassName="text-blue-700"
        />
      </div>
    </nav>
  );
}
