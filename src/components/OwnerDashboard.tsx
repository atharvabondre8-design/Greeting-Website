import React, { useState } from 'react';
import {
  Eye,
  Save,
  Send,
  Share2,
  Settings,
  LogOut,
  LogIn,
  RefreshCw,
  MoreVertical,
  X,
  Crown,
  CheckCircle2,
  FolderHeart
} from 'lucide-react';

interface OwnerDashboardProps {
  userEmail?: string | null;
  isSignedIn: boolean;
  activeOccasion?: string;
  isViewMode: boolean;
  isPreviewMode: boolean;
  lastSavedTime: string | null;
  isAutoSaving: boolean;
  isVisible: boolean;
  onToggleViewMode: () => void;
  onTogglePreviewMode: () => void;
  onOpenSettings: () => void;
  onOpenCelebrations: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onShareLink: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  userEmail,
  isSignedIn,
  activeOccasion,
  isViewMode,
  isPreviewMode,
  lastSavedTime,
  isAutoSaving,
  isVisible,
  onTogglePreviewMode,
  onOpenSettings,
  onOpenCelebrations,
  onSaveDraft,
  onPublish,
  onShareLink,
  onOpenAuth,
  onLogout
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If in visitor view mode (not preview), render nothing at all
  if (isViewMode && !isPreviewMode) {
    return null;
  }

  const emailDisplay = userEmail || (activeOccasion ? `${activeOccasion} Draft` : 'Creator Studio');

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 h-[52px] w-full bg-[#1a0b24]/92 backdrop-blur-md border-b border-white/15 shadow-lg rounded-b-xl transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between font-sans-modern">
        {/* ================= DESKTOP LAYOUT (md+) ================= */}
        {/* LEFT SIDE: Owner Badge & Saved Status */}
        <div className="hidden md:flex items-center gap-3">
          <div className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-xs font-semibold flex items-center gap-1.5 shrink-0">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span className="truncate max-w-[150px]">{emailDisplay}</span>
          </div>

          <div className="text-xs flex items-center gap-1.5">
            {isAutoSaving ? (
              <span className="flex items-center gap-1.5 text-amber-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
                <RefreshCw className="w-3 h-3 animate-spin text-amber-300" />
                <span>Saving...</span>
              </span>
            ) : lastSavedTime ? (
              <span className="flex items-center gap-1.5 text-emerald-300/90 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Saved {lastSavedTime}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-300/90 font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span>Unsaved changes</span>
              </span>
            )}
          </div>
        </div>

        {/* CENTER: Preview Mode toggle, My Sites & Studio Settings */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={onTogglePreviewMode}
            className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all ${
              isPreviewMode
                ? 'bg-amber-400/30 border-amber-300/80 text-amber-200 shadow-sm'
                : 'bg-white/10 hover:bg-white/15 border-white/15 text-rose-100'
            }`}
            title="Toggle Visitor Preview Mode"
          >
            <Eye className="w-3.5 h-3.5 text-amber-300" />
            <span>{isPreviewMode ? 'Exit Preview' : 'Preview'}</span>
          </button>

          <button
            onClick={onOpenCelebrations}
            className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 text-xs font-medium flex items-center gap-1.5 transition-all"
            title="My Celebrations & Create New"
          >
            <FolderHeart className="w-3.5 h-3.5 text-pink-300" />
            <span>My Sites</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 text-xs font-medium flex items-center gap-1.5 transition-all"
            title="Open Celebration Studio"
          >
            <Settings className="w-3.5 h-3.5 text-amber-300" />
            <span>Studio</span>
          </button>
        </div>

        {/* RIGHT SIDE: Save Draft, Publish, Share, Auth */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={onSaveDraft}
            className="h-8 px-3 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm"
            title="Save Current Draft"
          >
            <Save className="w-3.5 h-3.5 text-emerald-400" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={onPublish}
            className="h-8 px-3.5 rounded-lg bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 hover:brightness-110 text-white text-xs font-bold shadow-md border border-amber-200/40 flex items-center gap-1.5 transition-all"
            title="Publish & Generate Public Link"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>

          <button
            onClick={onShareLink}
            className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-rose-100 text-xs font-medium flex items-center gap-1.5 transition-all"
            title="Get Share Link"
          >
            <Share2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Share</span>
          </button>

          {isSignedIn ? (
            <button
              onClick={onLogout}
              className="h-8 w-8 rounded-lg bg-white/10 hover:bg-rose-900/60 border border-white/15 text-rose-200 hover:text-white flex items-center justify-center transition-all"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="h-8 px-3 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
              title="Sign In to Save & Publish"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>

        {/* ================= MOBILE LAYOUT (< md) ================= */}
        <div className="flex md:hidden items-center justify-between w-full">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[11px] font-semibold flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-300" />
              <span className="truncate max-w-[85px]">
                {userEmail ? userEmail.split('@')[0] : 'Studio'}
              </span>
            </span>
            {isAutoSaving ? (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            ) : lastSavedTime ? (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onSaveDraft}
              className="h-7 px-2.5 rounded-md bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-[11px] font-semibold flex items-center gap-1"
            >
              <Save className="w-3 h-3 text-emerald-400" />
              <span>Save</span>
            </button>

            <button
              onClick={onTogglePreviewMode}
              className={`h-7 px-2.5 rounded-md border text-[11px] font-semibold flex items-center gap-1 ${
                isPreviewMode
                  ? 'bg-amber-400/30 border-amber-300 text-amber-200'
                  : 'bg-white/10 border-white/15 text-rose-100'
              }`}
            >
              <Eye className="w-3 h-3 text-amber-300" />
              <span>{isPreviewMode ? 'Exit' : 'Preview'}</span>
            </button>

            <button
              onClick={onPublish}
              className="h-7 px-2.5 rounded-md bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] font-bold shadow-md flex items-center gap-1"
            >
              <Send className="w-3 h-3" />
              <span>Publish</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-7 w-7 rounded-md bg-white/10 border border-white/15 text-rose-100 flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-3.5 h-3.5" /> : <MoreVertical className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsed Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[52px] left-0 right-0 bg-[#1a0b24]/95 backdrop-blur-xl border-b border-white/15 shadow-2xl p-4 space-y-3 font-sans-modern">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
            <span className="text-amber-200 font-semibold flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              {emailDisplay}
            </span>
            <span className="text-rose-200 text-[11px]">
              {lastSavedTime ? `Saved: ${lastSavedTime}` : 'Unsaved changes'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              onClick={() => {
                onOpenSettings();
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-xl bg-white/10 border border-white/15 text-rose-100 font-semibold flex items-center justify-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5 text-amber-300" />
              <span>Studio</span>
            </button>

            <button
              onClick={() => {
                onOpenCelebrations();
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-xl bg-white/10 border border-white/15 text-rose-100 font-semibold flex items-center justify-center gap-1.5"
            >
              <FolderHeart className="w-3.5 h-3.5 text-pink-300" />
              <span>My Sites</span>
            </button>

            <button
              onClick={() => {
                onShareLink();
                setMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-xl bg-white/10 border border-white/15 text-rose-100 font-semibold flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Share</span>
            </button>
          </div>

          {isSignedIn ? (
            <button
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-white/5 border border-white/15 text-rose-200 hover:text-white font-semibold flex items-center justify-center gap-2 text-xs"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => {
                onOpenAuth();
                setMobileMenuOpen(false);
              }}
              className="w-full p-2.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200 font-semibold flex items-center justify-center gap-2 text-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Create Account</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
