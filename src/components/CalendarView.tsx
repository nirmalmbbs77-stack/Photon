import React, { useMemo } from 'react';
import { PhotoItem } from '../types/photon';
import { formatMonthYear } from '../data/samplePhotos';
import { hexToRgba } from '../utils/colorExtractor';

interface CalendarViewProps {
  photos: PhotoItem[];
  selectedPhotoId: string;
  activeAccentColor: string;
  onSelectPhoto: (photo: PhotoItem) => void;
  onSelectEmptyDate: (isoDate: string) => void;
}

interface MonthDescriptor {
  year: number;
  monthIndex: number; // 0-indexed
  label: string;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  photos,
  selectedPhotoId,
  activeAccentColor,
  onSelectPhoto,
  onSelectEmptyDate,
}) => {
  // Map YYYY-MM-DD -> featured PhotoItem (prioritize selected photo, then newest/favorite)
  const photoByDate = useMemo(() => {
    const map = new Map<string, PhotoItem>();
    for (const p of photos) {
      const existing = map.get(p.date);
      if (!existing || p.id === selectedPhotoId || (p.isUserCreated && !existing.isUserCreated)) {
        map.set(p.date, p);
      }
    }
    return map;
  }, [photos, selectedPhotoId]);

  const selectedPhotoDate = useMemo(() => {
    const found = photos.find((p) => p.id === selectedPhotoId);
    return found?.date ?? '2025-12-28';
  }, [photos, selectedPhotoId]);

  // Build ordered months list (always include Jan 2026, Dec 2025, Nov 2025 + any extra uploaded months)
  const months = useMemo<MonthDescriptor[]>(() => {
    const keySet = new Set<string>(['2026-01', '2025-12', '2025-11']);
    for (const p of photos) {
      const parts = p.date.split('-');
      if (parts.length >= 2) {
        keySet.add(`${parts[0]}-${parts[1]}`);
      }
    }
    return Array.from(keySet)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => {
        const [y, m] = key.split('-').map(Number);
        const monthIndex = (m || 1) - 1;
        return {
          year: y || 2025,
          monthIndex,
          label: formatMonthYear(y || 2025, monthIndex),
        };
      });
  }, [photos]);

  return (
    <main className="px-4 pb-[112px] pt-1">
      <div className="space-y-7">
        {months.map((month) => {
          const daysInMonth = new Date(month.year, month.monthIndex + 1, 0).getDate();
          const firstWeekday = new Date(month.year, month.monthIndex, 1).getDay(); // 0 = Sun
          const leadingBlanks = Array.from({ length: firstWeekday });
          const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

          return (
            <section key={`${month.year}-${month.monthIndex}`} aria-label={month.label}>
              <h2 className="mb-3 text-[14px] font-medium tracking-[-0.01em] text-[#8E8E93]">
                {month.label}
              </h2>

              <div className="grid grid-cols-7 gap-[6px]">
                {leadingBlanks.map((_, idx) => (
                  <div key={`blank-${idx}`} className="aspect-[1/1.08]" aria-hidden="true" />
                ))}

                {days.map((day) => {
                  const isoDate = `${month.year}-${String(month.monthIndex + 1).padStart(
                    2,
                    '0'
                  )}-${String(day).padStart(2, '0')}`;
                  const photo = photoByDate.get(isoDate);
                  const isActive = Boolean(photo && isoDate === selectedPhotoDate);

                  if (!photo) {
                    return (
                      <button
                        key={isoDate}
                        type="button"
                        onClick={() => onSelectEmptyDate(isoDate)}
                        aria-label={`Add memory for ${isoDate}`}
                        className="flex aspect-[1/1.08] items-center justify-center rounded-[12px] border border-[#1E1E22] bg-[#121214] text-[12px] font-normal text-[#3A3A3E] tabular-nums transition-colors duration-150 hover:border-white/20 hover:text-[#8E8E93] active:scale-95"
                      >
                        {day}
                      </button>
                    );
                  }

                  const ringColor = isActive ? activeAccentColor || photo.accentColor : 'transparent';

                  return (
                    <button
                      key={isoDate}
                      type="button"
                      onClick={() => onSelectPhoto(photo)}
                      aria-label={`View ${photo.title} on ${isoDate}`}
                      className="group relative aspect-[1/1.08] overflow-hidden rounded-[12px] bg-[#121214] transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      style={
                        isActive
                          ? {
                              border: `2px solid ${ringColor}`,
                              boxShadow: `0 0 14px ${hexToRgba(ringColor, 0.72)}, 0 0 28px ${hexToRgba(
                                ringColor,
                                0.32
                              )}`,
                            }
                          : {
                              border: '1px solid rgba(255,255,255,0.06)',
                            }
                      }
                    >
                      <img
                        src={photo.src}
                        alt={photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.18) 46%, transparent 100%)',
                        }}
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-[4px] text-center text-[11px] font-medium leading-none text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                        {day}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
};
