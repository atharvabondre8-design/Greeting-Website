import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase';
import {
  createInitialCelebrationPayload,
  hydrateLegacyPayload
} from './data/initialData';
import { BUILT_IN_THEMES, hexToRgba, isSafeMediaUrl } from './data/themes';
import { OCCASION_PRESETS, applyOccasionPreset } from './data/occasions';
import {
  CelebrationPayload,
  CelebrationRecord,
  OccasionId,
  SavedThemeRecord,
  SectionConfig,
  ThemeConfig
} from './types';
import {
  ensureUserProfile,
  listUserCelebrations,
  createCelebration,
  saveCelebrationDraft,
  publishCelebration,
  deleteUserCelebration,
  loadPublicCelebration,
  listSavedThemes,
  saveUserTheme,
  deleteUserTheme
} from './services/celebrationService';

import { CursorHearts } from './components/CursorHearts';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LoveStoryTimeline } from './components/LoveStoryTimeline';
import { PhotoGallery } from './components/PhotoGallery';
import { ReasonsILoveYou } from './components/ReasonsILoveYou';
import { HeartfeltLetter } from './components/HeartfeltLetter';
import { RelationshipCountdown } from './components/RelationshipCountdown';
import { MemoryWall } from './components/MemoryWall';
import { FutureDreams } from './components/FutureDreams';
import { LoveMeter } from './components/LoveMeter';
import { SurpriseModal } from './components/SurpriseModal';
import { MusicPlayer } from './components/MusicPlayer';
import { FinalSection } from './components/FinalSection';
import { CustomSectionRenderer } from './components/CustomSectionRenderer';
import { OwnerStudioModal, StudioTabId } from './components/OwnerStudioModal';
import { PublishModal } from './components/PublishModal';
import { AuthModal } from './components/AuthModal';
import { OwnerDashboard } from './components/OwnerDashboard';

const LOCAL_SCRATCH_KEY = 'celebrate_studio_draft_v2';

function parsePublicIdFromLocation(): string | null {
  const pathMatch = window.location.pathname.match(/^\/celebrate\/([a-zA-Z0-9_-]+)/);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1];
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('storyId') || params.get('story') || null;
}

const SECTION_ANCHOR_MAP: Record<string, string> = {
  hero: '#hero',
  story: '#story',
  gallery: '#gallery',
  reasons: '#reasons',
  letter: '#letter',
  countdown: '#countdown',
  memories: '#memories',
  dreams: '#dreams',
  surprise: '#surprise',
  final: '#final',
  lovemeter: '#meter'
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  declare props: Readonly<{ children: React.ReactNode }>;
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.'
    };
  }

  componentDidCatch(error: Error) {
    console.error('Celebration Builder boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#150819] text-rose-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-white/10 border border-white/15 p-8 text-center space-y-4">
            <h1 className="font-serif-romantic text-2xl font-bold text-white">
              Something went wrong
            </h1>
            <p className="text-xs text-rose-200/80 break-words">
              Please refresh the page to continue. If you were saving to the cloud, make sure you are signed in with a verified account.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function CelebrationBuilderApp() {
  const [publicLinkId] = useState<string | null>(() => parsePublicIdFromLocation());

  // Firebase Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // User Cloud Collections
  const [celebrations, setCelebrations] = useState<CelebrationRecord[]>([]);
  const [savedThemes, setSavedThemes] = useState<SavedThemeRecord[]>([]);
  const [activeCelebrationId, setActiveCelebrationId] = useState<string | null>(publicLinkId);
  const [publicOwnerId, setPublicOwnerId] = useState<string | null>(null);
  const [publicNotFound, setPublicNotFound] = useState(false);
  const [isLoadingPublic, setIsLoadingPublic] = useState<boolean>(Boolean(publicLinkId));

  // Mode Flags
  const [isViewMode, setIsViewMode] = useState<boolean>(Boolean(publicLinkId));
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);

  // Main Celebration Payload State
  const [payload, setPayload] = useState<CelebrationPayload>(() => {
    if (publicLinkId) {
      return createInitialCelebrationPayload();
    }
    try {
      const saved = localStorage.getItem(LOCAL_SCRATCH_KEY);
      if (saved) {
        return hydrateLegacyPayload(JSON.parse(saved));
      }
    } catch {
      // Ignore corrupt local scratch cache
    }
    return createInitialCelebrationPayload();
  });

  // UI & Modal States
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTabId>('occasion');
  const [studioCustomSectionId, setStudioCustomSectionId] = useState<string | null>(null);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Track last synced payload JSON to prevent redundant Firestore writes
  const lastSyncedJsonRef = useRef<string>('');
  const skipNextAutoSaveRef = useRef<boolean>(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const isVerifiedUser = Boolean(currentUser && currentUser.emailVerified);
  const isOwner = Boolean(
    isVerifiedUser &&
      (publicOwnerId === currentUser?.uid ||
        celebrations.some((c) => c.id === activeCelebrationId) ||
        !publicLinkId)
  );

  // 1. Load Public Celebration when visiting /celebrate/:id or ?storyId=...
  useEffect(() => {
    if (!publicLinkId) return;
    let active = true;
    setIsLoadingPublic(true);
    setPublicNotFound(false);

    loadPublicCelebration(publicLinkId)
      .then((res) => {
        if (!active) return;
        if (res) {
          skipNextAutoSaveRef.current = true;
          lastSyncedJsonRef.current = JSON.stringify(res.payload);
          setPayload(res.payload);
          setPublicOwnerId(res.ownerId || null);
          setActiveCelebrationId(publicLinkId);
          setShareUrl(`${window.location.origin}/celebrate/${publicLinkId}`);
          setIsViewMode(true);
        } else {
          setPublicNotFound(true);
        }
      })
      .catch((err) => {
        console.error('Error loading public celebration:', err);
        if (active) setPublicNotFound(true);
      })
      .finally(() => {
        if (active) setIsLoadingPublic(false);
      });

    return () => {
      active = false;
    };
  }, [publicLinkId]);

  // 2. Listen to Firebase Authentication State
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);

      if (!user || !user.emailVerified) {
        setCelebrations([]);
        setSavedThemes([]);
        return;
      }

      try {
        await ensureUserProfile(user);
        const [userList, themesList] = await Promise.all([
          listUserCelebrations(user.uid),
          listSavedThemes(user.uid)
        ]);
        setCelebrations(userList);
        setSavedThemes(themesList);

        // If on builder workspace (not viewing a public link), load user's latest celebration
        if (!publicLinkId) {
          if (userList.length > 0) {
            const first = userList[0];
            skipNextAutoSaveRef.current = true;
            lastSyncedJsonRef.current = JSON.stringify(first.draftData);
            setPayload(first.draftData);
            setActiveCelebrationId(first.id);
            if (first.isPublished) {
              setShareUrl(`${window.location.origin}/celebrate/${first.publishedId || first.id}`);
            }
          } else {
            // Persist current scratch payload as user's first cloud celebration
            const created = await createCelebration(user.uid, payload);
            skipNextAutoSaveRef.current = true;
            lastSyncedJsonRef.current = JSON.stringify(created.draftData);
            setCelebrations([created]);
            setActiveCelebrationId(created.id);
            setLastSavedTime(
              new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            );
          }
        }
      } catch (err) {
        console.error('Failed loading user cloud workspace:', err);
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicLinkId]);

  // 3. Local scratch backup (edit mode only)
  useEffect(() => {
    if (!isViewMode && !publicLinkId) {
      try {
        localStorage.setItem(LOCAL_SCRATCH_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [payload, isViewMode, publicLinkId]);

  // 4. Debounced Firestore Auto-Save (only when verified & editing)
  useEffect(() => {
    if (!authReady || !isVerifiedUser || !currentUser || isViewMode || !activeCelebrationId) {
      return;
    }

    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    const serialized = JSON.stringify(payload);
    if (serialized === lastSyncedJsonRef.current) {
      return;
    }

    const timer = setTimeout(async () => {
      setIsAutoSaving(true);
      try {
        await saveCelebrationDraft(activeCelebrationId, currentUser.uid, payload);
        lastSyncedJsonRef.current = serialized;
        setCelebrations((prev) =>
          prev.map((c) =>
            c.id === activeCelebrationId
              ? {
                  ...c,
                  title: payload.settings.heroTitle || payload.settings.occasionName,
                  occasionType: payload.settings.occasionName,
                  draftData: payload
                }
              : c
          )
        );
        setLastSavedTime(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      } catch (err) {
        console.warn('Auto-save failed:', err);
      } finally {
        setIsAutoSaving(false);
      }
    }, 2600);

    return () => clearTimeout(timer);
  }, [payload, authReady, isVerifiedUser, currentUser, isViewMode, activeCelebrationId]);

  // 5. Update document title dynamically
  useEffect(() => {
    const title = payload.settings.heroTitle || payload.settings.occasionName || 'Celebration Studio';
    const recipient = payload.settings.recipientName;
    document.title = recipient ? `${title} — ${recipient}` : title;
  }, [payload.settings.heroTitle, payload.settings.occasionName, payload.settings.recipientName]);

  // 6. Owner Toolbar Auto-Hide on Scroll
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);
  useEffect(() => {
    if (isViewMode && !isPreviewMode) return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 20) {
        setIsToolbarVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsToolbarVisible(false);
      } else if (currentScrollY < lastScrollY) {
        setIsToolbarVisible(true);
      }
      lastScrollY = currentScrollY;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 15) setIsToolbarVisible(true);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [isViewMode, isPreviewMode]);

  // Handlers
  const handleSaveDraft = async () => {
    if (!isVerifiedUser || !currentUser) {
      setIsAuthModalOpen(true);
      showToast('Sign in to save your celebration draft to the cloud.');
      return;
    }

    setIsAutoSaving(true);
    try {
      if (!activeCelebrationId) {
        const created = await createCelebration(currentUser.uid, payload);
        setActiveCelebrationId(created.id);
        setCelebrations((prev) => [created, ...prev]);
        lastSyncedJsonRef.current = JSON.stringify(payload);
      } else {
        await saveCelebrationDraft(activeCelebrationId, currentUser.uid, payload);
        lastSyncedJsonRef.current = JSON.stringify(payload);
        setCelebrations((prev) =>
          prev.map((c) =>
            c.id === activeCelebrationId
              ? {
                  ...c,
                  title: payload.settings.heroTitle || payload.settings.occasionName,
                  occasionType: payload.settings.occasionName,
                  draftData: payload
                }
              : c
          )
        );
      }
      setLastSavedTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      showToast('Draft saved to cloud!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handlePublishWebsite = async () => {
    if (!isVerifiedUser || !currentUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in first to publish your public celebration link.');
      return;
    }

    setIsPublishing(true);
    try {
      let targetId = activeCelebrationId;
      if (!targetId) {
        const created = await createCelebration(currentUser.uid, payload);
        targetId = created.id;
        setActiveCelebrationId(targetId);
        setCelebrations((prev) => [created, ...prev]);
      }

      const result = await publishCelebration(targetId, currentUser.uid, payload);
      lastSyncedJsonRef.current = JSON.stringify(payload);
      setShareUrl(result.shareUrl);
      setCelebrations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                isPublished: true,
                publishedId: result.celebrationId,
                title: payload.settings.heroTitle || payload.settings.occasionName,
                occasionType: payload.settings.occasionName,
                draftData: payload
              }
            : c
        )
      );
      setIsPublishModalOpen(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not publish website.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCreateNewCelebration = async (
    occasionId: OccasionId,
    customOccasionName: string,
    recipientName: string,
    senderName: string,
    celebrationDate: string
  ) => {
    const base = createInitialCelebrationPayload();
    const preset = OCCASION_PRESETS.find((p) => p.id === occasionId);
    const updatedSettings = applyOccasionPreset(
      {
        ...base.settings,
        recipientName,
        partnerName: recipientName,
        senderName,
        yourName: senderName,
        celebrationDate,
        relationshipStartDate: `${celebrationDate}T00:00:00`
      },
      occasionId,
      customOccasionName
    );
    const suggestedTheme =
      BUILT_IN_THEMES.find((t) => t.id === preset?.defaultThemeId) || base.theme;

    const newPayload: CelebrationPayload = {
      ...base,
      settings: updatedSettings,
      theme: suggestedTheme
    };

    if (isVerifiedUser && currentUser) {
      const created = await createCelebration(currentUser.uid, newPayload);
      skipNextAutoSaveRef.current = true;
      lastSyncedJsonRef.current = JSON.stringify(created.draftData);
      setCelebrations((prev) => [created, ...prev]);
      setActiveCelebrationId(created.id);
      setPayload(created.draftData);
      setShareUrl('');
      showToast(`Created "${updatedSettings.occasionName}" celebration!`);
    } else {
      setPayload(newPayload);
      setActiveCelebrationId(null);
      setShareUrl('');
      showToast(`Started "${updatedSettings.occasionName}" draft. Sign in to save to cloud.`);
    }
  };

  const handleDuplicateCelebration = async (record: CelebrationRecord) => {
    if (!isVerifiedUser || !currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const copyPayload: CelebrationPayload = {
      ...record.draftData,
      settings: {
        ...record.draftData.settings,
        heroTitle: `${record.draftData.settings.heroTitle} (Copy)`
      }
    };
    const created = await createCelebration(currentUser.uid, copyPayload);
    setCelebrations((prev) => [created, ...prev]);
    setActiveCelebrationId(created.id);
    setPayload(created.draftData);
    showToast('Celebration duplicated!');
  };

  const handleDeleteCelebration = async (celebrationId: string) => {
    if (!isVerifiedUser) return;
    await deleteUserCelebration(celebrationId);
    const remaining = celebrations.filter((c) => c.id !== celebrationId);
    setCelebrations(remaining);
    if (activeCelebrationId === celebrationId && remaining.length > 0) {
      skipNextAutoSaveRef.current = true;
      lastSyncedJsonRef.current = JSON.stringify(remaining[0].draftData);
      setActiveCelebrationId(remaining[0].id);
      setPayload(remaining[0].draftData);
    }
    showToast('Celebration deleted.');
  };

  const handleSaveUserTheme = async (themeToSave: ThemeConfig) => {
    if (!isVerifiedUser || !currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const record = await saveUserTheme(currentUser.uid, themeToSave);
    setSavedThemes((prev) => [record, ...prev]);
    showToast(`Saved "${record.name}" to your themes!`);
  };

  const handleDeleteUserTheme = async (themeId: string) => {
    if (!isVerifiedUser || !currentUser) return;
    await deleteUserTheme(currentUser.uid, themeId);
    setSavedThemes((prev) => prev.filter((t) => t.id !== themeId));
  };

  const handleJumpToSection = (sectionId: string) => {
    const sec = payload.sections.find((s) => s.id === sectionId);
    const selector =
      sec?.type === 'custom'
        ? `#section-${sec.id}`
        : SECTION_ANCHOR_MAP[sec?.type || sectionId] || `#${sectionId}`;
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCelebrations([]);
    setSavedThemes([]);
    setActiveCelebrationId(null);
    showToast('Signed out.');
  };

  const handleTogglePreview = () => {
    if (isPreviewMode) {
      setIsPreviewMode(false);
      setIsViewMode(false);
    } else {
      setIsPreviewMode(true);
      setIsViewMode(true);
    }
  };

  // Build dynamic CSS variables from active ThemeConfig
  const { theme, settings, sections, music } = payload;
  const cardBgAlpha =
    theme.cardStyle === 'solid'
      ? Math.max(theme.cardOpacity, 0.88)
      : theme.cardStyle === 'outline'
      ? 0.04
      : theme.cardOpacity;

  const themeCssVars = {
    '--cel-text': theme.textColor,
    '--cel-muted': theme.mutedTextColor,
    '--cel-accent': theme.accentColor,
    '--cel-accent-2': theme.secondaryAccentColor,
    '--cel-btn-from': theme.buttonBgColor,
    '--cel-btn-to': theme.buttonBgToColor || theme.accentColor,
    '--cel-btn-text': theme.buttonTextColor,
    '--cel-btn-radius':
      theme.buttonStyle === 'pill' ? '9999px' : theme.buttonStyle === 'rounded' ? '14px' : '4px',
    '--cel-card-bg': hexToRgba(theme.cardBgColor, cardBgAlpha),
    '--cel-card-border': hexToRgba(theme.cardBorderColor, theme.isLight ? 0.45 : 0.25),
    '--cel-card-radius': `${theme.borderRadius}px`,
    '--cel-font-display': `'${theme.displayFont}', 'Great Vibes', cursive`,
    '--cel-font-serif': `'${theme.serifFont}', 'Playfair Display', Georgia, serif`,
    '--cel-font-body': `'${theme.bodyFont}', 'Plus Jakarta Sans', system-ui, sans-serif`,
    color: theme.textColor,
    fontFamily: `'${theme.bodyFont}', 'Plus Jakarta Sans', system-ui, sans-serif`
  } as React.CSSProperties;

  const backgroundStyle: React.CSSProperties =
    theme.backgroundType === 'solid'
      ? { backgroundColor: theme.backgroundColor }
      : {
          backgroundImage: `linear-gradient(${theme.gradientAngle}deg, ${theme.gradientFrom}, ${theme.gradientVia}, ${theme.gradientTo})`
        };

  // Loading or Not Found Public Link screen
  if (isLoadingPublic) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ ...themeCssVars, ...backgroundStyle }}
      >
        <div className="glass-card p-8 text-center space-y-3 max-w-sm w-full">
          <div className="w-10 h-10 mx-auto rounded-full border-2 border-amber-300 border-t-transparent animate-spin" />
          <p className="font-serif-romantic text-xl font-bold">Loading Celebration...</p>
        </div>
      </div>
    );
  }

  if (publicNotFound) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ ...themeCssVars, ...backgroundStyle }}
      >
        <div className="glass-card p-8 sm:p-10 text-center space-y-4 max-w-md w-full">
          <h1 className="font-cursive text-5xl font-bold">Celebration Not Found</h1>
          <p className="text-sm font-sans-modern" style={{ color: theme.mutedTextColor }}>
            This celebration link may have been removed or is not published yet.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 cel-btn-primary text-sm font-semibold shadow-lg"
          >
            Create Your Own Celebration
          </a>
        </div>
      </div>
    );
  }

  const enabledSections = sections.filter((s) => s.enabled);
  const firstPostHero = enabledSections.find((s) => s.type !== 'hero');
  const heroNextHref = firstPostHero
    ? firstPostHero.type === 'custom'
      ? `#section-${firstPostHero.id}`
      : SECTION_ANCHOR_MAP[firstPostHero.type] || '#story'
    : '#story';

  const effectiveViewMode = isViewMode;

  return (
    <div
      className={`min-h-screen relative selection:bg-rose-500 selection:text-white ${
        !effectiveViewMode || isPreviewMode ? 'pt-[52px]' : ''
      }`}
      style={themeCssVars}
    >
      {/* Fixed Dynamic Theme Background Layer */}
      <div
        className={`fixed inset-0 -z-20 ${
          theme.backgroundType === 'gradient' ? 'bg-romantic-gradient' : ''
        }`}
        style={backgroundStyle}
      />
      {theme.backgroundType === 'image' &&
        theme.backgroundImageUrl &&
        isSafeMediaUrl(theme.backgroundImageUrl) && (
          <img
            src={theme.backgroundImageUrl}
            alt="Celebration background"
            className="fixed inset-0 -z-20 w-full h-full object-cover"
          />
        )}
      {theme.backgroundType === 'video' &&
        theme.backgroundVideoUrl &&
        isSafeMediaUrl(theme.backgroundVideoUrl) && (
          <video
            src={theme.backgroundVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="fixed inset-0 -z-20 w-full h-full object-cover"
          />
        )}
      {(theme.backgroundType === 'image' || theme.backgroundType === 'video') && (
        <div
          className="fixed inset-0 -z-10 pointer-events-none"
          style={{
            backgroundColor: theme.isLight ? '#ffffff' : '#09040e',
            opacity: theme.backgroundOverlayOpacity
          }}
        />
      )}

      {/* Preloader */}
      <LoadingScreen
        recipientName={settings.recipientName}
        occasionName={settings.occasionName}
      />

      {/* Ambient Particle Engine */}
      <CursorHearts
        particleEffect={theme.particleEffect}
        cursorTrailEnabled={theme.cursorTrailEnabled}
        accentColor={theme.accentColor}
        secondaryColor={theme.secondaryAccentColor}
      />

      {/* Owner Top Toolbar (Hidden completely in Visitor View Mode) */}
      {(!effectiveViewMode || isPreviewMode) && (
        <OwnerDashboard
          userEmail={currentUser?.email}
          isSignedIn={isVerifiedUser}
          activeOccasion={settings.occasionName}
          isViewMode={effectiveViewMode}
          isPreviewMode={isPreviewMode}
          lastSavedTime={lastSavedTime}
          isAutoSaving={isAutoSaving}
          isVisible={isToolbarVisible}
          onToggleViewMode={() => {
            setIsViewMode(!isViewMode);
            setIsPreviewMode(false);
          }}
          onTogglePreviewMode={handleTogglePreview}
          onOpenSettings={() => {
            setStudioTab('occasion');
            setIsStudioOpen(true);
          }}
          onOpenCelebrations={() => {
            setStudioTab('celebrations');
            setIsStudioOpen(true);
          }}
          onSaveDraft={handleSaveDraft}
          onPublish={handlePublishWebsite}
          onShareLink={() => {
            if (shareUrl) {
              setIsPublishModalOpen(true);
            } else {
              handlePublishWebsite();
            }
          }}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {/* Navigation Header */}
      <Navbar
        recipientName={settings.recipientName}
        occasionName={settings.occasionName}
        sections={sections}
        theme={theme}
        musicEnabled={music.enabled}
        onOpenSettings={() => {
          setStudioTab('occasion');
          setIsStudioOpen(true);
        }}
        isPlayingMusic={isPlayingMusic}
        onToggleMusic={() => setIsPlayingMusic(!isPlayingMusic)}
        isViewMode={effectiveViewMode && !isPreviewMode}
        isOwner={isOwner}
        onOpenShareModal={() => {
          if (shareUrl) {
            setIsPublishModalOpen(true);
          } else {
            handlePublishWebsite();
          }
        }}
        onToggleViewMode={() => {
          setIsViewMode(false);
          setIsPreviewMode(false);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        isToolbarVisible={isToolbarVisible && (!effectiveViewMode || isPreviewMode)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full glass-modal text-white text-xs font-semibold shadow-2xl border border-amber-300/40">
          {toastMessage}
        </div>
      )}

      {/* Dynamic Ordered Sections */}
      <main>
        {enabledSections.map((sec: SectionConfig) => {
          switch (sec.type) {
            case 'hero':
              return (
                <Hero
                  key={sec.id}
                  settings={settings}
                  theme={theme}
                  nextSectionHref={heroNextHref}
                />
              );

            case 'story':
              return (
                <LoveStoryTimeline
                  key={sec.id}
                  timeline={payload.timeline}
                  settings={settings}
                  theme={theme}
                  onUpdateTimeline={(updated) =>
                    setPayload((prev) => ({ ...prev, timeline: updated }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'gallery':
              return (
                <PhotoGallery
                  key={sec.id}
                  gallery={payload.gallery}
                  settings={settings}
                  theme={theme}
                  onUpdateGallery={(updated) =>
                    setPayload((prev) => ({ ...prev, gallery: updated }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'reasons':
              return (
                <ReasonsILoveYou
                  key={sec.id}
                  reasons={payload.reasons}
                  settings={settings}
                  theme={theme}
                  onUpdateReasons={(updated) =>
                    setPayload((prev) => ({ ...prev, reasons: updated }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'letter':
              return (
                <HeartfeltLetter
                  key={sec.id}
                  settings={settings}
                  theme={theme}
                  onUpdateLetter={(heading, greeting, body, signature) =>
                    setPayload((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        letterHeading: heading,
                        letterGreeting: greeting,
                        letterBody: body,
                        letterSignature: signature
                      }
                    }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'countdown':
              return (
                <RelationshipCountdown
                  key={sec.id}
                  settings={settings}
                  theme={theme}
                  onUpdateDate={(newDate, mode) =>
                    setPayload((prev) => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        celebrationDate: newDate,
                        relationshipStartDate: `${newDate}T00:00:00`,
                        countdownMode: mode
                      }
                    }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'memories':
              return (
                <MemoryWall
                  key={sec.id}
                  memories={payload.memories}
                  settings={settings}
                  theme={theme}
                  onUpdateMemories={(updated) =>
                    setPayload((prev) => ({ ...prev, memories: updated }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'dreams':
              return (
                <FutureDreams
                  key={sec.id}
                  dreams={payload.dreams}
                  settings={settings}
                  theme={theme}
                  onUpdateDreams={(updated) =>
                    setPayload((prev) => ({ ...prev, dreams: updated }))
                  }
                  isViewMode={effectiveViewMode}
                />
              );

            case 'lovemeter':
              return <LoveMeter key={sec.id} theme={theme} />;

            case 'surprise':
              return <SurpriseModal key={sec.id} settings={settings} theme={theme} />;

            case 'final':
              return <FinalSection key={sec.id} settings={settings} theme={theme} />;

            case 'custom': {
              const custom = payload.customSections.find(
                (c) => c.id === (sec.customSectionId || sec.id)
              );
              if (!custom) return null;
              return (
                <CustomSectionRenderer
                  key={sec.id}
                  section={custom}
                  theme={theme}
                  isViewMode={effectiveViewMode}
                  onEdit={(target) => {
                    setStudioCustomSectionId(target.id);
                    setStudioTab('custom-sections');
                    setIsStudioOpen(true);
                  }}
                  onDelete={(targetId) =>
                    setPayload((prev) => ({
                      ...prev,
                      customSections: prev.customSections.filter((c) => c.id !== targetId),
                      sections: prev.sections.filter(
                        (s) => s.customSectionId !== targetId && s.id !== targetId
                      )
                    }))
                  }
                />
              );
            }

            default:
              return null;
          }
        })}
      </main>

      {/* Music Player */}
      {music.enabled && (
        <MusicPlayer
          music={music}
          theme={theme}
          isPlaying={isPlayingMusic}
          onTogglePlay={() => setIsPlayingMusic(!isPlayingMusic)}
          onUpdateMusic={(nextMusic) =>
            setPayload((prev) => ({ ...prev, music: nextMusic }))
          }
          isViewMode={effectiveViewMode}
        />
      )}

      {/* Owner Studio Modal */}
      <OwnerStudioModal
        isOpen={isStudioOpen}
        initialTab={studioTab}
        initialCustomSectionId={studioCustomSectionId}
        onClose={() => setIsStudioOpen(false)}
        payload={payload}
        onChangePayload={setPayload}
        celebrations={celebrations}
        activeCelebrationId={activeCelebrationId}
        savedThemes={savedThemes}
        isSignedIn={isVerifiedUser}
        isSaving={isAutoSaving}
        isPublishing={isPublishing}
        onSelectCelebration={(rec) => {
          skipNextAutoSaveRef.current = true;
          lastSyncedJsonRef.current = JSON.stringify(rec.draftData);
          setActiveCelebrationId(rec.id);
          setPayload(rec.draftData);
          setShareUrl(
            rec.isPublished
              ? `${window.location.origin}/celebrate/${rec.publishedId || rec.id}`
              : ''
          );
          setIsStudioOpen(false);
          showToast(`Switched to "${rec.title}"`);
        }}
        onCreateNewCelebration={handleCreateNewCelebration}
        onDuplicateCelebration={handleDuplicateCelebration}
        onDeleteCelebration={handleDeleteCelebration}
        onSaveAsMyTheme={handleSaveUserTheme}
        onDeleteSavedTheme={handleDeleteUserTheme}
        onPreview={() => {
          setIsStudioOpen(false);
          setIsPreviewMode(true);
          setIsViewMode(true);
        }}
        onSaveDraft={handleSaveDraft}
        onPublish={async () => {
          setIsStudioOpen(false);
          await handlePublishWebsite();
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onJumpToSection={handleJumpToSection}
      />

      {/* Publish & Share Modal */}
      <PublishModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        shareUrl={
          shareUrl || `${window.location.origin}/celebrate/${activeCelebrationId || 'draft'}`
        }
        recipientName={settings.recipientName}
        occasionName={settings.occasionName}
      />

      {/* Firebase Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={() => showToast('Signed in! Cloud sync enabled.')}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <CelebrationBuilderApp />
    </AppErrorBoundary>
  );
}
