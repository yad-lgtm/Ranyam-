import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  sanitizeConfigForFirestore,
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
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingCloudDoc, setLoadingCloudDoc] = useState<boolean>(Boolean(initialCloudId));
  const [cloudNotFound, setCloudNotFound] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [cloudStatusMessage, setCloudStatusMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const hasEditedLocallyRef = useRef(false);
  const lastSavedPayloadRef = useRef<string | null>(null);
  const configRef = useRef(config);
  configRef.current = config;
  const cloudIdRef = useRef(cloudId);
  cloudIdRef.current = cloudId;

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

  const persistConfigToCloud = useCallback(
    async (targetUser: User, targetConfig: AnniversaryConfig, targetCloudId: string | null) => {
      const sanitized = sanitizeConfigForFirestore(targetConfig);
      const serialized = JSON.stringify(sanitized);

      if (targetCloudId && lastSavedPayloadRef.current === serialized) {
        setHasUnsavedChanges(false);
        return targetCloudId;
      }

      setIsSavingCloud(true);
      setCloudStatusMessage(null);
      try {
        const saved = await saveKeepsakeToCloud(targetUser.uid, targetCloudId, targetConfig);
        lastSavedPayloadRef.current = JSON.stringify(sanitizeConfigForFirestore(saved.config));
        setCloudId(saved.id);
        cloudIdRef.current = saved.id;
        setHasUnsavedChanges(false);

        const nextUrl = new URL(window.location.href);
        if (nextUrl.searchParams.get('id') !== saved.id) {
          nextUrl.searchParams.set('id', saved.id);
          window.history.replaceState({}, '', nextUrl.toString());
        }
        setCloudStatusMessage('Saved to Firebase.');
        return saved.id;
      } catch (error) {
        setCloudStatusMessage(
          'Could not save to Firebase right now. Please check your connection and try again.',
        );
        console.error(error);
        return null;
      } finally {
        setIsSavingCloud(false);
      }
    },
    [],
  );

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
          lastSavedPayloadRef.current = JSON.stringify(sanitizeConfigForFirestore(record.config));
          setHasUnsavedChanges(false);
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
        if (!active) return;
        if (record) {
          if (hasEditedLocallyRef.current) {
            setCloudId(record.id);
            cloudIdRef.current = record.id;
            void persistConfigToCloud(user, configRef.current, record.id);
          } else {
            setConfig(record.config);
            setCloudId(record.id);
            lastSavedPayloadRef.current = JSON.stringify(sanitizeConfigForFirestore(record.config));
            setHasUnsavedChanges(false);
          }
        } else if (hasEditedLocallyRef.current) {
          void persistConfigToCloud(user, configRef.current, null);
        }
      })
      .catch((err) => {
        if (active) setAsyncError(err instanceof Error ? err : new Error(String(err)));
      });
    return () => {
      active = false;
    };
  }, [authReady, user, initialCloudId, isGiftMode, persistConfigToCloud]);

  useEffect(() => {
    if (isGiftMode) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config, isGiftMode]);

  useEffect(() => {
    if (!user || isGiftMode || !hasUnsavedChanges) return;
    const timeoutId = window.setTimeout(() => {
      void persistConfigToCloud(user, configRef.current, cloudIdRef.current);
    }, 1200);
    return () => window.clearTimeout(timeoutId);
  }, [user, isGiftMode, hasUnsavedChanges, config, persistConfigToCloud]);

  useEffect(() => {
    if (!customizerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (user && hasUnsavedChanges) {
          void persistConfigToCloud(user, configRef.current, cloudIdRef.current);
        }
        setCustomizerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizerOpen, user, hasUnsavedChanges, persistConfigToCloud]);

  const handleConfigChange = useCallback((next: AnniversaryConfig) => {
    hasEditedLocallyRef.current = true;
    setHasUnsavedChanges(true);
    setConfig(next);
  }, []);

  const handleSignIn = async (): Promise<User | null> => {
    setCloudStatusMessage(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      setUser(credential.user);
      setCloudStatusMessage('Signed in to Firebase.');
      return credential.user;
    } catch (error) {
      setCloudStatusMessage(
        error instanceof Error ? error.message : 'Google sign-in was cancelled or blocked.',
      );
      return null;
    }
  };

  const handleSignOut = async () => {
    setCloudStatusMessage(null);
    await signOut(auth);
  };

  const handleSaveToCloud = async (): Promise<string | null> => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) return null;
    }
    return persistConfigToCloud(activeUser, configRef.current, cloudIdRef.current);
  };

  const handleCloseCustomizer = () => {
    if (user && hasUnsavedChanges) {
      void persistConfigToCloud(user, configRef.current, cloudIdRef.current);
    }
    setCustomizerOpen(false);
  };

  const targetDate = useMemo(() => parseLocalDateTime(config.unlockAt), [config.unlockAt]);
  const countdown = useMemo(() => getCountdownState(targetDate, now), [targetDate, now]);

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
        ) : countdown.isUnlocked ? (
          <UnlockedLetter config={config} targetDate={targetDate} />
        ) : (
          <CountdownGate
            config={config}
            countdown={countdown}
            targetDate={targetDate}
            isGiftMode={isGiftMode}
            onOpenCustomizer={() => setCustomizerOpen(true)}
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
          hasUnsavedChanges={hasUnsavedChanges}
          cloudStatusMessage={cloudStatusMessage}
          onChange={handleConfigChange}
          onClose={handleCloseCustomizer}
          onSignIn={async () => {
            await handleSignIn();
          }}
          onSignOut={handleSignOut}
          onSaveToCloud={handleSaveToCloud}
        />
      )}
    </div>
  );
}
