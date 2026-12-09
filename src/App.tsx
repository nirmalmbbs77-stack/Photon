import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ActiveTab, ChatMessage, DetailOrigin, MoodCluster, PhotoItem } from './types/photon';
import { DEFAULT_CLUSTERS, SAMPLE_PHOTOS } from './data/samplePhotos';
import { extractDominantColor } from './utils/colorExtractor';
import { TopHeader } from './components/TopHeader';
import { BottomDock } from './components/BottomDock';
import { HomeView } from './components/HomeView';
import { CalendarView } from './components/CalendarView';
import { PhotoDetailView } from './components/PhotoDetailView';
import { SparklesStudioView } from './components/SparklesStudioView';
import { CollectionsSheet } from './components/CollectionsSheet';
import { SettingsDrawer } from './components/SettingsDrawer';
import { useOnlineStatus } from './hooks/usePWAInstall';

const STORAGE_KEYS = {
  photos: 'photon_photos_v1',
  clusters: 'photon_clusters_v1',
  handle: 'photon_handle_v1',
  glow: 'photon_glow_v1',
  chat: 'photon_chat_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    loadJson<PhotoItem[]>(STORAGE_KEYS.photos, SAMPLE_PHOTOS)
  );
  const [clusters, setClusters] = useState<MoodCluster[]>(() =>
    loadJson<MoodCluster[]>(STORAGE_KEYS.clusters, DEFAULT_CLUSTERS)
  );
  const [creatorHandle, setCreatorHandle] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.handle) || '@photon.studio'
  );
  const [ambientGlowEnabled, setAmbientGlowEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.glow);
    return saved === null ? true : saved === 'true';
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadJson<ChatMessage[]>(STORAGE_KEYS.chat, [])
  );

  // Navigation & active selection state (default selected day = 28 December, 2025 "The Perfect Pose")
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>('p-dec-28');
  const [detailPhotoId, setDetailPhotoId] = useState<string | null>(null);
  const [detailOrigin, setDetailOrigin] = useState<DetailOrigin>('home');
  const [activeCluster, setActiveCluster] = useState<MoodCluster | null>(null);

  // Sheets & Studio shortcuts
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [studioPresetDate, setStudioPresetDate] = useState<string | undefined>(undefined);
  const [studioEditPhoto, setStudioEditPhoto] = useState<PhotoItem | null>(null);

  // Dynamic ambient color state driven by Canvas extraction on active/selected photo
  const [extractedAccent, setExtractedAccent] = useState<string>('#E88D4F');
  const isOnline = useOnlineStatus();

  const currentFocusPhoto = useMemo(() => {
    const targetId = detailPhotoId ?? selectedPhotoId;
    return photos.find((p) => p.id === targetId) ?? photos[0];
  }, [photos, detailPhotoId, selectedPhotoId]);

  const detailPhoto = useMemo(() => {
    if (!detailPhotoId) return null;
    return photos.find((p) => p.id === detailPhotoId) ?? null;
  }, [photos, detailPhotoId]);

  // Persist user data safely in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.photos, JSON.stringify(photos));
    } catch {
      // Ignore quota exceeded on very large base64 arrays
    }
  }, [photos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.clusters, JSON.stringify(clusters));
    } catch {
      // Ignore storage error
    }
  }, [clusters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.handle, creatorHandle);
    } catch {
      // Ignore storage error
    }
  }, [creatorHandle]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.glow, String(ambientGlowEnabled));
    } catch {
      // Ignore storage error
    }
  }, [ambientGlowEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(chatMessages.slice(-40)));
    } catch {
      // Ignore storage error
    }
  }, [chatMessages]);

  // Dynamic Color Extraction Engine: runs whenever the active or selected photo changes
  useEffect(() => {
    if (!currentFocusPhoto) return;
    let cancelled = false;
    setExtractedAccent(currentFocusPhoto.accentColor);
    extractDominantColor(currentFocusPhoto.src, currentFocusPhoto.accentColor).then((color) => {
      if (!cancelled) {
        setExtractedAccent(color);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentFocusPhoto?.id, currentFocusPhoto?.src, currentFocusPhoto?.accentColor]);

  const openPhotoDetail = (photo: PhotoItem, origin: DetailOrigin) => {
    setSelectedPhotoId(photo.id);
    setDetailOrigin(origin);
    setDetailPhotoId(photo.id);
  };

  const handleUpdateTitle = (photoId: string, newTitle: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, title: newTitle } : p))
    );
  };

  const handleToggleFavoritePhoto = (photoId: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, isFavorite: !p.isFavorite } : p))
    );
  };

  const handleAddPhotos = (newPhotos: PhotoItem[]) => {
    setPhotos((prev) => [...newPhotos, ...prev]);
    if (newPhotos[0]) {
      setSelectedPhotoId(newPhotos[0].id);
    }
  };

  const handleToggleFavoriteCluster = (clusterId: string) => {
    setClusters((prev) =>
      prev.map((c) => (c.id === clusterId ? { ...c, isFavorite: !c.isFavorite } : c))
    );
  };

  const handleChangeCreatorHandle = (newHandle: string) => {
    const normalized = newHandle.trim().startsWith('@') || !newHandle.trim()
      ? newHandle
      : `@${newHandle}`;
    setCreatorHandle(normalized);
  };

  const handleResetSampleData = () => {
    setPhotos(SAMPLE_PHOTOS);
    setClusters(DEFAULT_CLUSTERS);
    setActiveCluster(null);
    setSelectedPhotoId('p-dec-28');
    setDetailPhotoId(null);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-black text-white flex justify-center">
      {/* Responsive Mobile-First OLED Viewport Container (max-width: 430px) */}
      <div className="relative min-h-[100dvh] w-full max-w-[430px] bg-black sm:border-x sm:border-white/[0.08]">
        {!isOnline && (
          <div className="sticky top-0 z-50 bg-[#1C1C1E] px-4 py-1.5 text-center text-[11px] font-medium text-amber-300 border-b border-white/[0.08]">
            Offline Mode — Viewing cached Photon memories
          </div>
        )}

        <AnimatePresence mode="wait">
          {detailPhoto ? (
            <PhotoDetailView
              key="detail-view"
              photos={photos}
              activePhoto={detailPhoto}
              ambientColor={extractedAccent}
              ambientGlowEnabled={ambientGlowEnabled}
              origin={detailOrigin}
              onBack={() => setDetailPhotoId(null)}
              onSelectPhoto={(photo) => {
                setSelectedPhotoId(photo.id);
                setDetailPhotoId(photo.id);
              }}
              onUpdateTitle={handleUpdateTitle}
              onToggleFavorite={handleToggleFavoritePhoto}
              onOpenInEditor={(photo) => {
                setDetailPhotoId(null);
                setStudioEditPhoto(photo);
                setActiveTab('studio');
              }}
            />
          ) : (
            <div key="main-tabs" className="min-h-[100dvh] flex flex-col">
              <TopHeader
                onOpenCollections={() => setIsCollectionsOpen(true)}
                onOpenSettings={() => setIsSettingsOpen(true)}
                hasActiveFilter={Boolean(activeCluster)}
              />

              <div className="flex-1">
                {activeTab === 'home' && (
                  <HomeView
                    photos={photos}
                    activeCluster={activeCluster}
                    onClearCluster={() => setActiveCluster(null)}
                    onSelectPhoto={(photo) => openPhotoDetail(photo, 'home')}
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    photos={photos}
                    selectedPhotoId={selectedPhotoId}
                    activeAccentColor={ambientGlowEnabled ? extractedAccent : '#E88D4F'}
                    onSelectPhoto={(photo) => openPhotoDetail(photo, 'calendar')}
                    onSelectEmptyDate={(isoDate) => {
                      setStudioPresetDate(isoDate);
                      setActiveTab('studio');
                    }}
                  />
                )}

                {activeTab === 'studio' && (
                  <SparklesStudioView
                    photos={photos}
                    clusters={clusters}
                    creatorHandle={creatorHandle}
                    initialDate={studioPresetDate}
                    initialEditPhoto={studioEditPhoto}
                    chatMessages={chatMessages}
                    onAddPhotos={handleAddPhotos}
                    onUpdateClusters={setClusters}
                    onToggleFavoriteCluster={handleToggleFavoriteCluster}
                    onSelectPhoto={(photo) => openPhotoDetail(photo, 'studio')}
                    onUpdateChatMessages={setChatMessages}
                    onClearInitialEditPhoto={() => setStudioEditPhoto(null)}
                  />
                )}
              </div>

              <BottomDock activeTab={activeTab} onSelectTab={setActiveTab} />
            </div>
          )}
        </AnimatePresence>

        {/* Collections / Mood Clusters Sheet */}
        <CollectionsSheet
          isOpen={isCollectionsOpen}
          onClose={() => setIsCollectionsOpen(false)}
          photos={photos}
          clusters={clusters}
          activeClusterId={activeCluster?.id ?? null}
          onSelectCluster={(cluster) => {
            setActiveCluster(cluster);
            setActiveTab('home');
          }}
          onToggleFavoriteCluster={handleToggleFavoriteCluster}
        />

        {/* Settings & Upload Drawer */}
        <SettingsDrawer
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          creatorHandle={creatorHandle}
          onChangeCreatorHandle={handleChangeCreatorHandle}
          ambientGlowEnabled={ambientGlowEnabled}
          onToggleAmbientGlow={() => setAmbientGlowEnabled((v) => !v)}
          onQuickUploadJump={() => setActiveTab('studio')}
          onResetSampleData={handleResetSampleData}
          photoCount={photos.length}
        />
      </div>
    </div>
  );
}
