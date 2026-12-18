import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  AnimationPlaybackControls,
  motion,
  PanInfo,
  useMotionValue,
} from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { DetailOrigin, PhotoItem } from '../types/photon';
import { formatDetailDate, getDayNumber } from '../data/samplePhotos';
import { hexToRgba } from '../utils/colorExtractor';

interface PhotoDetailViewProps {
  photos: PhotoItem[];
  activePhoto: PhotoItem;
  ambientColor: string;
  ambientGlowEnabled: boolean;
  origin: DetailOrigin;
  onBack: () => void;
  onSelectPhoto: (photo: PhotoItem) => void;
  onUpdateTitle: (photoId: string, newTitle: string) => void;
  onToggleFavorite: (photoId: string) => void;
  onOpenInEditor: (photo: PhotoItem) => void;
}

const SLIDE_GAP = 16;
const SIDE_PADDING = 16;

export const PhotoDetailView: React.FC<PhotoDetailViewProps> = ({
  photos,
  activePhoto,
  ambientColor,
  ambientGlowEnabled,
  origin,
  onBack,
  onSelectPhoto,
  onUpdateTitle,
  onToggleFavorite,
  onOpenInEditor,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(activePhoto.title);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const activeTileRef = useRef<HTMLButtonElement | null>(null);
  const animControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const hasPositionedRef = useRef(false);
  const isDraggingRef = useRef(false);

  const [cardWidth, setCardWidth] = useState<number>(366);
  const trackX = useMotionValue(0);

  // Ordered timeline for filmstrip scrubber & horizontal sliding
  const orderedPhotos = useMemo(() => {
    return [...photos].sort((a, b) => a.date.localeCompare(b.date));
  }, [photos]);

  const currentIndex = useMemo(() => {
    const idx = orderedPhotos.findIndex((p) => p.id === activePhoto.id);
    return idx >= 0 ? idx : 0;
  }, [orderedPhotos, activePhoto.id]);

  const stride = cardWidth + SLIDE_GAP;
  const maxDragLeft = -Math.max(0, orderedPhotos.length - 1) * stride;

  // Measure the responsive hero stage width (viewport - 32px, max 398px)
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const stageW = el.clientWidth;
      if (stageW > 0) {
        const nextCardW = Math.min(398, Math.max(240, stageW - SIDE_PADDING * 2));
        setCardWidth(nextCardW);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Snap synchronously on initial mount / width change, spring smoothly when index changes
  useLayoutEffect(() => {
    const targetX = -currentIndex * stride;
    if (!hasPositionedRef.current) {
      hasPositionedRef.current = true;
      trackX.set(targetX);
      return;
    }

    if (isDraggingRef.current) return;

    animControlsRef.current?.stop();
    animControlsRef.current = animate(trackX, targetX, {
      type: 'spring',
      stiffness: 340,
      damping: 34,
      mass: 0.85,
    });
  }, [currentIndex, stride, trackX]);

  useEffect(() => {
    return () => {
      animControlsRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    setDraftTitle(activePhoto.title);
    setIsEditingTitle(false);
    setTitleError(null);
  }, [activePhoto.id, activePhoto.title]);

  // Center active tile in bottom filmstrip carousel
  useEffect(() => {
    if (activeTileRef.current && scrubberRef.current) {
      activeTileRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activePhoto.id]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(orderedPhotos.length - 1, nextIdx));
      const target = orderedPhotos[clamped];
      if (!target) return;
      if (target.id !== activePhoto.id) {
        onSelectPhoto(target);
      } else {
        animControlsRef.current?.stop();
        animControlsRef.current = animate(trackX, -clamped * stride, {
          type: 'spring',
          stiffness: 360,
          damping: 34,
        });
      }
    },
    [orderedPhotos, activePhoto.id, onSelectPhoto, trackX, stride]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditingTitle) return;
      if (e.key === 'Escape') {
        onBack();
      } else if (e.key === 'ArrowRight' && currentIndex < orderedPhotos.length - 1) {
        goToIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        goToIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, orderedPhotos.length, isEditingTitle, onBack, goToIndex]);

  const handleDragStart = () => {
    isDraggingRef.current = true;
    animControlsRef.current?.stop();
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    isDraggingRef.current = false;

    const dragThreshold = Math.min(72, cardWidth * 0.2);
    const velocityThreshold = 260;

    let targetIndex = currentIndex;
    if (info.offset.x < -dragThreshold || info.velocity.x < -velocityThreshold) {
      targetIndex = Math.min(orderedPhotos.length - 1, currentIndex + 1);
    } else if (info.offset.x > dragThreshold || info.velocity.x > velocityThreshold) {
      targetIndex = Math.max(0, currentIndex - 1);
    } else {
      // Also support snapping to whichever slide center is nearest after a multi-slide flick
      const projected = Math.round(-trackX.get() / stride);
      targetIndex = Math.max(0, Math.min(orderedPhotos.length - 1, projected));
    }

    if (targetIndex !== currentIndex) {
      onSelectPhoto(orderedPhotos[targetIndex]);
    } else {
      animControlsRef.current?.stop();
      animControlsRef.current = animate(trackX, -currentIndex * stride, {
        type: 'spring',
        stiffness: 360,
        damping: 34,
      });
    }
  };

  const commitTitle = () => {
    const cleaned = draftTitle.trim();
    if (cleaned && cleaned !== activePhoto.title) {
      onUpdateTitle(activePhoto.id, cleaned);
    } else {
      setDraftTitle(activePhoto.title);
    }
    setIsEditingTitle(false);
  };

  const handleSuggestPoeticTitle = async () => {
    setIsGeneratingTitle(true);
    setTitleError(null);
    try {
      const res = await fetch('/api/gemini/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hint: `${activePhoto.moodHint}. Current title: ${activePhoto.title}. Date: ${formatDetailDate(
            activePhoto.date
          )}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate poetic title.');
      }
      if (data.title) {
        setDraftTitle(data.title);
        onUpdateTitle(activePhoto.id, data.title);
        setIsEditingTitle(false);
      }
    } catch (err) {
      setTitleError(err instanceof Error ? err.message : 'Unable to reach Gemini right now.');
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const backLabel =
    origin === 'calendar'
      ? 'Calendar'
      : origin === 'studio'
        ? 'Studio'
        : 'Home';

  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < orderedPhotos.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-black pb-6 pt-3 select-none"
    >
      {/* Dynamic Ambient Radial Glows (upper & lower behind Hero Card) */}
      {ambientGlowEnabled && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-1/2 h-[310px] w-[360px] -translate-x-1/2 rounded-full transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(
                ambientColor,
                0.52
              )} 0%, ${hexToRgba(ambientColor, 0.16)} 48%, transparent 75%)`,
              filter: 'blur(80px)',
              opacity: 0.52,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 h-[290px] w-[380px] -translate-x-1/2 rounded-full transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(
                ambientColor,
                0.5
              )} 0%, ${hexToRgba(ambientColor, 0.14)} 52%, transparent 78%)`,
              filter: 'blur(80px)',
              opacity: 0.45,
            }}
          />
        </>
      )}

      {/* Top Navigation Row */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-[40px] items-center gap-1 pr-3 text-[15px] font-normal text-[#9A9AA0] transition-colors hover:text-white active:opacity-70"
        >
          <ChevronLeft className="h-[19px] w-[19px] stroke-[1.9]" />
          <span>{backLabel}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenInEditor(activePhoto)}
            title="Edit with Gemini Studio"
            aria-label="Edit photo in AI Studio"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/75 backdrop-blur-md transition hover:bg-white/[0.12] hover:text-white active:scale-95"
          >
            <Wand2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(activePhoto.id)}
            title={activePhoto.isFavorite ? 'Remove favorite' : 'Favorite memory'}
            aria-label={activePhoto.isFavorite ? 'Remove favorite' : 'Favorite memory'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/80 backdrop-blur-md transition hover:bg-white/[0.12] active:scale-95"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                activePhoto.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-white/75'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Centered Date Pill + Real-Time Sliding Hero Photo Carousel */}
      <div className="relative z-10 mt-1 flex flex-1 flex-col items-center justify-center">
        <div className="mb-3.5 rounded-full border border-white/[0.06] bg-white/[0.08] px-[14px] py-[5px] text-[12px] font-normal text-[#D1D1D6] backdrop-blur-md">
          {formatDetailDate(activePhoto.date)}
        </div>

        {/* Full-Width Interactive Sliding Viewport */}
        <div
          ref={stageRef}
          className="group relative w-full overflow-x-hidden py-4 -my-4"
        >
          <motion.div
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: maxDragLeft, right: 0 }}
            dragElastic={0.18}
            dragMomentum={false}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            style={{
              x: trackX,
              touchAction: 'pan-y',
              paddingLeft: `calc(50% - ${cardWidth / 2}px)`,
              paddingRight: `calc(50% - ${cardWidth / 2}px)`,
              gap: `${SLIDE_GAP}px`,
            }}
            className="flex cursor-grab items-center active:cursor-grabbing"
          >
            {orderedPhotos.map((item, idx) => {
              const isActive = idx === currentIndex;
              const isNear = Math.abs(idx - currentIndex) <= 2;

              return (
                <div
                  key={item.id}
                  style={{
                    width: `${cardWidth}px`,
                    boxShadow: isActive
                      ? `0 22px 54px rgba(0,0,0,0.75), 0 0 42px ${hexToRgba(
                          ambientColor,
                          ambientGlowEnabled ? 0.24 : 0
                        )}`
                      : '0 14px 32px rgba(0,0,0,0.55)',
                  }}
                  className={`relative aspect-[3/4.2] shrink-0 overflow-hidden rounded-[28px] bg-[#121214] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-75'
                  }`}
                >
                  {isNear && (
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="eager"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="pointer-events-none h-full w-full select-none object-cover"
                    />
                  )}
                </div>
              );
            })}
          </motion.div>

          {/* Subtle Left / Right Slide Controls */}
          {canGoPrev && (
            <button
              type="button"
              onClick={() => goToIndex(currentIndex - 1)}
              aria-label="Previous photo"
              className="absolute left-6 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/80 opacity-65 backdrop-blur-md transition hover:bg-black/65 hover:text-white hover:opacity-100 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {canGoNext && (
            <button
              type="button"
              onClick={() => goToIndex(currentIndex + 1)}
              aria-label="Next photo"
              className="absolute right-6 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/80 opacity-65 backdrop-blur-md transition hover:bg-black/65 hover:text-white hover:opacity-100 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Editorial Metadata Block */}
        <div className="mt-4 flex w-full flex-col items-center px-6 text-center">
          {isEditingTitle ? (
            <div className="flex w-full max-w-[320px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-1.5 backdrop-blur-md">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') {
                    setDraftTitle(activePhoto.title);
                    setIsEditingTitle(false);
                  }
                }}
                autoFocus
                aria-label="Edit photo title"
                className="font-editorial w-full bg-transparent text-center text-[21px] text-white outline-none placeholder:text-white/40"
              />
              <button
                type="button"
                onClick={handleSuggestPoeticTitle}
                disabled={isGeneratingTitle}
                title="Generate poetic title with Gemini"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300 hover:bg-white/20 disabled:opacity-50"
              >
                {isGeneratingTitle ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={commitTitle}
                title="Save title"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-black hover:bg-white/90"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingTitle(true)}
              title="Tap to edit editorial title"
              className="font-editorial text-[24px] leading-[1.2] tracking-[0.005em] text-white transition-opacity hover:opacity-85"
            >
              {activePhoto.title}
            </button>
          )}

          {titleError && (
            <p className="mt-1 text-[11px] text-amber-300/90">{titleError}</p>
          )}

          {/* Creator / Attribution Row */}
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-[12px] font-normal text-[#7C7C82]">Created by</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.08] py-[3px] pl-[4px] pr-[10px] text-[12px] font-medium text-[#D1D1D6]">
              <span
                className="flex h-[16px] w-[16px] items-center justify-center rounded-full text-[9px] font-semibold text-white"
                style={{
                  background: `linear-gradient(135deg, ${ambientColor} 0%, #1F3B82 100%)`,
                }}
                aria-hidden="true"
              >
                P
              </span>
              <span>{activePhoto.creatorHandle}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip / Date Scrubber Carousel */}
      <div className="relative z-20 mt-4 w-full px-4">
        <div
          ref={scrubberRef}
          className="no-scrollbar flex items-center justify-start gap-[8px] overflow-x-auto px-[calc(50%-110px)] py-2"
        >
          {orderedPhotos.map((item) => {
            const isActive = item.id === activePhoto.id;
            const dayNum = getDayNumber(item.date);
            const ring = isActive ? ambientColor || item.accentColor : 'transparent';

            return (
              <button
                key={item.id}
                ref={isActive ? activeTileRef : null}
                type="button"
                onClick={() => onSelectPhoto(item)}
                aria-label={`Switch to ${item.title} (${formatDetailDate(item.date)})`}
                className={`relative h-[50px] w-[46px] shrink-0 overflow-hidden rounded-[12px] transition-all duration-200 active:scale-95 ${
                  isActive ? 'opacity-100 scale-[1.03]' : 'opacity-75 hover:opacity-95'
                }`}
                style={
                  isActive
                    ? {
                        border: `2px solid ${ring}`,
                        boxShadow: `0 0 14px ${hexToRgba(ring, 0.78)}, 0 0 26px ${hexToRgba(
                          ring,
                          0.34
                        )}`,
                      }
                    : {
                        border: '1px solid rgba(255,255,255,0.08)',
                      }
                }
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)',
                  }}
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-[3px] text-center text-[11px] font-medium leading-none text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  {dayNum}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
