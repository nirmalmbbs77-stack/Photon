import React from 'react';
import { ClusterDotsIcon, GearOutlineIcon } from './Icons';

interface TopHeaderProps {
  onOpenCollections: () => void;
  onOpenSettings: () => void;
  hasActiveFilter?: boolean;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenCollections,
  onOpenSettings,
  hasActiveFilter = false,
}) => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 pt-4 pb-3 bg-black/85 backdrop-blur-md">
      <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-white leading-none select-none">
        Photon
      </h1>

      <div className="flex items-center gap-[10px]">
        <button
          type="button"
          onClick={onOpenCollections}
          aria-label="Open Collections"
          title="Collections & Mood Clusters"
          className={`relative flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#1C1C1E] text-white/90 transition-transform duration-150 active:scale-95 hover:bg-[#262629] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 border ${
            hasActiveFilter ? 'border-amber-400/70' : 'border-white/[0.06]'
          } shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]`}
        >
          <ClusterDotsIcon className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Settings and Upload"
          title="Settings & Upload"
          className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#1C1C1E] text-white/90 transition-transform duration-150 active:scale-95 hover:bg-[#262629] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 border border-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
        >
          <GearOutlineIcon className="w-[18px] h-[18px]" />
        </button>
      </div>
    </header>
  );
};
