import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { MoodCluster, PhotoItem } from '../types/photon';
import { formatMonthYear } from '../data/samplePhotos';

interface HomeViewProps {
  photos: PhotoItem[];
  activeCluster: MoodCluster | null;
  onClearCluster: () => void;
  onSelectPhoto: (photo: PhotoItem) => void;
}

interface PhotoSection {
  key: string;
  label: string;
  items: PhotoItem[];
}

const ThumbnailCard: React.FC<{
  photo: PhotoItem;
  onClick: () => void;
}> = ({ photo, onClick }) => {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${photo.title}`}
      className="group relative aspect-[3/4.1] w-full overflow-hidden rounded-[14px] bg-[#121214] transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
    >
      {!failed ? (
        <img
          src={photo.src}
          alt={photo.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="flex h-full w-full items-end p-2"
          style={{
            background: `linear-gradient(155deg, ${photo.accentColor}44 0%, #121214 100%)`,
          }}
        >
          <span className="truncate text-[10px] text-white/70">{photo.title}</span>
        </div>
      )}
    </button>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  photos,
  activeCluster,
  onClearCluster,
  onSelectPhoto,
}) => {
  const filteredPhotos = useMemo(() => {
    if (!activeCluster) return photos;
    const set = new Set(activeCluster.photoIds);
    return photos.filter((p) => set.has(p.id));
  }, [photos, activeCluster]);

  const sections = useMemo<PhotoSection[]>(() => {
    const today: PhotoItem[] = [];
    const yesterday: PhotoItem[] = [];
    const friday: PhotoItem[] = [];
    const byMonth = new Map<string, { label: string; sortKey: string; items: PhotoItem[] }>();

    for (const photo of filteredPhotos) {
      if (photo.relativeGroup === 'Today') {
        today.push(photo);
      } else if (photo.relativeGroup === 'Yesterday') {
        yesterday.push(photo);
      } else if (photo.relativeGroup === 'Friday') {
        friday.push(photo);
      } else {
        const [y, m] = photo.date.split('-').map(Number);
        const year = y || 2025;
        const month = (m || 12) - 1;
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        const existing = byMonth.get(key);
        if (existing) {
          existing.items.push(photo);
        } else {
          byMonth.set(key, {
            label: formatMonthYear(year, month),
            sortKey: key,
            items: [photo],
          });
        }
      }
    }

    const result: PhotoSection[] = [];
    if (today.length) result.push({ key: 'today', label: 'Today', items: today });
    if (yesterday.length) result.push({ key: 'yesterday', label: 'Yesterday', items: yesterday });
    if (friday.length) result.push({ key: 'friday', label: 'Friday', items: friday });

    const sortedMonths = Array.from(byMonth.values()).sort((a, b) =>
      b.sortKey.localeCompare(a.sortKey)
    );
    for (const group of sortedMonths) {
      group.items.sort((a, b) => b.date.localeCompare(a.date));
      result.push({
        key: group.sortKey,
        label: group.label,
        items: group.items,
      });
    }

    return result;
  }, [filteredPhotos]);

  return (
    <main className="px-4 pb-[112px] pt-1">
      {activeCluster && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#121214] px-3.5 py-2.5">
          <div className="min-w-0 pr-2">
            <p className="truncate text-[13px] font-medium text-white">{activeCluster.name}</p>
            <p className="truncate text-[11px] text-[#8E8E93]">{activeCluster.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClearCluster}
            aria-label="Clear collection filter"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.14]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {sections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="font-editorial text-[22px] text-white/90">No memories yet</p>
          <p className="mt-1.5 text-[13px] text-[#8E8E93]">
            Add a photograph from the Studio tab to begin your visual journal.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.key} aria-label={section.label}>
              <h2 className="mb-2.5 text-[14px] font-medium tracking-[-0.01em] text-[#8E8E93]">
                {section.label}
              </h2>
              <div className="grid grid-cols-4 gap-[6px]">
                {section.items.map((photo) => (
                  <ThumbnailCard
                    key={photo.id}
                    photo={photo}
                    onClick={() => onSelectPhoto(photo)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
};
