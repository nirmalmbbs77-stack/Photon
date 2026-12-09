import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Star, X } from 'lucide-react';
import { MoodCluster, PhotoItem } from '../types/photon';
import { hexToRgba } from '../utils/colorExtractor';

interface CollectionsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  photos: PhotoItem[];
  clusters: MoodCluster[];
  activeClusterId: string | null;
  onSelectCluster: (cluster: MoodCluster | null) => void;
  onToggleFavoriteCluster: (clusterId: string) => void;
}

export const CollectionsSheet: React.FC<CollectionsSheetProps> = ({
  isOpen,
  onClose,
  photos,
  clusters,
  activeClusterId,
  onSelectCluster,
  onToggleFavoriteCluster,
}) => {
  const favoritesPhotos = photos.filter((p) => p.isFavorite);
  const favoritesCluster: MoodCluster = {
    id: '__favorites__',
    name: 'Favorite Memories',
    subtitle: `${favoritesPhotos.length} starred frames from your journal`,
    accentColor: '#E88D4F',
    photoIds: favoritesPhotos.map((p) => p.id),
  };

  const sortedClusters = [...clusters].sort(
    (a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] border-t border-white/[0.1] bg-[#121214]/95 px-5 pb-8 pt-3 backdrop-blur-2xl"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />

            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white">
                  Collections
                </h2>
                <p className="text-[12px] text-[#8E8E93]">
                  Filter your timeline by mood or color cluster
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close collections"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.15]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* All Memories */}
              <button
                type="button"
                onClick={() => {
                  onSelectCluster(null);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  activeClusterId === null
                    ? 'border-white/30 bg-white/[0.1]'
                    : 'border-white/[0.07] bg-black/50 hover:bg-white/[0.05]'
                }`}
              >
                <div>
                  <p className="text-[14px] font-medium text-white">All Memories</p>
                  <p className="text-[11px] text-[#8E8E93] tabular-nums">
                    {photos.length} photographs
                  </p>
                </div>
                <span className="text-[12px] text-[#8E8E93]">Timeline</span>
              </button>

              {/* Favorites */}
              <button
                type="button"
                onClick={() => {
                  onSelectCluster(favoritesCluster);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  activeClusterId === '__favorites__'
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-white/[0.07] bg-black/50 hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <Heart className="h-4 w-4 fill-amber-400" />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-white">Favorites</p>
                    <p className="text-[11px] text-[#8E8E93] tabular-nums">
                      {favoritesPhotos.length} starred
                    </p>
                  </div>
                </div>
              </button>

              {/* Mood Clusters */}
              {sortedClusters.map((cluster) => {
                const preview = photos.find((p) => cluster.photoIds.includes(p.id));
                const isSelected = activeClusterId === cluster.id;

                return (
                  <div
                    key={cluster.id}
                    className={`flex items-center gap-3 rounded-2xl border p-2.5 transition ${
                      isSelected
                        ? 'border-white/30 bg-white/[0.1]'
                        : 'border-white/[0.07] bg-black/55 hover:bg-white/[0.05]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCluster(cluster);
                        onClose();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div
                        className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-[#1C1C1E]"
                        style={{
                          boxShadow: `0 0 12px ${hexToRgba(cluster.accentColor, 0.35)}`,
                        }}
                      >
                        {preview && (
                          <img
                            src={preview.src}
                            alt={cluster.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-white">
                          {cluster.name}
                        </p>
                        <p className="truncate text-[11px] text-[#8E8E93] tabular-nums">
                          {cluster.photoIds.length} frames
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavoriteCluster(cluster.id)}
                      aria-label={`Pin ${cluster.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/[0.08]"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          cluster.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
