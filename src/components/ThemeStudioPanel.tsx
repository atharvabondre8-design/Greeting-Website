import React, { useState, useRef } from 'react';
import {
  ThemeConfig,
  SavedThemeRecord,
  ParticleEffectType
} from '../types';
import {
  BUILT_IN_THEMES,
  AVAILABLE_FONTS,
  validateAndParseThemePackage,
  exportThemePackage
} from '../data/themes';
import { uploadCloudMedia } from '../services/mediaService';
import {
  Palette,
  Upload,
  Download,
  Save,
  Trash2,
  Check,
  Sparkles,
  Image as ImageIcon,
  Video,
  Eye,
  AlertCircle,
  CheckCircle2,
  FileJson
} from 'lucide-react';

interface ThemeStudioPanelProps {
  theme: ThemeConfig;
  savedThemes: SavedThemeRecord[];
  isSignedIn: boolean;
  onChangeTheme: (next: ThemeConfig) => void;
  onSaveAsMyTheme: (theme: ThemeConfig) => Promise<void>;
  onDeleteSavedTheme: (themeId: string) => Promise<void>;
}

export const ThemeStudioPanel: React.FC<ThemeStudioPanelProps> = ({
  theme,
  savedThemes,
  isSignedIn,
  onChangeTheme,
  onSaveAsMyTheme,
  onDeleteSavedTheme
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'presets' | 'customize' | 'import'>('presets');
  const [saveName, setSaveName] = useState(theme.name || 'My Custom Theme');
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const [importedPreview, setImportedPreview] = useState<ThemeConfig | null>(null);
  const [previousThemeBeforePreview, setPreviousThemeBeforePreview] = useState<ThemeConfig | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) => {
    onChangeTheme({ ...theme, [key]: value });
  };

  const handleUploadMedia = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'image' | 'video'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBg(true);
    setStatusMsg(null);
    try {
      const url = await uploadCloudMedia(file, target === 'video' ? 'videos' : 'themes');
      if (target === 'video') {
        onChangeTheme({ ...theme, backgroundType: 'video', backgroundVideoUrl: url });
        setStatusMsg('Background video uploaded successfully.');
      } else {
        onChangeTheme({ ...theme, backgroundType: 'image', backgroundImageUrl: url });
        setStatusMsg('Background image uploaded successfully.');
      }
    } catch (err: any) {
      setImportError(err?.message || 'Upload failed.');
    } finally {
      setIsUploadingBg(false);
    }
  };

  const handleSaveTheme = async () => {
    if (!isSignedIn) {
      setImportError('Please sign in to save custom themes to your account.');
      return;
    }
    setIsSavingTheme(true);
    setImportError(null);
    try {
      await onSaveAsMyTheme({ ...theme, name: saveName.trim() || theme.name || 'My Theme' });
      setStatusMsg('Theme saved to your library!');
    } catch (err: any) {
      setImportError(err?.message || 'Failed to save theme.');
    } finally {
      setIsSavingTheme(false);
    }
  };

  const handleExportTheme = () => {
    const pkg = exportThemePackage({ ...theme, name: saveName.trim() || theme.name });
    const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(pkg.name || 'theme').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.theme.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Theme JSON package exported.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setStatusMsg(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = validateAndParseThemePackage(String(reader.result || ''));
      if (!result.valid || !result.theme) {
        setImportError(result.error || 'Invalid theme file.');
        setImportedPreview(null);
      } else {
        setImportedPreview(result.theme);
        setStatusMsg(`Validated "${result.theme.name}". You can preview or apply it below.`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePreviewImported = () => {
    if (!importedPreview) return;
    if (!previousThemeBeforePreview) {
      setPreviousThemeBeforePreview(theme);
    }
    onChangeTheme(importedPreview);
    setStatusMsg(`Previewing "${importedPreview.name}". Click Apply Theme to keep it or Revert.`);
  };

  const handleApplyImported = () => {
    if (!importedPreview) return;
    onChangeTheme(importedPreview);
    setSaveName(importedPreview.name);
    setPreviousThemeBeforePreview(null);
    setImportedPreview(null);
    setStatusMsg(`Applied "${importedPreview.name}"!`);
  };

  const handleRevertPreview = () => {
    if (previousThemeBeforePreview) {
      onChangeTheme(previousThemeBeforePreview);
      setPreviousThemeBeforePreview(null);
      setStatusMsg('Reverted preview.');
    }
  };

  const particleOptions: { id: ParticleEffectType; label: string }[] = [
    { id: 'hearts', label: 'Floating Hearts' },
    { id: 'petals', label: 'Rose Petals' },
    { id: 'flowers', label: 'Blossom Petals' },
    { id: 'stars', label: 'Twinkling Stars' },
    { id: 'confetti', label: 'Celebration Confetti' },
    { id: 'sparkles', label: 'Soft Sparkles' },
    { id: 'none', label: 'None (Clean)' }
  ];

  return (
    <div className="space-y-6 font-sans-modern">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10">
        {[
          { id: 'presets', label: 'Built-In & Saved Themes' },
          { id: 'customize', label: 'Background, Colors & Fonts' },
          { id: 'import', label: 'Import My Theme' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeSubTab === tab.id
                ? 'bg-amber-400 text-rose-950 shadow-sm'
                : 'text-rose-200 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {importError && (
        <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{importError}</span>
        </div>
      )}

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* TAB 1: BUILT-IN & SAVED THEMES */}
      {activeSubTab === 'presets' && (
        <div className="space-y-6">
          <div>
            <h4 className="text-xs uppercase tracking-wider text-amber-300 font-bold mb-3">
              12 Curated Built-In Themes
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {BUILT_IN_THEMES.map((preset) => {
                const isSelected = theme.id === preset.id;
                const bgPreview =
                  preset.backgroundType === 'solid'
                    ? preset.backgroundColor
                    : `linear-gradient(${preset.gradientAngle}deg, ${preset.gradientFrom}, ${preset.gradientVia}, ${preset.gradientTo})`;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onChangeTheme({ ...preset });
                      setSaveName(preset.name);
                    }}
                    className={`group text-left rounded-xl p-3 border transition-all ${
                      isSelected
                        ? 'border-amber-300 ring-2 ring-amber-300/40 bg-white/10'
                        : 'border-white/15 bg-white/5 hover:border-white/35'
                    }`}
                  >
                    <div
                      className="h-14 w-full rounded-lg mb-2.5 p-2 flex items-end justify-between border border-black/10"
                      style={{ background: bgPreview }}
                    >
                      <span
                        className="text-sm font-bold leading-none"
                        style={{ color: preset.textColor, fontFamily: preset.displayFont }}
                      >
                        Aa
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-white/40"
                          style={{ backgroundColor: preset.accentColor }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-white/40"
                          style={{ backgroundColor: preset.buttonBgColor }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-white truncate">
                        {preset.name}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                    </div>
                    <span className="text-[11px] text-rose-200/70 block truncate">
                      {preset.displayFont}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved User Themes */}
          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                My Saved Themes ({savedThemes.length})
              </h4>
            </div>
            {savedThemes.length === 0 ? (
              <p className="text-xs text-rose-200/70 bg-white/5 border border-white/10 rounded-xl p-4">
                Customize a theme or import one, then click "Save As My Theme" below to reuse it across any future celebration.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedThemes.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/15"
                  >
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ ...st.config })}
                      className="flex items-center gap-3 text-left min-w-0 flex-1"
                    >
                      <span
                        className="w-9 h-9 rounded-lg shrink-0 border border-white/20"
                        style={{
                          background: `linear-gradient(135deg, ${st.config.gradientFrom}, ${st.config.gradientTo})`
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{st.name}</p>
                        <p className="text-[11px] text-rose-200/70 truncate">
                          {st.config.displayFont} · {st.config.particleEffect}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedTheme(st.id)}
                      className="p-1.5 rounded-lg text-rose-300 hover:text-red-300 hover:bg-red-950/50"
                      title="Delete Saved Theme"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMIZE BACKGROUND, COLORS, FONTS, CARDS, PARTICLES */}
      {activeSubTab === 'customize' && (
        <div className="space-y-5">
          {/* Background Mode */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-300 block">
              Background Style
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'gradient', label: 'Gradient' },
                { id: 'solid', label: 'Solid Color' },
                { id: 'image', label: 'Photo Backdrop' },
                { id: 'video', label: 'Video Loop' }
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateField('backgroundType', mode.id as any)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    theme.backgroundType === mode.id
                      ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                      : 'bg-white/5 border-white/10 text-rose-200 hover:bg-white/10'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {theme.backgroundType === 'solid' && (
              <div className="flex items-center gap-3">
                <label className="text-xs text-rose-200">Canvas Color</label>
                <input
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) => updateField('backgroundColor', e.target.value)}
                  className="h-9 w-14 rounded cursor-pointer bg-transparent"
                />
                <span className="text-xs font-mono text-rose-200">{theme.backgroundColor}</span>
              </div>
            )}

            {theme.backgroundType === 'gradient' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-rose-200 block mb-1">Start Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.gradientFrom}
                      onChange={(e) => updateField('gradientFrom', e.target.value)}
                      className="h-8 w-12 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-xs font-mono">{theme.gradientFrom}</span>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-rose-200 block mb-1">Middle Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.gradientVia}
                      onChange={(e) => updateField('gradientVia', e.target.value)}
                      className="h-8 w-12 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-xs font-mono">{theme.gradientVia}</span>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-rose-200 block mb-1">End Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.gradientTo}
                      onChange={(e) => updateField('gradientTo', e.target.value)}
                      className="h-8 w-12 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-xs font-mono">{theme.gradientTo}</span>
                  </div>
                </div>
              </div>
            )}

            {theme.backgroundType === 'image' && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={theme.backgroundImageUrl}
                    onChange={(e) => updateField('backgroundImageUrl', e.target.value)}
                    placeholder="Paste image URL or upload..."
                    className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-amber-500 text-rose-950 text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{isUploadingBg ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadMedia(e, 'image')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {theme.backgroundType === 'video' && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={theme.backgroundVideoUrl}
                    onChange={(e) => updateField('backgroundVideoUrl', e.target.value)}
                    placeholder="Paste MP4/WebM video URL or upload..."
                    className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-amber-500 text-rose-950 text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0">
                    <Video className="w-3.5 h-3.5" />
                    <span>{isUploadingBg ? 'Uploading...' : 'Upload Video'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      onChange={(e) => handleUploadMedia(e, 'video')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {(theme.backgroundType === 'image' || theme.backgroundType === 'video') && (
              <div>
                <div className="flex justify-between text-xs text-rose-200 mb-1">
                  <span>Backdrop Contrast Scrim</span>
                  <span>{Math.round(theme.backgroundOverlayOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.9}
                  step={0.05}
                  value={theme.backgroundOverlayOpacity}
                  onChange={(e) =>
                    updateField('backgroundOverlayOpacity', parseFloat(e.target.value))
                  }
                  className="w-full accent-amber-400"
                />
              </div>
            )}
          </div>

          {/* Colors & Buttons */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Typography & Button Colors
              </label>
              <label className="flex items-center gap-2 text-xs text-rose-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.isLight}
                  onChange={(e) => updateField('isLight', e.target.checked)}
                  className="accent-amber-400"
                />
                <span>Light Surface Mode</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Primary Text', key: 'textColor' as const },
                { label: 'Muted Text', key: 'mutedTextColor' as const },
                { label: 'Accent Color', key: 'accentColor' as const },
                { label: 'Button Start', key: 'buttonBgColor' as const },
                { label: 'Button End', key: 'buttonBgToColor' as const },
                { label: 'Button Text', key: 'buttonTextColor' as const }
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-[11px] text-rose-200 block mb-1">{item.label}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme[item.key]}
                      onChange={(e) => updateField(item.key, e.target.value)}
                      className="h-8 w-10 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-[11px] font-mono text-rose-200">{theme[item.key]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fonts & Card Styling */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-300 block">
              Fonts, Cards & Effects
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-rose-200 block mb-1">Display Font</label>
                <select
                  value={theme.displayFont}
                  onChange={(e) => updateField('displayFont', e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {AVAILABLE_FONTS.display.map((f) => (
                    <option key={f} value={f} className="bg-slate-900">
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-rose-200 block mb-1">Editorial Serif</label>
                <select
                  value={theme.serifFont}
                  onChange={(e) => updateField('serifFont', e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {AVAILABLE_FONTS.serif.map((f) => (
                    <option key={f} value={f} className="bg-slate-900">
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-rose-200 block mb-1">Body Font</label>
                <select
                  value={theme.bodyFont}
                  onChange={(e) => updateField('bodyFont', e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {AVAILABLE_FONTS.body.map((f) => (
                    <option key={f} value={f} className="bg-slate-900">
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-rose-200 mb-1">
                  <span>Card Transparency</span>
                  <span>{Math.round(theme.cardOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.04}
                  max={0.95}
                  step={0.02}
                  value={theme.cardOpacity}
                  onChange={(e) => updateField('cardOpacity', parseFloat(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-rose-200 mb-1">
                  <span>Card Corner Radius</span>
                  <span>{theme.borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={theme.borderRadius}
                  onChange={(e) => updateField('borderRadius', parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-rose-200 block mb-1">Floating Animation</label>
                <select
                  value={theme.particleEffect}
                  onChange={(e) =>
                    updateField('particleEffect', e.target.value as ParticleEffectType)
                  }
                  className="w-full bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {particleOptions.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-slate-900">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-rose-200 block mb-1">Button Shape</label>
                <div className="flex gap-2">
                  {(['pill', 'rounded', 'sharp'] as const).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => updateField('buttonStyle', shape)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize border ${
                        theme.buttonStyle === shape
                          ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                          : 'bg-white/5 border-white/10 text-rose-200'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-rose-200 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={theme.cursorTrailEnabled}
                onChange={(e) => updateField('cursorTrailEnabled', e.target.checked)}
                className="accent-amber-400"
              />
              <span>Enable interactive pointer sparkle trail</span>
            </label>
          </div>
        </div>
      )}

      {/* TAB 3: IMPORT MY THEME */}
      {activeSubTab === 'import' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white/5 border border-dashed border-amber-300/40 text-center space-y-3">
            <FileJson className="w-10 h-10 text-amber-300 mx-auto" />
            <h4 className="text-sm font-bold text-white">Import My Theme Package (.json)</h4>
            <p className="text-xs text-rose-200/80 max-w-md mx-auto">
              Upload a validated theme configuration JSON containing color palettes, fonts, background settings, and decorative particle preferences. All imported files are strictly sanitized before previewing.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-amber-400 text-rose-950 font-bold text-xs flex items-center gap-1.5 hover:brightness-110"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Select Theme JSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportTheme}
                className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-xs flex items-center gap-1.5 hover:bg-white/15"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Download Current Theme JSON</span>
              </button>
            </div>
          </div>

          {importedPreview && (
            <div className="p-4 rounded-2xl bg-white/10 border border-amber-300/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white">{importedPreview.name}</p>
                  <p className="text-xs text-rose-200/80">
                    {importedPreview.displayFont} · {importedPreview.particleEffect} ·{' '}
                    {importedPreview.isLight ? 'Light' : 'Dark'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-5 h-5 rounded-full border border-white/40"
                    style={{ backgroundColor: importedPreview.gradientFrom }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-white/40"
                    style={{ backgroundColor: importedPreview.accentColor }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-white/40"
                    style={{ backgroundColor: importedPreview.buttonBgColor }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePreviewImported}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-300" />
                  <span>Preview Theme</span>
                </button>
                <button
                  type="button"
                  onClick={handleApplyImported}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply Theme</span>
                </button>
                {previousThemeBeforePreview && (
                  <button
                    type="button"
                    onClick={handleRevertPreview}
                    className="px-3.5 py-2 rounded-xl bg-rose-900/70 text-rose-200 text-xs font-semibold"
                  >
                    Revert Preview
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Save As My Theme Bar */}
      <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="Name for your theme..."
          className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
        />
        <button
          type="button"
          onClick={handleSaveTheme}
          disabled={isSavingTheme}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-110 disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSavingTheme ? 'Saving...' : 'Save As My Theme'}</span>
        </button>
        <button
          type="button"
          onClick={handleExportTheme}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-amber-300" />
          <span>Export JSON</span>
        </button>
      </div>
    </div>
  );
};
