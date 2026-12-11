import { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { SlidersHorizontal } from 'lucide-react';
import {
  AnniversaryConfig,
  STORAGE_KEY,
  formatUnlockDisplay,
  getCountdownState,
  loadInitialConfig,
  parseLocalDateTime,
} from './data/anniversaryContent';
import { auth, googleProvider } from './firebase';
import {
  fetchKeepsakeById,
  fetchLatestUserKeepsake,
  saveKeepsakeToCloud,
} from './services/keepsakeService';
import { CountdownGate } from './components/CountdownGate';
import { UnlockedLetter } from './components/UnlockedLetter';
import { CustomizerDrawer } from './components/CustomizerDrawer';

export default function App() {
  const [{ config: initialConfig, isGiftMode, cloudId: initialCloudId }] = useState(() =>
    loadInitialConfig(),
  );
  const [config, setConfig] = useState<AnniversaryConfig>(initialConfig);
  const [cloudId, setCloudId] = useState<string | null>(initialCloudId);
  const [now, setNow] = useState<Date>(() => new Date());
  const [previewUnlocked, setPreviewUnlocked] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingCloudDoc, setLoadingCloudDoc] = useState<boolean>(Boolean(initialCloudId));
  const [cloudNotFound, setCloudNotFound] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [cloudStatusMessage, setCloudStatusMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!initialCloudId) return;
    let active = true;
    setLoadingCloudDoc(true);
    fetchKeepsakeById(initialCloudId)
      .then((record) => {
        if (!active) return;
        if (record) {
          setConfig(record.config);
          setCloudId(record.id);
          setCloudNotFound(false);
        } else {
          setCloudNotFound(true);
        }
      })
      .catch((err) => {
        if (active) setAsyncError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (active) setLoadingCloudDoc(false);
      });
    return () => {
      active = false;
    };
  }, [initialCloudId]);

  useEffect(() => {
    if (!authReady || !user || initialCloudId || isGiftMode) return;
    let active = true;
    fetchLatestUserKeepsake(user.uid)
      .then((record) => {
        if (!active || !record) return;
        setConfig(record.config);
        setCloudId(record.id);
      })
      .catch((err) => {
        if (active) setAsyncError(err instanceof Error ? err : new Error(String(err)));
      });
    return () => {
      active = false;
    };
  }, [authReady, user, initialCloudId, isGiftMode]);

  useEffect(() => {
    if (isGiftMode) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config, isGiftMode]);

  useEffect(() => {
    if (!customizerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCustomizerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizerOpen]);

  const handleSignIn = async () => {
    setCloudStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setCloudStatusMessage('Signed in. You can now save your keepsake to Firebase.');
    } catch (error) {
      setCloudStatusMessage(
        error instanceof Error ? error.message : 'Google sign-in was cancelled or blocked.',
      );
    }
  };

  const handleSignOut = async () => {
    setCloudStatusMessage(null);
    await signOut(auth);
  };

  const handleSaveToCloud = async (): Promise<string | null> => {
    if (!user) {
      setCloudStatusMessage('Please sign in with Google first to save to Firebase.');
      return null;
    }
    setIsSavingCloud(true);
    setCloudStatusMessage(null);
    try {
      const saved = await saveKeepsakeToCloud(user.uid, cloudId, config);
      setCloudId(saved.id);
      setConfig(saved.config);
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('id', saved.id);
      window.history.replaceState({}, '', nextUrl.toString());
      setCloudStatusMessage('Saved to Firebase Firestore.');
      return saved.id;
    } catch (error) {
      setAsyncError(error instanceof Error ? error : new Error(String(error)));
      return null;
    } finally {
      setIsSavingCloud(false);
    }
  };

  const targetDate = useMemo(() => parseLocalDateTime(config.unlockAt), [config.unlockAt]);
  const countdown = useMemo(() => getCountdownState(targetDate, now), [targetDate, now]);

  const isSiteOpened = countdown.isUnlocked || (!isGiftMode && previewUnlocked);
  const isPreviewOnly = !countdown.isUnlocked && !isGiftMode && previewUnlocked;

  return (
    <div className="min-h-screen text-[#F5EFE6] flex flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-white/12 bg-[#161113]/72 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-8 px-6 py-4 md:px-10">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-2xl font-medium tracking-tight text-[#F7F1E9] whitespace-nowrap shrink-0"
          >
            One Month of Us
          </a>

          <div className="hidden md:flex items-center gap-4 text-xs tracking-[0.14em] uppercase text-stone-300/80 whitespace-nowrap">
            <span>{formatUnlockDisplay(targetDate)}</span>
            <span aria-hidden="true">·</span>
            <span>{countdown.isUnlocked ? 'Opened' : 'Countdown Active'}</span>
          </div>

          {!isGiftMode ? (
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 border border-white/18 bg-white/[0.06] backdrop-blur-md px-4 py-2 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-white/35 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customize</span>
              </button>
            </div>
          ) : (
            <div className="text-xs tracking-[0.14em] uppercase text-stone-300/80 whitespace-nowrap shrink-0">
              For {config.recipientName || 'You'}
            </div>
          )}
        </div>
      </header>

      <div id="top" className="flex-1">
        {loadingCloudDoc ? (
          <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-6 py-16">
            <div className="glass-surface px-8 py-6 text-center">
              <p className="font-serif text-2xl italic text-[#FAF4EC]">Opening your keepsake…</p>
              <p className="mt-2 text-xs tracking-[0.14em] uppercase text-stone-400">
                Loading December 13 timer
              </p>
            </div>
          </div>
        ) : cloudNotFound ? (
          <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-6 py-16">
            <div className="glass-surface max-w-md p-8 text-center">
              <h1 className="font-serif text-3xl font-medium text-[#FAF4EC]">
                Keepsake not found
              </h1>
              <p className="mt-3 text-sm text-stone-300">
                This keepsake link may be incomplete or was removed by its creator.
              </p>
            </div>
          </div>
        ) : isSiteOpened ? (
          <UnlockedLetter
            config={config}
            targetDate={targetDate}
            isPreviewMode={isPreviewOnly}
            isGiftMode={isGiftMode}
            onExitPreview={() => setPreviewUnlocked(false)}
            onOpenCustomizer={() => setCustomizerOpen(true)}
          />
        ) : (
          <CountdownGate
            config={config}
            countdown={countdown}
            targetDate={targetDate}
            isGiftMode={isGiftMode}
            onOpenCustomizer={() => setCustomizerOpen(true)}
            onPreviewUnlocked={() => setPreviewUnlocked(true)}
          />
        )}
      </div>

      <footer className="no-print border-t border-white/12 bg-[#161113]/55 backdrop-blur-md py-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-stone-400 md:px-10">
          <span>One Month Anniversary Keepsake · December 13, 2026</span>
          {!isGiftMode && (
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="text-stone-300 underline underline-offset-4 hover:text-rose-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit message, quote, or share link
            </button>
          )}
        </div>
      </footer>

      {!isGiftMode && (
        <CustomizerDrawer
          isOpen={customizerOpen}
          config={config}
          user={user}
          cloudId={cloudId}
          isSavingCloud={isSavingCloud}
          cloudStatusMessage={cloudStatusMessage}
          onChange={setConfig}
          onClose={() => setCustomizerOpen(false)}
          onPreviewUnlocked={() => setPreviewUnlocked(true)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSaveToCloud={handleSaveToCloud}
        />
      )}
    </div>
  );
}
