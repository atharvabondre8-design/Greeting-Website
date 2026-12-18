import React, { useState, useEffect } from 'react';
import { Heart, Music, Menu, X, Share2, Edit3, Sparkles } from 'lucide-react';
import { SectionConfig, ThemeConfig } from '../types';

interface NavbarProps {
  recipientName: string;
  occasionName: string;
  sections: SectionConfig[];
  theme: ThemeConfig;
  musicEnabled: boolean;
  onOpenSettings: () => void;
  isPlayingMusic: boolean;
  onToggleMusic: () => void;
  isViewMode: boolean;
  isOwner: boolean;
  onOpenShareModal: () => void;
  onToggleViewMode: () => void;
  onOpenAuth?: () => void;
  isToolbarVisible?: boolean;
}

const SECTION_HREF_MAP: Record<string, string> = {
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

export const Navbar: React.FC<NavbarProps> = ({
  recipientName,
  occasionName,
  sections,
  theme,
  musicEnabled,
  onOpenSettings,
  isPlayingMusic,
  onToggleMusic,
  isViewMode,
  isOwner,
  onOpenShareModal,
  onToggleViewMode,
  onOpenAuth,
  isToolbarVisible = false
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = sections
    .filter((s) => s.enabled && s.type !== 'hero' && s.type !== 'final' && s.type !== 'surprise')
    .slice(0, 6)
    .map((s) => ({
      id: s.id,
      name: s.label.replace('Reasons I Appreciate You', 'Reasons').replace('Together Time / Countdown', 'Timeline Counter'),
      href: s.type === 'custom' ? `#section-${s.id}` : SECTION_HREF_MAP[s.type] || `#${s.id}`
    }));

  const headerBg = scrolled
    ? theme.isLight
      ? 'bg-white/85 border-slate-200/80 shadow-md backdrop-blur-md'
      : 'bg-black/55 border-white/10 shadow-2xl backdrop-blur-md'
    : 'bg-transparent border-transparent';

  return (
    <header
      className={`fixed left-0 right-0 z-40 border-b transition-all duration-300 ease-in-out ${
        !isViewMode && isToolbarVisible ? 'top-[52px]' : 'top-0'
      } ${scrolled ? 'py-3' : 'py-4'} ${headerBg}`}
      style={{ color: theme.textColor }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand / Celebration Wordmark */}
        <a href="#hero" className="flex items-center gap-2.5 group cursor-pointer min-w-0 shrink-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
              borderColor: theme.cardBorderColor
            }}
          >
            <Heart
              className="w-4 h-4 animate-heart-beat"
              style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-cursive text-2xl sm:text-3xl font-bold leading-none truncate">
              {recipientName || occasionName || 'Celebration'}
            </span>
            <span
              className="text-[11px] font-sans-modern tracking-wide truncate"
              style={{ color: theme.mutedTextColor }}
            >
              {occasionName || 'Special Celebration'}
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className="px-3 py-1.5 rounded-lg text-xs font-sans-modern font-medium opacity-85 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0"
              style={{ color: theme.textColor }}
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {musicEnabled && (
            <button
              onClick={onToggleMusic}
              title={isPlayingMusic ? 'Pause Music' : 'Play Music'}
              className="px-3 py-2 rounded-full border text-xs font-sans-modern font-medium flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
              style={{
                backgroundColor: isPlayingMusic
                  ? theme.buttonBgColor
                  : theme.isLight
                  ? 'rgba(0,0,0,0.05)'
                  : 'rgba(255,255,255,0.08)',
                borderColor: theme.cardBorderColor,
                color: isPlayingMusic ? theme.buttonTextColor : theme.textColor
              }}
            >
              <Music className={`w-3.5 h-3.5 ${isPlayingMusic ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">{isPlayingMusic ? 'Music On' : 'Play Song'}</span>
            </button>
          )}

          {isViewMode ? (
            <div className="flex items-center gap-2">
              {isOwner ? (
                <>
                  <button
                    onClick={onOpenShareModal}
                    className="px-3.5 py-2 rounded-full text-xs font-sans-modern font-semibold shadow flex items-center gap-1.5 whitespace-nowrap cel-btn-primary"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                  <button
                    onClick={onToggleViewMode}
                    className="px-3.5 py-2 rounded-full border text-xs font-sans-modern font-medium flex items-center gap-1.5 whitespace-nowrap"
                    style={{
                      backgroundColor: theme.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
                      borderColor: theme.cardBorderColor,
                      color: theme.textColor
                    }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                </>
              ) : (
                onOpenAuth && (
                  <button
                    onClick={onOpenAuth}
                    className="px-3.5 py-2 rounded-full border text-xs font-sans-modern font-medium flex items-center gap-1.5 whitespace-nowrap hover:opacity-90 transition-opacity"
                    style={{
                      backgroundColor: theme.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
                      borderColor: theme.cardBorderColor,
                      color: theme.textColor
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    <span className="hidden sm:inline">Create Yours</span>
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenSettings}
                className="px-3.5 py-2 rounded-full text-xs font-sans-modern font-semibold flex items-center gap-1.5 whitespace-nowrap cel-btn-primary shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Studio & Customize</span>
                <span className="sm:hidden">Studio</span>
              </button>
              {!isOwner && onOpenAuth && (
                <button
                  onClick={onOpenAuth}
                  className="px-3.5 py-2 rounded-full border text-xs font-sans-modern font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: theme.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
                    borderColor: theme.cardBorderColor,
                    color: theme.textColor
                  }}
                >
                  Sign In
                </button>
              )}
            </div>
          )}

          {/* Mobile Drawer Toggle */}
          {navLinks.length > 0 && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border lg:hidden"
              style={{
                backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
                borderColor: theme.cardBorderColor,
                color: theme.textColor
              }}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden backdrop-blur-xl border-b px-6 py-4 flex flex-col gap-2"
          style={{
            backgroundColor: theme.isLight ? 'rgba(255,255,255,0.96)' : 'rgba(15,8,20,0.96)',
            borderColor: theme.cardBorderColor
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-sans-modern py-2 border-b border-current/10"
              style={{ color: theme.textColor }}
            >
              {link.name}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
