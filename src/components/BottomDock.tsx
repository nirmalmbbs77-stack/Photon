import React from 'react';
import { ActiveTab } from '../types/photon';
import { CalendarNavIcon, HomeNavIcon, SparklesNavIcon } from './Icons';

interface BottomDockProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onSelectTab }) => {
  return (
    <div className="pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2">
      {/* Subtle bottom-edge black gradient fade */}
      <div
        className="h-24 w-full"
        style={{
          background: 'linear-gradient(to top, #000000 30%, rgba(0,0,0,0.65) 65%, transparent 100%)',
        }}
      />

      {/* Centered frosted capsule */}
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto absolute bottom-[20px] left-1/2 -translate-x-1/2 flex items-center justify-center gap-7 rounded-full px-[24px] py-[10px] border border-white/[0.09] shadow-[0_14px_34px_rgba(0,0,0,0.72)]"
        style={{
          backgroundColor: 'rgba(32, 32, 36, 0.82)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-label="Home Timeline"
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className="flex h-[32px] w-[36px] items-center justify-center rounded-full transition-transform duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-white/70"
        >
          <HomeNavIcon active={activeTab === 'home'} className="w-[20px] h-[20px]" />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('calendar')}
          aria-label="Calendar Visual Matrix"
          aria-current={activeTab === 'calendar' ? 'page' : undefined}
          className="flex h-[32px] w-[36px] items-center justify-center rounded-full transition-transform duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-white/70"
        >
          <CalendarNavIcon active={activeTab === 'calendar'} className="w-[20px] h-[20px]" />
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          aria-label="AI Curation and Studio"
          aria-current={activeTab === 'studio' ? 'page' : undefined}
          className="flex h-[32px] w-[36px] items-center justify-center rounded-full transition-transform duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-white/70"
        >
          <SparklesNavIcon active={activeTab === 'studio'} className="w-[20px] h-[20px]" />
        </button>
      </nav>
    </div>
  );
};
