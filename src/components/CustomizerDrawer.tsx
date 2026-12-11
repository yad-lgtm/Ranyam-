import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Cloud, Copy, LogIn, LogOut, RotateCcw, X } from 'lucide-react';
import {
  AnniversaryConfig,
  DEFAULT_CONFIG,
  MESSAGE_PRESETS,
  QUOTE_PRESETS,
  buildGiftShareUrl,
} from '../data/anniversaryContent';

interface CustomizerDrawerProps {
  isOpen: boolean;
  config: AnniversaryConfig;
  user: User | null;
  cloudId: string | null;
  isSavingCloud: boolean;
  cloudStatusMessage: string | null;
  onChange: (next: AnniversaryConfig) => void;
  onClose: () => void;
  onPreviewUnlocked: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveToCloud: () => Promise<string | null>;
}

export const CustomizerDrawer: React.FC<CustomizerDrawerProps> = ({
  isOpen,
  config,
  user,
  cloudId,
  isSavingCloud,
  cloudStatusMessage,
  onChange,
  onClose,
  onPreviewUnlocked,
  onSignIn,
  onSignOut,
  onSaveToCloud,
}) => {
  const [linkCopied, setLinkCopied] = useState(false);
  const [messageCopied, setMessageCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyShareLink = async () => {
    let targetCloudId = cloudId;
    if (user) {
      const savedId = await onSaveToCloud();
      if (savedId) {
        targetCloudId = savedId;
      }
    }
    const shareUrl = buildGiftShareUrl(config, targetCloudId);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleCopyMessageOnly = async () => {
    const text = `Dear ${config.recipientName},\n\n${config.message}\n\n${config.senderName}\n\n“${config.quote}” — ${config.quoteAuthor}`;
    try {
      await navigator.clipboard.writeText(text);
      setMessageCopied(true);
      window.setTimeout(() => setMessageCopied(false), 2400);
    } catch {
      setMessageCopied(false);
    }
  };

  const handleResetDefaults = () => {
    onChange(DEFAULT_CONFIG);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-white/15 bg-[#191416]/90 backdrop-blur-2xl text-[#F5EFE6] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/12 px-6 py-5">
          <div>
            <h2 id="customizer-title" className="font-serif text-2xl font-medium text-[#FAF4EC]">
              Personalize Your Keepsake
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              Tailor the names, message, romantic quote, and December 13 unlock time.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization panel"
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.05] text-stone-200 transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <div className="border border-white/15 bg-white/[0.04] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] uppercase text-stone-300">
                  <Cloud className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                  <span>Firebase Cloud Keepsake</span>
                </div>
                {user ? (
                  <p className="mt-1 text-xs text-stone-400">
                    Signed in as <span className="text-stone-200">{user.email || user.displayName}</span>
                    {cloudId ? ' · Synced' : ' · Not yet saved'}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-stone-400">
                    Sign in with Google to save in Firestore and generate a short share link.
                  </p>
                )}
              </div>

              {user ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSavingCloud}
                    onClick={() => void onSaveToCloud()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#9F1239] px-3.5 py-1.5 text-xs font-medium text-[#FAF4EC] transition-colors hover:bg-[#BE185D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isSavingCloud ? 'Saving...' : cloudId ? 'Update Cloud' : 'Save to Cloud'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    aria-label="Sign out"
                    className="inline-flex min-h-[36px] items-center gap-1 border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs text-stone-300 hover:border-white/30 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex min-h-[36px] items-center gap-2 border border-white/20 bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-[#FAF4EC] transition-colors hover:border-white/40 hover:bg-white/[0.14] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>

            {cloudStatusMessage && (
              <p className="mt-2.5 text-xs text-rose-200" role="status">
                {cloudStatusMessage}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium tracking-[0.12em] uppercase text-stone-300">
                Her Name / Endearment
              </span>
              <input
                type="text"
                maxLength={80}
                value={config.recipientName}
                onChange={(e) => onChange({ ...config, recipientName: e.target.value })}
                placeholder="My Love"
                className="mt-2 w-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-[#FAF4EC] placeholder:text-stone-400 focus:border-rose-300 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium tracking-[0.12em] uppercase text-stone-300">
                Your Signature
              </span>
              <input
                type="text"
                maxLength={80}
                value={config.senderName}
                onChange={(e) => onChange({ ...config, senderName: e.target.value })}
                placeholder="Yours, always"
                className="mt-2 w-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-[#FAF4EC] placeholder:text-stone-400 focus:border-rose-300 focus:outline-none"
              />
            </label>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="unlock-at-input"
                className="text-xs font-medium tracking-[0.12em] uppercase text-stone-300"
              >
                Unlock Date & Time
              </label>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onChange({ ...config, unlockAt: '2026-12-13T00:00' })}
                  className="text-stone-300 underline underline-offset-4 hover:text-rose-200 cursor-pointer"
                >
                  Dec 13 · 12:00 AM
                </button>
                <span aria-hidden="true" className="text-stone-500">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, unlockAt: '2026-12-13T09:00' })}
                  className="text-stone-300 underline underline-offset-4 hover:text-rose-200 cursor-pointer"
                >
                  Dec 13 · 9:00 AM
                </button>
              </div>
            </div>
            <input
              id="unlock-at-input"
              type="datetime-local"
              value={config.unlockAt}
              onChange={(e) => onChange({ ...config, unlockAt: e.target.value })}
              className="mt-2 w-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-[#FAF4EC] tabular-lining focus:border-rose-300 focus:outline-none [color-scheme:dark]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-[0.12em] uppercase text-stone-300">
                Sweet Message Presets
              </span>
              <button
                type="button"
                onClick={handleCopyMessageOnly}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 hover:underline cursor-pointer"
              >
                {messageCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {MESSAGE_PRESETS.map((preset) => {
                const isSelected = config.message.trim() === preset.body.trim();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChange({ ...config, message: preset.body })}
                    className={`border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-rose-300/70 bg-[#9F1239]/25 text-[#FAF4EC]'
                        : 'border-white/15 bg-white/[0.04] text-stone-300 hover:border-white/30'
                    }`}
                  >
                    <div className="text-xs font-semibold">{preset.label}</div>
                    <div className="mt-0.5 text-[11px] text-stone-400">{preset.tone}</div>
                  </button>
                );
              })}
            </div>

            <label className="mt-3 block">
              <span className="sr-only">Custom sweet message</span>
              <textarea
                rows={7}
                maxLength={4000}
                value={config.message}
                onChange={(e) => onChange({ ...config, message: e.target.value })}
                className="w-full border border-white/15 bg-white/[0.06] px-3.5 py-3 text-sm leading-relaxed text-[#FAF4EC] focus:border-rose-300 focus:outline-none"
              />
            </label>
          </div>

          <div>
            <span className="text-xs font-medium tracking-[0.12em] uppercase text-stone-300">
              Romantic Quote
            </span>
            <div className="mt-2.5 space-y-2">
              {QUOTE_PRESETS.map((q) => {
                const isSelected = config.quote.trim() === q.text.trim();
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onChange({ ...config, quote: q.text, quoteAuthor: q.author })}
                    className={`block w-full border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-rose-300/70 bg-[#9F1239]/25 text-[#FAF4EC]'
                        : 'border-white/15 bg-white/[0.04] text-stone-300 hover:border-white/30'
                    }`}
                  >
                    <p className="font-serif text-base italic leading-snug">“{q.text}”</p>
                    <p className="mt-1 text-[11px] tracking-[0.12em] uppercase text-stone-400">
                      — {q.author}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3">
              <textarea
                rows={2}
                maxLength={500}
                value={config.quote}
                onChange={(e) => onChange({ ...config, quote: e.target.value })}
                placeholder="Write a custom romantic quote"
                className="w-full border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-[#FAF4EC] placeholder:text-stone-400 focus:border-rose-300 focus:outline-none"
              />
              <input
                type="text"
                maxLength={100}
                value={config.quoteAuthor}
                onChange={(e) => onChange({ ...config, quoteAuthor: e.target.value })}
                placeholder="Quote author"
                className="w-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-sm text-[#FAF4EC] placeholder:text-stone-400 focus:border-rose-300 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 bg-black/25 px-6 py-4">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-[#FAF4EC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onPreviewUnlocked();
                onClose();
              }}
              className="inline-flex min-h-[40px] items-center border border-white/18 bg-white/[0.06] px-4 py-2 text-xs font-medium text-[#FAF4EC] transition-colors hover:border-white/35 hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Preview Opened Site
            </button>
            <button
              type="button"
              disabled={isSavingCloud}
              onClick={() => void handleCopyShareLink()}
              className="inline-flex min-h-[40px] items-center gap-2 bg-[#9F1239] px-4 py-2 text-xs font-medium text-[#FAF4EC] transition-colors hover:bg-[#BE185D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Gift Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Gift Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
