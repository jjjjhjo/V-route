import { CalendarRange, MapPinned, Share2 } from 'lucide-react';
import { COPY } from '../data/copy';
import type { LanguageCode, TabName } from '../types/kroute';
import { LiquidSegmentedControl } from './LiquidSegmentedControl';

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

  return (
    <nav
      aria-label={copy.mainNav}
      className="lg:hidden fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-40 w-[min(95vw,412px)] -translate-x-1/2"
    >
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
        className="bottom-nav"
        buttonClassName="min-h-[46px] gap-1 sm:gap-1.5 py-2.5 px-1 sm:px-2 text-[11.5px] sm:text-[13px] font-semibold"
        activeButtonClassName="text-[#1D4ED8] font-bold"
        inactiveButtonClassName="text-slate-700 hover:text-slate-950"
        iconClassName="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
        activeIconClassName="text-[#1D4ED8]"
      />
    </nav>
  );
}
