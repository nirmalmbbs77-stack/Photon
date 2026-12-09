import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ImagePlus,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  Wand2,
} from 'lucide-react';
import { ChatMessage, MoodCluster, PhotoItem } from '../types/photon';
import { extractDominantColor, hexToRgba } from '../utils/colorExtractor';

type StudioSubTab = 'curate' | 'create' | 'chat';

interface SparklesStudioViewProps {
  photos: PhotoItem[];
  clusters: MoodCluster[];
  creatorHandle: string;
  initialSubTab?: StudioSubTab;
  initialDate?: string;
  initialEditPhoto?: PhotoItem | null;
  chatMessages: ChatMessage[];
  onAddPhotos: (newPhotos: PhotoItem[]) => void;
  onUpdateClusters: (clusters: MoodCluster[]) => void;
  onToggleFavoriteCluster: (clusterId: string) => void;
  onSelectPhoto: (photo: PhotoItem) => void;
  onUpdateChatMessages: (messages: ChatMessage[]) => void;
  onClearInitialEditPhoto: () => void;
}

interface PendingUpload {
  id: string;
  dataUrl: string;
  mimeType: string;
  title: string;
  accentColor: string;
  isGeneratingTitle?: boolean;
}

/**
 * Downscales large device uploads cleanly so localStorage stays responsive
 * and server payloads remain crisp and lightweight.
 */
async function compressImageFile(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: src, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const out = canvas.toDataURL('image/jpeg', 0.84);
        resolve({ dataUrl: out, mimeType: 'image/jpeg' });
      };
      img.onerror = () => resolve({ dataUrl: src, mimeType: file.type || 'image/jpeg' });
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Converts any image URL (including local /src/assets/...jpg or SVG data URL)
 * into a JPEG base64 data URL for Gemini editing.
 */
async function imageUrlToBase64(src: string): Promise<{ base64: string; mimeType: string }> {
  if (src.startsWith('data:image/jpeg') || src.startsWith('data:image/png') || src.startsWith('data:image/webp')) {
    const mimeMatch = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    return {
      base64: src.split(',')[1] || '',
      mimeType: mimeMatch?.[1] || 'image/jpeg',
    };
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = Math.min(960, img.naturalWidth || 720);
      const h = Math.round(w * ((img.naturalHeight || 960) / (img.naturalWidth || 720)));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      resolve({ base64: dataUrl.split(',')[1] || '', mimeType: 'image/jpeg' });
    };
    img.onerror = () => reject(new Error('Could not load source photograph for editing.'));
    img.src = src;
  });
}

const STARTER_PROMPTS = [
  'Suggest poetic titles for a warm dusk portrait',
  'How should I sequence my December memories?',
  'Color grading tips for moody OLED photography',
];

export const SparklesStudioView: React.FC<SparklesStudioViewProps> = ({
  photos,
  clusters,
  creatorHandle,
  initialSubTab = 'curate',
  initialDate,
  initialEditPhoto,
  chatMessages,
  onAddPhotos,
  onUpdateClusters,
  onToggleFavoriteCluster,
  onSelectPhoto,
  onUpdateChatMessages,
  onClearInitialEditPhoto,
}) => {
  const [subTab, setSubTab] = useState<StudioSubTab>(initialSubTab);

  // --- Upload Memory State ---
  const [uploadDate, setUploadDate] = useState(
    initialDate || new Date().toISOString().slice(0, 10)
  );
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- AI Curation State ---
  const [isCurating, setIsCurating] = useState(false);
  const [curateError, setCurateError] = useState<string | null>(null);

  // --- Create & Edit (gemini-nano-banana-3) State ---
  const [imageMode, setImageMode] = useState<'create' | 'edit'>('create');
  const [editSourcePhoto, setEditSourcePhoto] = useState<PhotoItem | null>(null);
  const [imagePrompt, setImagePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'3:4' | '1:1' | '16:9'>('3:4');
  const [imageSize, setImageSize] = useState<'1K' | '2K'>('1K');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedResultUrl, setGeneratedResultUrl] = useState<string | null>(null);
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [generatedAccent, setGeneratedAccent] = useState('#E88D4F');
  const [imageError, setImageError] = useState<string | null>(null);

  // --- Curator Chat State ---
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDate) {
      setUploadDate(initialDate);
      setSubTab('curate');
    }
  }, [initialDate]);

  useEffect(() => {
    if (initialEditPhoto) {
      setSubTab('create');
      setImageMode('edit');
      setEditSourcePhoto(initialEditPhoto);
      setGeneratedResultUrl(null);
      setImageError(null);
      onClearInitialEditPhoto();
    }
  }, [initialEditPhoto, onClearInitialEditPhoto]);

  useEffect(() => {
    if (subTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, subTab]);

  // Handle multi-file selection
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadError(null);
    setUploadStatus(null);

    const processed: PendingUpload[] = [];
    for (const file of files.slice(0, 6)) {
      try {
        const { dataUrl, mimeType } = await compressImageFile(file);
        const accentColor = await extractDominantColor(dataUrl, '#E88D4F');
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        processed.push({
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl,
          mimeType,
          title: cleanName ? cleanName.slice(0, 40) : 'Untitled Memory',
          accentColor,
        });
      } catch {
        setUploadError('One or more files could not be processed.');
      }
    }

    setPendingUploads((prev) => [...prev, ...processed]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerateUploadTitle = async (itemId: string) => {
    const target = pendingUploads.find((u) => u.id === itemId);
    if (!target) return;

    setPendingUploads((prev) =>
      prev.map((u) => (u.id === itemId ? { ...u, isGeneratingTitle: true } : u))
    );
    setUploadError(null);

    try {
      const res = await fetch('/api/gemini/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: target.dataUrl,
          mimeType: target.mimeType,
          hint: target.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate title.');
      setPendingUploads((prev) =>
        prev.map((u) =>
          u.id === itemId ? { ...u, title: data.title || u.title, isGeneratingTitle: false } : u
        )
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to generate poetic title.');
      setPendingUploads((prev) =>
        prev.map((u) => (u.id === itemId ? { ...u, isGeneratingTitle: false } : u))
      );
    }
  };

  const handleSaveUploads = () => {
    if (pendingUploads.length === 0) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const created: PhotoItem[] = pendingUploads.map((u) => ({
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      src: u.dataUrl,
      title: u.title.trim() || 'Untitled Memory',
      date: uploadDate,
      relativeGroup: uploadDate === todayIso ? 'Today' : undefined,
      creatorHandle,
      accentColor: u.accentColor,
      moodHint: `User uploaded memory titled ${u.title}`,
      isUserCreated: true,
    }));

    onAddPhotos(created);
    setPendingUploads([]);
    setUploadStatus(
      created.length === 1
        ? `Saved "${created[0].title}" to Photon.`
        : `Saved ${created.length} memories to Photon.`
    );
  };

  // Run Gemini Mood & Color Curation
  const handleRunCuration = async () => {
    setIsCurating(true);
    setCurateError(null);
    try {
      const res = await fetch('/api/gemini/curate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photos: photos.map((p) => ({
            id: p.id,
            title: p.title,
            date: p.date,
            accentColor: p.accentColor,
            moodHint: p.moodHint,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not refresh AI mood curation.');
      if (Array.isArray(data.clusters) && data.clusters.length > 0) {
        const mapped: MoodCluster[] = data.clusters.map(
          (
            c: { name: string; subtitle: string; accentColor: string; photoIds: string[] },
            idx: number
          ) => ({
            id: `ai-cluster-${Date.now()}-${idx}`,
            name: c.name,
            subtitle: c.subtitle,
            accentColor: c.accentColor || '#E88D4F',
            photoIds: Array.isArray(c.photoIds) ? c.photoIds : [],
            isFavorite: false,
          })
        );
        onUpdateClusters(mapped);
      }
    } catch (err) {
      setCurateError(err instanceof Error ? err.message : 'Unable to reach Gemini curation.');
    } finally {
      setIsCurating(false);
    }
  };

  // Create or Edit Image via gemini-nano-banana-3
  const handleRunImageGeneration = async () => {
    if (!imagePrompt.trim()) return;
    if (imageMode === 'edit' && !editSourcePhoto) {
      setImageError('Select a photo from your Photon gallery below to edit.');
      return;
    }

    setIsGeneratingImage(true);
    setImageError(null);
    setGeneratedResultUrl(null);

    try {
      let sourceImageBase64: string | undefined;
      let sourceMimeType: string | undefined;

      if (imageMode === 'edit' && editSourcePhoto) {
        const converted = await imageUrlToBase64(editSourcePhoto.src);
        sourceImageBase64 = converted.base64;
        sourceMimeType = converted.mimeType;
      }

      const res = await fetch('/api/gemini/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt.trim(),
          sourceImageBase64,
          sourceMimeType,
          aspectRatio,
          imageSize,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Image generation failed.');
      }

      const outUrl = data.imageUrl as string;
      setGeneratedResultUrl(outUrl);
      const extracted = await extractDominantColor(outUrl, '#E88D4F');
      setGeneratedAccent(extracted);
      setGeneratedTitle(
        imageMode === 'edit' && editSourcePhoto
          ? `${editSourcePhoto.title} II`
          : imagePrompt.trim().split(' ').slice(0, 4).join(' ')
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to generate image.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSaveGeneratedToGallery = () => {
    if (!generatedResultUrl) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const newPhoto: PhotoItem = {
      id: `gen-${Date.now()}`,
      src: generatedResultUrl,
      title: generatedTitle.trim() || 'Generated Study',
      date: todayIso,
      relativeGroup: 'Today',
      creatorHandle,
      accentColor: generatedAccent,
      moodHint: imagePrompt.trim() || 'Gemini created editorial memory',
      isUserCreated: true,
    };
    onAddPhotos([newPhoto]);
    setGeneratedResultUrl(null);
    setImagePrompt('');
    onSelectPhoto(newPhoto);
  };

  // Multi-turn Curator Chat
  const handleSendChat = async (overrideText?: string) => {
    const content = (overrideText ?? chatInput).trim();
    if (!content || isSendingChat) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: content,
      timestamp: Date.now(),
    };

    const nextHistory = [...chatMessages, userMsg];
    onUpdateChatMessages(nextHistory);
    setChatInput('');
    setChatError(null);
    setIsSendingChat(true);

    try {
      const galleryContext = photos
        .slice(0, 12)
        .map((p) => `"${p.title}" (${p.date}, tone ${p.accentColor})`)
        .join('; ');

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: chatMessages.slice(-12).map((m) => ({ role: m.role, text: m.text })),
          message: content,
          galleryContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Curator chat request failed.');

      const modelMsg: ChatMessage = {
        id: `msg-m-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: Date.now(),
      };
      onUpdateChatMessages([...nextHistory, modelMsg]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to connect to Photon Curator.');
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <main className="px-4 pb-[118px] pt-1">
      {/* Compact Frosted Segmented Mode Switcher */}
      <div className="mb-5 grid grid-cols-3 gap-1 rounded-2xl border border-white/[0.08] bg-[#121214] p-1">
        <button
          type="button"
          onClick={() => setSubTab('curate')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-medium transition-colors ${
            subTab === 'curate' ? 'bg-[#242428] text-white' : 'text-[#8E8E93] hover:text-white/80'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Curate</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('create')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-medium transition-colors ${
            subTab === 'create' ? 'bg-[#242428] text-white' : 'text-[#8E8E93] hover:text-white/80'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5" />
          <span>Create & Edit</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('chat')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-medium transition-colors ${
            subTab === 'chat' ? 'bg-[#242428] text-white' : 'text-[#8E8E93] hover:text-white/80'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Curator</span>
        </button>
      </div>

      {/* =========================================================
          SUB-TAB 1: ADD MEMORY + AI MOOD & COLOR CURATION
         ========================================================= */}
      {subTab === 'curate' && (
        <div className="space-y-6">
          {/* Add Memory to Photon */}
          <section className="rounded-[22px] border border-white/[0.08] bg-[#101012] p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-white">
                  Add Memory to Photon
                </h2>
                <p className="mt-0.5 text-[12px] text-[#8E8E93]">
                  Auto-extracts ambient glow and crafts poetic titles
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[12px] font-semibold text-black transition active:scale-95 hover:bg-white/90"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Select</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/60 px-3 py-2">
              <label htmlFor="memory-date" className="text-[12px] text-[#8E8E93]">
                Memory Date
              </label>
              <input
                id="memory-date"
                type="date"
                value={uploadDate}
                onChange={(e) => setUploadDate(e.target.value)}
                className="bg-transparent text-[12px] font-medium text-white outline-none [color-scheme:dark]"
              />
            </div>

            {pendingUploads.length > 0 && (
              <div className="mt-4 space-y-3">
                {pendingUploads.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/70 p-2.5"
                  >
                    <div
                      className="h-16 w-12 shrink-0 overflow-hidden rounded-xl"
                      style={{
                        border: `2px solid ${item.accentColor}`,
                        boxShadow: `0 0 12px ${hexToRgba(item.accentColor, 0.45)}`,
                      }}
                    >
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setPendingUploads((prev) =>
                            prev.map((u) =>
                              u.id === item.id ? { ...u, title: e.target.value } : u
                            )
                          )
                        }
                        placeholder="Italic editorial title..."
                        className="font-editorial w-full bg-transparent text-[17px] text-white outline-none placeholder:text-white/30"
                      />
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span className="text-[11px] text-[#8E8E93] tabular-nums">
                          {item.accentColor}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleGenerateUploadTitle(item.id)}
                          disabled={item.isGeneratingTitle}
                          className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-white/[0.14] disabled:opacity-50"
                        >
                          {item.isGeneratingTitle ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          <span>Poetic Title</span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setPendingUploads((prev) => prev.filter((u) => u.id !== item.id))
                      }
                      aria-label="Remove pending photo"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7C7C82] hover:bg-white/[0.08] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleSaveUploads}
                  className="w-full rounded-xl bg-white py-2.5 text-[13px] font-semibold text-black transition active:scale-[0.98] hover:bg-white/90"
                >
                  Save {pendingUploads.length}{' '}
                  {pendingUploads.length === 1 ? 'Memory' : 'Memories'} to Journal
                </button>
              </div>
            )}

            {uploadStatus && (
              <p className="mt-3 text-[12px] text-emerald-400">{uploadStatus}</p>
            )}
            {uploadError && (
              <p className="mt-3 text-[12px] text-amber-300">{uploadError}</p>
            )}
          </section>

          {/* AI Mood & Color Curation */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-medium text-[#8E8E93]">AI Mood & Color Curation</h2>
              <button
                type="button"
                onClick={handleRunCuration}
                disabled={isCurating}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-[#1C1C1E] px-3 py-1.5 text-[11px] font-medium text-white/90 transition hover:bg-[#26262B] active:scale-95 disabled:opacity-50"
              >
                {isCurating ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <RefreshCw className="h-3 w-3" />
                )}
                <span>Curate with Gemini</span>
              </button>
            </div>

            {curateError && (
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-[12px] text-amber-200">
                {curateError}
              </div>
            )}

            <div className="space-y-3">
              {clusters.map((cluster) => {
                const clusterPhotos = cluster.photoIds
                  .map((id) => photos.find((p) => p.id === id))
                  .filter((p): p is PhotoItem => Boolean(p));

                return (
                  <div
                    key={cluster.id}
                    className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#101012] p-3.5"
                    style={{
                      backgroundImage: `radial-gradient(circle at 100% 0%, ${hexToRgba(
                        cluster.accentColor,
                        0.16
                      )} 0%, transparent 60%)`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-editorial text-[20px] leading-snug text-white">
                          {cluster.name}
                        </h3>
                        <p className="mt-0.5 text-[12px] text-[#8E8E93]">{cluster.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteCluster(cluster.id)}
                        aria-label={`Favorite ${cluster.name}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/75 hover:bg-white/[0.12]"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            cluster.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {clusterPhotos.length > 0 && (
                      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-0.5">
                        {clusterPhotos.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onSelectPhoto(p)}
                            className="h-[74px] w-[56px] shrink-0 overflow-hidden rounded-[12px] border border-white/[0.08] transition active:scale-95"
                          >
                            <img
                              src={p.src}
                              alt={p.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* =========================================================
          SUB-TAB 2: CREATE & EDIT IMAGES (gemini-nano-banana-3)
         ========================================================= */}
      {subTab === 'create' && (
        <div className="space-y-4">
          <section className="rounded-[22px] border border-white/[0.08] bg-[#101012] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-white">Image Darkroom</h2>
              <div className="flex rounded-full border border-white/[0.08] bg-black p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setImageMode('create')}
                  className={`rounded-full px-3 py-1 font-medium transition ${
                    imageMode === 'create' ? 'bg-white text-black' : 'text-[#8E8E93]'
                  }`}
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('edit')}
                  className={`rounded-full px-3 py-1 font-medium transition ${
                    imageMode === 'edit' ? 'bg-white text-black' : 'text-[#8E8E93]'
                  }`}
                >
                  Edit Photo
                </button>
              </div>
            </div>

            {imageMode === 'edit' && (
              <div className="mt-3.5">
                <p className="mb-2 text-[12px] text-[#8E8E93]">
                  Choose a Photon memory to reimagine
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {photos.slice(0, 14).map((p) => {
                    const selected = editSourcePhoto?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setEditSourcePhoto(p)}
                        className={`relative h-[68px] w-[52px] shrink-0 overflow-hidden rounded-[12px] transition active:scale-95 ${
                          selected ? 'opacity-100' : 'opacity-65 hover:opacity-90'
                        }`}
                        style={
                          selected
                            ? {
                                border: `2px solid ${p.accentColor}`,
                                boxShadow: `0 0 12px ${hexToRgba(p.accentColor, 0.6)}`,
                              }
                            : { border: '1px solid rgba(255,255,255,0.08)' }
                        }
                      >
                        <img
                          src={p.src}
                          alt={p.title}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <textarea
              rows={3}
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder={
                imageMode === 'create'
                  ? 'Describe a moody editorial photograph (e.g., "Warm amber silhouette standing beside a rain-streaked window at dusk, Leica 50mm")'
                  : 'Describe your edit (e.g., "Shift lighting into deep cobalt twilight with soft volumetric haze")'
              }
              className="mt-3.5 w-full resize-none rounded-2xl border border-white/[0.08] bg-black/80 px-3.5 py-3 text-[13px] text-white outline-none placeholder:text-[#636369] focus:border-white/25"
            />

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['3:4', '1:1', '16:9'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium tabular-nums transition ${
                      aspectRatio === ratio
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/[0.07] bg-black/50 text-[#8E8E93]'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(['1K', '2K'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setImageSize(sz)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium tabular-nums transition ${
                      imageSize === sz
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/[0.07] bg-black/50 text-[#8E8E93]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunImageGeneration}
              disabled={isGeneratingImage || !imagePrompt.trim()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-[13px] font-semibold text-black transition active:scale-[0.98] hover:bg-white/90 disabled:opacity-45"
            >
              {isGeneratingImage ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Developing with Nano Banana 3...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  <span>{imageMode === 'create' ? 'Generate Photograph' : 'Apply Edit'}</span>
                </>
              )}
            </button>

            {imageError && (
              <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[12px] leading-relaxed text-amber-200">
                {imageError}
              </div>
            )}
          </section>

          {generatedResultUrl && (
            <section className="rounded-[24px] border border-white/[0.08] bg-[#101012] p-4">
              <div
                className="overflow-hidden rounded-[20px] bg-black"
                style={{
                  boxShadow: `0 0 36px ${hexToRgba(generatedAccent, 0.35)}`,
                }}
              >
                <img
                  src={generatedResultUrl}
                  alt={generatedTitle || 'Generated memory'}
                  className="w-full object-cover"
                />
              </div>

              <input
                type="text"
                value={generatedTitle}
                onChange={(e) => setGeneratedTitle(e.target.value)}
                placeholder="Name this memory..."
                className="font-editorial mt-3.5 w-full rounded-xl border border-white/[0.08] bg-black/70 px-3 py-2 text-center text-[20px] text-white outline-none"
              />

              <button
                type="button"
                onClick={handleSaveGeneratedToGallery}
                className="mt-3 w-full rounded-xl bg-white py-2.5 text-[13px] font-semibold text-black transition active:scale-[0.98]"
              >
                Save to Photon Gallery
              </button>
            </section>
          )}
        </div>
      )}

      {/* =========================================================
          SUB-TAB 3: MULTI-TURN GEMINI CURATOR CHAT
         ========================================================= */}
      {subTab === 'chat' && (
        <section className="flex h-[calc(100dvh-238px)] min-h-[400px] flex-col rounded-[22px] border border-white/[0.08] bg-[#0D0D0F]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-white">Photon Curator</h2>
              <p className="text-[11px] text-[#8E8E93]">
                Editorial sequencing, titles & lighting notes
              </p>
            </div>
            {chatMessages.length > 0 && (
              <button
                type="button"
                onClick={() => onUpdateChatMessages([])}
                className="text-[11px] text-[#7C7C82] hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Scrollable Message Thread */}
          <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {chatMessages.length === 0 ? (
              <div className="flex h-full flex-col justify-center space-y-4 py-4">
                <div className="text-center">
                  <p className="font-editorial text-[22px] text-white">Ask your visual curator</p>
                  <p className="mt-1 text-[12px] text-[#8E8E93]">
                    Brainstorm monograph titles, mood palettes, or photo stories.
                  </p>
                </div>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => handleSendChat(starter)}
                      className="block w-full rounded-2xl border border-white/[0.08] bg-[#161619] px-3.5 py-2.5 text-left text-[12px] text-[#D1D1D6] transition hover:border-white/20 hover:bg-[#1E1E22]"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-white text-black font-medium'
                        : 'border border-white/[0.07] bg-[#18181B] text-[#E5E5EA]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {isSendingChat && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#18181B] px-3.5 py-2.5 text-[12px] text-[#8E8E93]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Curating a response...</span>
                </div>
              </div>
            )}

            {chatError && (
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-200">
                {chatError}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2 border-t border-white/[0.06] p-2.5"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about your memories..."
              className="flex-1 rounded-full border border-white/[0.08] bg-black px-4 py-2 text-[13px] text-white outline-none placeholder:text-[#636369] focus:border-white/25"
            />
            <button
              type="submit"
              disabled={isSendingChat || !chatInput.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition active:scale-95 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.4]" />
            </button>
          </form>
        </section>
      )}
    </main>
  );
};
