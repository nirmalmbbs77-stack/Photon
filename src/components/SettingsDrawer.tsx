import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, ImagePlus, RotateCcw, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  creatorHandle: string;
  onChangeCreatorHandle: (handle: string) => void;
  ambientGlowEnabled: boolean;
  onToggleAmbientGlow: () => void;
  onQuickUploadJump: () => void;
  onResetSampleData: () => void;
  photoCount: number;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  creatorHandle,
  onChangeCreatorHandle,
  ambientGlowEnabled,
  onToggleAmbientGlow,
  onQuickUploadJump,
  onResetSampleData,
  photoCount,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showMobileInstallGuide, setShowMobileInstallGuide] = useState(false);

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
            className="relative z-10 max-h-[84dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] border-t border-white/[0.1] bg-[#121214]/95 px-5 pb-8 pt-3 backdrop-blur-2xl"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-white">
                  Settings
                </h2>
                <p className="text-[12px] text-[#8E8E93] tabular-nums">
                  Photon Journal · {photoCount} stored locally
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.15]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {/* Quick Photo Upload CTA */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onQuickUploadJump();
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3.5 text-left text-black transition active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <ImagePlus className="h-5 w-5" />
                  <div>
                    <p className="text-[14px] font-semibold">Upload Photos to Photon</p>
                    <p className="text-[11px] text-black/65">
                      Add memories with auto-extracted ambient glow
                    </p>
                  </div>
                </div>
              </button>

              {/* Install App (PWA for Android / iOS Home Screen) */}
              {!isInstalled && (
                <div className="rounded-2xl border border-white/[0.08] bg-black/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white">
                        <Smartphone className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-white">Install Photon App</p>
                        <p className="text-[11px] text-[#8E8E93]">
                          Full-screen standalone app on Android & iOS
                        </p>
                      </div>
                    </div>

                    {isInstallable ? (
                      <button
                        type="button"
                        onClick={install}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-black active:scale-95"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Install</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowMobileInstallGuide((v) => !v)}
                        className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white"
                      >
                        {showMobileInstallGuide ? 'Hide' : 'How to Install'}
                      </button>
                    )}
                  </div>

                  {showMobileInstallGuide && (
                    <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#161619] p-3 text-[12px] leading-relaxed text-[#D1D1D6]">
                      {isIOS ? (
                        <p>
                          Tap the <strong>Share</strong> icon in Safari, then choose{' '}
                          <strong>Add to Home Screen</strong> to launch Photon full-screen like a
                          native app.
                        </p>
                      ) : (
                        <p>
                          In Chrome on Android, open the browser menu (<strong>⋮</strong>) and tap{' '}
                          <strong>Install app</strong> or <strong>Add to Home screen</strong> for
                          instant standalone installation without an APK sideload.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Creator Handle */}
              <div className="rounded-2xl border border-white/[0.08] bg-black/60 p-4">
                <label
                  htmlFor="creator-handle"
                  className="block text-[12px] font-medium text-[#8E8E93]"
                >
                  Creator Attribution Handle
                </label>
                <input
                  id="creator-handle"
                  type="text"
                  value={creatorHandle}
                  onChange={(e) => onChangeCreatorHandle(e.target.value)}
                  placeholder="@photon.studio"
                  className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[#161619] px-3 py-2 text-[14px] text-white outline-none focus:border-white/25"
                />
              </div>

              {/* Ambient Glow Toggle */}
              <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-black/60 px-4 py-3.5">
                <div>
                  <p className="text-[14px] font-medium text-white">Dynamic Ambient Glow</p>
                  <p className="text-[11px] text-[#8E8E93]">
                    Extract dominant color for radial light & rings
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ambientGlowEnabled}
                  onClick={onToggleAmbientGlow}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    ambientGlowEnabled ? 'bg-amber-500' : 'bg-[#2C2C30]'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      ambientGlowEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Reset Sample Data */}
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-black/40 py-3 text-[13px] font-medium text-[#8E8E93] transition hover:border-white/20 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Curated Sample Dataset</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
