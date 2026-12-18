import React, { useState, useEffect } from 'react';
import {
  CelebrationPayload,
  CelebrationRecord,
  CelebrationSettings,
  CustomSection,
  OccasionId,
  SavedThemeRecord,
  SectionConfig,
  ThemeConfig
} from '../types';
import { OCCASION_PRESETS, applyOccasionPreset } from '../data/occasions';
import { BUILT_IN_THEMES } from '../data/themes';
import { ThemeStudioPanel } from './ThemeStudioPanel';
import { SectionManagerPanel } from './SectionManagerPanel';
import { CustomSectionBuilderPanel } from './CustomSectionBuilderPanel';
import { uploadCloudMedia } from '../services/mediaService';
import {
  X,
  Sparkles,
  Calendar,
  User,
  Palette,
  Layers,
  Images,
  Music,
  BookOpen,
  Mail,
  PlusCircle,
  Eye,
  Save,
  Send,
  FolderHeart,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Upload,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export type StudioTabId =
  | 'celebrations'
  | 'occasion'
  | 'general'
  | 'themes'
  | 'sections'
  | 'gallery'
  | 'music'
  | 'story'
  | 'letter'
  | 'custom-sections';

interface OwnerStudioModalProps {
  isOpen: boolean;
  initialTab?: StudioTabId;
  initialCustomSectionId?: string | null;
  onClose: () => void;
  payload: CelebrationPayload;
  onChangePayload: (updater: (prev: CelebrationPayload) => CelebrationPayload) => void;
  celebrations: CelebrationRecord[];
  activeCelebrationId: string | null;
  savedThemes: SavedThemeRecord[];
  isSignedIn: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  onSelectCelebration: (record: CelebrationRecord) => void;
  onCreateNewCelebration: (
    occasionId: OccasionId,
    customOccasionName: string,
    recipientName: string,
    senderName: string,
    celebrationDate: string
  ) => Promise<void>;
  onDuplicateCelebration: (record: CelebrationRecord) => Promise<void>;
  onDeleteCelebration: (celebrationId: string) => Promise<void>;
  onSaveAsMyTheme: (theme: ThemeConfig) => Promise<void>;
  onDeleteSavedTheme: (themeId: string) => Promise<void>;
  onPreview: () => void;
  onSaveDraft: () => Promise<void>;
  onPublish: () => Promise<void>;
  onOpenAuth: () => void;
  onJumpToSection: (sectionId: string) => void;
}

const TABS: { id: StudioTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'celebrations', label: 'My Celebrations', icon: <FolderHeart className="w-4 h-4" /> },
  { id: 'occasion', label: 'Occasion Settings', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'general', label: 'General Info', icon: <User className="w-4 h-4" /> },
  { id: 'themes', label: 'Theme Studio', icon: <Palette className="w-4 h-4" /> },
  { id: 'sections', label: 'Manage Sections', icon: <Layers className="w-4 h-4" /> },
  { id: 'gallery', label: 'Photo Gallery', icon: <Images className="w-4 h-4" /> },
  { id: 'music', label: 'Music Manager', icon: <Music className="w-4 h-4" /> },
  { id: 'story', label: 'Story & Memories', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'letter', label: 'Personal Letter', icon: <Mail className="w-4 h-4" /> },
  { id: 'custom-sections', label: 'Custom Sections', icon: <PlusCircle className="w-4 h-4" /> }
];

export const OwnerStudioModal: React.FC<OwnerStudioModalProps> = ({
  isOpen,
  initialTab = 'occasion',
  initialCustomSectionId = null,
  onClose,
  payload,
  onChangePayload,
  celebrations,
  activeCelebrationId,
  savedThemes,
  isSignedIn,
  isSaving,
  isPublishing,
  onSelectCelebration,
  onCreateNewCelebration,
  onDuplicateCelebration,
  onDeleteCelebration,
  onSaveAsMyTheme,
  onDeleteSavedTheme,
  onPreview,
  onSaveDraft,
  onPublish,
  onOpenAuth,
  onJumpToSection
}) => {
  const [activeTab, setActiveTab] = useState<StudioTabId>(initialTab);
  const [editingCustomId, setEditingCustomId] = useState<string | null>(initialCustomSectionId);

  // Create New Celebration Wizard state
  const [showNewWizard, setShowNewWizard] = useState(false);
  const [newOccasionId, setNewOccasionId] = useState<OccasionId>('birthday');
  const [newCustomOccasion, setNewCustomOccasion] = useState('');
  const [newRecipient, setNewRecipient] = useState('');
  const [newSender, setNewSender] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Media upload states
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isUploadingMusic, setIsUploadingMusic] = useState(false);
  const [studioStatus, setStudioStatus] = useState<string | null>(null);
  const [customOccasionInput, setCustomOccasionInput] = useState(payload.settings.occasionName);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setEditingCustomId(initialCustomSectionId);
      setCustomOccasionInput(payload.settings.occasionName);
    }
  }, [isOpen, initialTab, initialCustomSectionId, payload.settings.occasionName]);

  if (!isOpen) return null;

  const { settings, theme, sections, gallery, music, timeline, reasons, memories, dreams, customSections } = payload;

  const updateSettings = (patch: Partial<CelebrationSettings>) => {
    onChangePayload((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        partnerName: patch.recipientName ?? prev.settings.recipientName,
        yourName: patch.senderName ?? prev.settings.senderName,
        relationshipStartDate: patch.celebrationDate
          ? `${patch.celebrationDate}T00:00:00`
          : prev.settings.relationshipStartDate
      }
    }));
  };

  const handleSelectOccasion = (occasionId: OccasionId, applyPresetText: boolean) => {
    const preset = OCCASION_PRESETS.find((p) => p.id === occasionId);
    const label =
      occasionId === 'custom' && customOccasionInput.trim()
        ? customOccasionInput.trim()
        : preset?.name || 'Special Celebration';

    onChangePayload((prev) => {
      const nextSettings = applyPresetText
        ? applyOccasionPreset(prev.settings, occasionId, label)
        : {
            ...prev.settings,
            occasionId,
            occasionName: label,
            countdownMode: preset?.countdownMode || prev.settings.countdownMode
          };

      const suggestedTheme = applyPresetText
        ? BUILT_IN_THEMES.find((t) => t.id === preset?.defaultThemeId) || prev.theme
        : prev.theme;

      return {
        ...prev,
        settings: nextSettings,
        theme: suggestedTheme
      };
    });
    setStudioStatus(`Occasion updated to "${label}"`);
    setTimeout(() => setStudioStatus(null), 2500);
  };

  const handleCreateCelebrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingNew(true);
    try {
      await onCreateNewCelebration(
        newOccasionId,
        newCustomOccasion,
        newRecipient || 'Someone Special',
        newSender || 'With Love',
        newDate
      );
      setShowNewWizard(false);
      setNewRecipient('');
      setNewCustomOccasion('');
      setActiveTab('occasion');
    } finally {
      setIsCreatingNew(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file, i) => {
          const url = await uploadCloudMedia(file, 'images');
          return {
            id: `g_${Date.now()}_${i}`,
            url,
            caption: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
            date: new Date().toLocaleDateString()
          };
        })
      );
      onChangePayload((prev) => ({
        ...prev,
        gallery: [...uploaded, ...prev.gallery]
      }));
      setStudioStatus(`Uploaded ${uploaded.length} photo(s) to gallery.`);
    } catch (err) {
      setStudioStatus(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleMusicUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'audio' | 'art'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingMusic(true);
    try {
      const url = await uploadCloudMedia(file, kind === 'audio' ? 'audio' : 'images');
      onChangePayload((prev) => ({
        ...prev,
        music:
          kind === 'audio'
            ? {
                ...prev.music,
                customSongUrl: url,
                customSongTitle: file.name.replace(/\.[^.]+$/, '')
              }
            : {
                ...prev.music,
                customAlbumArt: url
              }
      }));
      setStudioStatus(kind === 'audio' ? 'Song uploaded!' : 'Album artwork uploaded!');
    } catch (err) {
      setStudioStatus(err instanceof Error ? err.message : 'Music upload failed');
    } finally {
      setIsUploadingMusic(false);
    }
  };

  const handleEditSectionFromManager = (sec: SectionConfig) => {
    if (sec.type === 'custom' && sec.customSectionId) {
      setEditingCustomId(sec.customSectionId);
      setActiveTab('custom-sections');
      return;
    }
    const routeMap: Record<string, StudioTabId> = {
      hero: 'occasion',
      story: 'story',
      gallery: 'gallery',
      reasons: 'story',
      letter: 'letter',
      countdown: 'general',
      memories: 'story',
      dreams: 'story',
      surprise: 'occasion',
      final: 'occasion'
    };
    setActiveTab(routeMap[sec.type] || 'general');
  };

  const handleAddCustomSection = (sec: CustomSection) => {
    onChangePayload((prev) => ({
      ...prev,
      customSections: [...prev.customSections, sec],
      sections: [
        ...prev.sections.slice(0, Math.max(prev.sections.length - 1, 0)),
        {
          id: sec.id,
          type: 'custom',
          label: sec.heading,
          enabled: true,
          customSectionId: sec.id
        },
        ...prev.sections.slice(Math.max(prev.sections.length - 1, 0))
      ]
    }));
  };

  const handleUpdateCustomSection = (sec: CustomSection) => {
    onChangePayload((prev) => ({
      ...prev,
      customSections: prev.customSections.map((c) => (c.id === sec.id ? sec : c)),
      sections: prev.sections.map((s) =>
        s.customSectionId === sec.id ? { ...s, label: sec.heading } : s
      )
    }));
  };

  const handleDeleteCustomSection = (sectionId: string) => {
    onChangePayload((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((c) => c.id !== sectionId),
      sections: prev.sections.filter(
        (s) => s.customSectionId !== sectionId && s.id !== sectionId
      )
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-xl">
      <div className="glass-modal w-full max-w-6xl h-[92vh] rounded-3xl border border-white/15 shadow-2xl text-rose-100 flex flex-col overflow-hidden">
        {/* Top Studio Bar */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0 bg-black/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 via-rose-500 to-pink-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif-romantic text-lg sm:text-xl font-bold text-white truncate">
                Celebration Studio
              </h2>
              <p className="text-[11px] text-rose-200/75 truncate">
                {settings.occasionName} · For {settings.recipientName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {studioStatus && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {studioStatus}
              </span>
            )}
            {!isSignedIn && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-semibold hover:bg-amber-400/30"
              >
                Sign In to Sync Cloud
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-rose-200 hover:text-white"
              aria-label="Close Studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Sidebar + Content */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Category Sidebar */}
          <aside className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-black/20 p-2.5 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'custom-sections') setEditingCustomId(null);
                }}
                className={`px-3 py-2.5 rounded-xl text-xs font-sans-modern font-semibold flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-all text-left ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-rose-500/30 to-amber-500/20 border border-amber-300/40 text-white shadow'
                    : 'text-rose-200/75 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <span className={activeTab === tab.id ? 'text-amber-300' : 'text-rose-300/70'}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            ))}
          </aside>

          {/* Main Scrollable Editor Area */}
          <main className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
            {/* 1. MY CELEBRATIONS */}
            {activeTab === 'celebrations' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif-romantic text-2xl font-bold text-white">
                      My Celebration Websites
                    </h3>
                    <p className="text-xs text-rose-200/75">
                      Create separate personalized websites for birthdays, anniversaries, graduations, or anyone special.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewWizard(!showNewWizard)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Your Celebration</span>
                  </button>
                </div>

                {!isSignedIn && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-amber-200">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Sign in to store multiple celebrations in the cloud and publish shareable links.</span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                    >
                      Sign In / Create Account
                    </button>
                  </div>
                )}

                {showNewWizard && (
                  <form
                    onSubmit={handleCreateCelebrationSubmit}
                    className="p-5 rounded-2xl bg-black/35 border border-amber-300/30 space-y-4"
                  >
                    <h4 className="font-serif-romantic text-lg font-bold text-amber-200">
                      New Celebration Setup
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-rose-200 font-semibold block mb-1">
                          Select Occasion
                        </label>
                        <select
                          value={newOccasionId}
                          onChange={(e) => setNewOccasionId(e.target.value as OccasionId)}
                          className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                        >
                          {OCCASION_PRESETS.map((p) => (
                            <option key={p.id} value={p.id} className="bg-slate-900">
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {newOccasionId === 'custom' && (
                        <div>
                          <label className="text-xs text-rose-200 font-semibold block mb-1">
                            Custom Occasion Name
                          </label>
                          <input
                            type="text"
                            value={newCustomOccasion}
                            onChange={(e) => setNewCustomOccasion(e.target.value)}
                            placeholder="e.g. Graduation Day"
                            required
                            className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      )}
                      <div>
                        <label className="text-xs text-rose-200 font-semibold block mb-1">
                          Recipient Name
                        </label>
                        <input
                          type="text"
                          value={newRecipient}
                          onChange={(e) => setNewRecipient(e.target.value)}
                          placeholder="Who is this for?"
                          required
                          className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-rose-200 font-semibold block mb-1">
                          Your Name (Sender)
                        </label>
                        <input
                          type="text"
                          value={newSender}
                          onChange={(e) => setNewSender(e.target.value)}
                          placeholder="Your name"
                          className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-rose-200 font-semibold block mb-1">
                          Celebration Date
                        </label>
                        <input
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewWizard(false)}
                        className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isCreatingNew}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-xs font-bold text-white"
                      >
                        {isCreatingNew ? 'Creating...' : 'Create Website'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {celebrations.length === 0 ? (
                    <div className="col-span-full p-6 rounded-2xl bg-black/25 border border-white/10 text-center text-xs text-rose-200/75">
                      {isSignedIn
                        ? 'Your current draft will appear here as soon as you save or create a celebration.'
                        : 'You are currently editing a local workspace draft. Sign in anytime to save and manage multiple celebrations.'}
                    </div>
                  ) : (
                    celebrations.map((rec) => {
                      const isActive = rec.id === activeCelebrationId;
                      const pubUrl = `${window.location.origin}/celebrate/${rec.publishedId || rec.id}`;
                      return (
                        <div
                          key={rec.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isActive
                              ? 'bg-rose-500/15 border-amber-300/60'
                              : 'bg-black/30 border-white/10'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] uppercase tracking-wider font-semibold text-amber-300">
                                {rec.occasionType || rec.draftData.settings.occasionName}
                              </span>
                              {rec.isPublished && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-semibold">
                                  Published
                                </span>
                              )}
                            </div>
                            <h4 className="font-serif-romantic text-lg font-bold text-white truncate">
                              {rec.title || rec.draftData.settings.heroTitle}
                            </h4>
                            <p className="text-xs text-rose-200/70">
                              For {rec.draftData.settings.recipientName}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                            <button
                              type="button"
                              onClick={() => onSelectCelebration(rec)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                                isActive
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-white/10 hover:bg-white/20 text-white'
                              }`}
                            >
                              {isActive ? 'Currently Editing' : 'Open Editor'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateCelebration(rec)}
                              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-rose-200"
                              title="Duplicate"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            {rec.isPublished && (
                              <a
                                href={pubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300"
                                title="Open Public URL"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {celebrations.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onDeleteCelebration(rec.id)}
                                className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 ml-auto"
                                title="Delete Celebration"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* 2. OCCASION SETTINGS */}
            {activeTab === 'occasion' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-serif-romantic text-2xl font-bold text-white">
                    Create Your Celebration — Occasion & Headlines
                  </h3>
                  <p className="text-xs text-rose-200/75">
                    Pick any occasion below to tailor greetings, themes, and messaging, or customize every word freely.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {OCCASION_PRESETS.map((preset) => {
                    const selected = settings.occasionId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectOccasion(preset.id, true)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selected
                            ? 'bg-rose-500/20 border-amber-300 shadow'
                            : 'bg-black/30 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">{preset.name}</p>
                        <p className="text-[11px] text-rose-200/65 line-clamp-2 mt-0.5">
                          {preset.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/25 p-4 rounded-2xl border border-white/10">
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Occasion Display Name
                    </label>
                    <input
                      type="text"
                      value={settings.occasionName}
                      onChange={(e) => {
                        setCustomOccasionInput(e.target.value);
                        updateSettings({ occasionName: e.target.value });
                      }}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Hero Badge Label
                    </label>
                    <input
                      type="text"
                      value={settings.heroBadgeText}
                      onChange={(e) => updateSettings({ heroBadgeText: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Celebration Title (Hero Heading)
                    </label>
                    <input
                      type="text"
                      value={settings.heroTitle}
                      onChange={(e) => updateSettings({ heroTitle: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Personal Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={settings.heroSubheading}
                      onChange={(e) => updateSettings({ heroSubheading: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Introductory Message
                    </label>
                    <textarea
                      rows={2}
                      value={settings.introMessage}
                      onChange={(e) => updateSettings({ introMessage: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Hero Button Text
                    </label>
                    <input
                      type="text"
                      value={settings.heroCtaLabel}
                      onChange={(e) => updateSettings({ heroCtaLabel: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Surprise Button Text
                    </label>
                    <input
                      type="text"
                      value={settings.surpriseButtonText}
                      onChange={(e) => updateSettings({ surpriseButtonText: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Surprise Headline
                    </label>
                    <input
                      type="text"
                      value={settings.surpriseHeadline}
                      onChange={(e) => updateSettings({ surpriseHeadline: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Final Footer Headline
                    </label>
                    <input
                      type="text"
                      value={settings.finalHeadline}
                      onChange={(e) => updateSettings({ finalHeadline: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Final Closing Quote
                    </label>
                    <input
                      type="text"
                      value={settings.finalQuote}
                      onChange={(e) => updateSettings({ finalQuote: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. GENERAL INFORMATION */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-serif-romantic text-2xl font-bold text-white">
                    General Information & Dates
                  </h3>
                  <p className="text-xs text-rose-200/75">
                    Personalize names and choose whether your timer counts up from a special date or down to an upcoming milestone.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/25 p-5 rounded-2xl border border-white/10">
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Recipient’s Name
                    </label>
                    <input
                      type="text"
                      value={settings.recipientName}
                      onChange={(e) => updateSettings({ recipientName: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Sender’s Name (Your Name)
                    </label>
                    <input
                      type="text"
                      value={settings.senderName}
                      onChange={(e) => updateSettings({ senderName: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Celebration / Milestone Date
                    </label>
                    <input
                      type="date"
                      value={settings.celebrationDate}
                      onChange={(e) => updateSettings({ celebrationDate: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Timer Mode
                    </label>
                    <select
                      value={settings.countdownMode}
                      onChange={(e) =>
                        updateSettings({ countdownMode: e.target.value as 'since' | 'until' })
                      }
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="since" className="bg-slate-900">
                        Count Up — Time Since This Date
                      </option>
                      <option value="until" className="bg-slate-900">
                        Count Down — Days Until Celebration
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 4. THEME STUDIO */}
            {activeTab === 'themes' && (
              <ThemeStudioPanel
                theme={theme}
                savedThemes={savedThemes}
                isSignedIn={isSignedIn}
                onChangeTheme={(next) =>
                  onChangePayload((prev) => ({ ...prev, theme: next }))
                }
                onSaveAsMyTheme={onSaveAsMyTheme}
                onDeleteSavedTheme={onDeleteSavedTheme}
              />
            )}

            {/* 5. MANAGE SECTIONS */}
            {activeTab === 'sections' && (
              <SectionManagerPanel
                sections={sections}
                onChangeSections={(next) =>
                  onChangePayload((prev) => ({ ...prev, sections: next }))
                }
                onEditSection={handleEditSectionFromManager}
                onPreviewSection={(sectionId) => {
                  onClose();
                  onJumpToSection(sectionId);
                }}
                onCreateCustomSection={() => {
                  setEditingCustomId(null);
                  setActiveTab('custom-sections');
                }}
              />
            )}

            {/* 6. PHOTO GALLERY */}
            {activeTab === 'gallery' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif-romantic text-2xl font-bold text-white">
                      Photo Gallery ({gallery.length})
                    </h3>
                    <p className="text-xs text-rose-200/75">
                      Upload new photos directly to cloud storage or update captions and details.
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
                    <Upload className="w-4 h-4" />
                    <span>{isUploadingGallery ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleGalleryUpload}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {gallery.map((photo) => (
                    <div
                      key={photo.id}
                      className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-2"
                    >
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-black/40">
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          onChangePayload((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g) =>
                              g.id === photo.id ? { ...g, caption: e.target.value } : g
                            )
                          }))
                        }
                        placeholder="Photo caption"
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            onChangePayload((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((g) => g.id !== photo.id)
                            }))
                          }
                          className="text-xs text-rose-300 hover:text-rose-100 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. MUSIC MANAGER */}
            {activeTab === 'music' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif-romantic text-2xl font-bold text-white">
                      Music Manager
                    </h3>
                    <p className="text-xs text-rose-200/75">
                      Upload an MP3/WAV track or link Spotify / YouTube music for your celebration.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer bg-black/30 px-3.5 py-2 rounded-xl border border-white/10">
                    <input
                      type="checkbox"
                      checked={music.enabled}
                      onChange={(e) =>
                        onChangePayload((prev) => ({
                          ...prev,
                          music: { ...prev.music, enabled: e.target.checked }
                        }))
                      }
                    />
                    <span>Enable Music Player</span>
                  </label>
                </div>

                <div className="bg-black/25 p-5 rounded-2xl border border-white/10 space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-2">
                      <Upload className="w-4 h-4 text-amber-300" />
                      <span>{isUploadingMusic ? 'Uploading...' : 'Upload MP3 Audio'}</span>
                      <input
                        type="file"
                        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4"
                        className="hidden"
                        onChange={(e) => handleMusicUpload(e, 'audio')}
                      />
                    </label>
                    <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-2">
                      <Upload className="w-4 h-4 text-pink-300" />
                      <span>Upload Album Art</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleMusicUpload(e, 'art')}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Custom Song URL (MP3, Spotify Track Link, or YouTube Link)
                    </label>
                    <input
                      type="url"
                      value={music.customSongUrl}
                      onChange={(e) =>
                        onChangePayload((prev) => ({
                          ...prev,
                          music: { ...prev.music, customSongUrl: e.target.value }
                        }))
                      }
                      placeholder="Leave blank to use the built-in romantic playlist"
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Song Title
                      </label>
                      <input
                        type="text"
                        value={music.customSongTitle}
                        onChange={(e) =>
                          onChangePayload((prev) => ({
                            ...prev,
                            music: { ...prev.music, customSongTitle: e.target.value }
                          }))
                        }
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Artist Name
                      </label>
                      <input
                        type="text"
                        value={music.customArtist}
                        onChange={(e) =>
                          onChangePayload((prev) => ({
                            ...prev,
                            music: { ...prev.music, customArtist: e.target.value }
                          }))
                        }
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 8. STORY & MEMORIES */}
            {activeTab === 'story' && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-serif-romantic text-2xl font-bold text-white">
                    Story, Reasons, Memories & Dreams
                  </h3>
                  <p className="text-xs text-rose-200/75">
                    Edit section headings here or jump straight to any section on the live canvas to edit individual cards inline.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">
                        Timeline ({timeline.length} chapters)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSection('story');
                        }}
                        className="text-[11px] text-amber-200 underline"
                      >
                        Edit Cards on Page →
                      </button>
                    </div>
                    <input
                      type="text"
                      value={settings.storyHeading}
                      onChange={(e) => updateSettings({ storyHeading: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">
                        Reasons ({reasons.length} notes)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSection('reasons');
                        }}
                        className="text-[11px] text-amber-200 underline"
                      >
                        Edit Cards on Page →
                      </button>
                    </div>
                    <input
                      type="text"
                      value={settings.reasonsHeading}
                      onChange={(e) => updateSettings({ reasonsHeading: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">
                        Memories Wall ({memories.length} snapshots)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSection('memories');
                        }}
                        className="text-[11px] text-amber-200 underline"
                      >
                        Edit Cards on Page →
                      </button>
                    </div>
                    <input
                      type="text"
                      value={settings.memoriesHeading}
                      onChange={(e) => updateSettings({ memoriesHeading: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">
                        Future Dreams ({dreams.length} goals)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSection('dreams');
                        }}
                        className="text-[11px] text-amber-200 underline"
                      >
                        Edit Cards on Page →
                      </button>
                    </div>
                    <input
                      type="text"
                      value={settings.dreamsHeading}
                      onChange={(e) => updateSettings({ dreamsHeading: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 9. PERSONAL LETTER */}
            {activeTab === 'letter' && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-serif-romantic text-2xl font-bold text-white">
                    Personal Letter
                  </h3>
                  <p className="text-xs text-rose-200/75">
                    Write a heartfelt note, greeting, and personal signature.
                  </p>
                </div>

                <div className="space-y-3 bg-black/25 p-5 rounded-2xl border border-white/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Letter Heading
                      </label>
                      <input
                        type="text"
                        value={settings.letterHeading}
                        onChange={(e) => updateSettings({ letterHeading: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Greeting Line
                      </label>
                      <input
                        type="text"
                        value={settings.letterGreeting}
                        onChange={(e) => updateSettings({ letterGreeting: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-amber-300 block mb-1">
                      Letter Body
                    </label>
                    <textarea
                      rows={8}
                      value={settings.letterBody}
                      onChange={(e) => updateSettings({ letterBody: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white leading-relaxed"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Closing Line
                      </label>
                      <input
                        type="text"
                        value={settings.letterClosing}
                        onChange={(e) => updateSettings({ letterClosing: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-amber-300 block mb-1">
                        Signature
                      </label>
                      <input
                        type="text"
                        value={settings.letterSignature}
                        onChange={(e) => updateSettings({ letterSignature: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 10. CUSTOM SECTIONS */}
            {activeTab === 'custom-sections' && (
              <CustomSectionBuilderPanel
                customSections={customSections}
                sections={sections}
                initialEditSectionId={editingCustomId}
                onAddCustomSection={handleAddCustomSection}
                onUpdateCustomSection={handleUpdateCustomSection}
                onDeleteCustomSection={handleDeleteCustomSection}
              />
            )}
          </main>
        </div>

        {/* Footer Quick Actions */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-black/35 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onPreview}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4 text-amber-300" />
            <span>Preview Page</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/45 border border-emerald-400/40 text-emerald-100 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-emerald-300" />
              <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              onClick={onPublish}
              disabled={isPublishing}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:brightness-110 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isPublishing ? 'Publishing...' : 'Publish Website'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
