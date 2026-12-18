import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GalleryPhoto, CelebrationSettings, ThemeConfig } from '../types';
import { uploadCloudMedia } from '../services/mediaService';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Plus,
  Trash2,
  Heart,
  MapPin,
  Calendar,
  Upload
} from 'lucide-react';

interface PhotoGalleryProps {
  gallery: GalleryPhoto[];
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateGallery: (updated: GalleryPhoto[]) => void;
  isViewMode?: boolean;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  gallery,
  settings,
  theme,
  onUpdateGallery,
  isViewMode = false
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newPhoto, setNewPhoto] = useState({
    url: '',
    caption: '',
    location: '',
    date: ''
  });

  const activePhoto = selectedIndex !== null ? gallery[selectedIndex] : null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! === 0 ? gallery.length - 1 : prev! - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! === gallery.length - 1 ? 0 : prev! + 1));
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhoto.url) return;
    const item: GalleryPhoto = {
      id: `photo-${Date.now()}`,
      url: newPhoto.url,
      caption: newPhoto.caption || 'Special moment',
      location: newPhoto.location,
      date: newPhoto.date || 'Captured Memory'
    };
    onUpdateGallery([...gallery, item]);
    setNewPhoto({ url: '', caption: '', location: '', date: '' });
    setShowAddModal(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadCloudMedia(file, 'images');
      setNewPhoto((prev) => ({ ...prev, url }));
    } catch (err) {
      console.error('Gallery upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isViewMode) return;
    onUpdateGallery(gallery.filter((g) => g.id !== id));
    if (activePhoto && activePhoto.id === id) {
      setSelectedIndex(null);
    }
  };

  return (
    <section id="gallery" className="py-24 px-4 relative max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.galleryBadge || 'Moments Captured'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: theme.textColor }}
        >
          {settings.galleryHeading || 'Photo Gallery'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-xl mx-auto italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.gallerySubheading}
        </p>

        {!isViewMode && (
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-sans-modern font-semibold shadow-md transition-all"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
              borderColor: theme.cardBorderColor,
              color: theme.textColor
            }}
          >
            <Plus className="w-4 h-4" style={{ color: theme.accentColor }} />
            <span>Add Photograph</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {gallery.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: (index % 8) * 0.04 }}
            onClick={() => setSelectedIndex(index)}
            className="group relative overflow-hidden glass-card glass-card-hover cursor-pointer aspect-square"
          >
            <img
              src={photo.url}
              alt={photo.caption}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-full bg-black/60 text-amber-300">
                  <ZoomIn className="w-4 h-4" />
                </span>
                {!isViewMode && (
                  <button
                    onClick={(e) => handleDeletePhoto(photo.id, e)}
                    title="Delete Photo"
                    className="p-1.5 rounded-full bg-black/60 hover:bg-red-600 text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div>
                <p className="font-sans-modern text-white text-sm font-semibold line-clamp-2 mb-1">
                  {photo.caption}
                </p>
                {photo.location && (
                  <span className="text-[11px] text-rose-200 flex items-center gap-1 font-sans-modern">
                    <MapPin className="w-3 h-3 text-amber-300" />
                    {photo.location}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activePhoto && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-xl"
          >
            <button
              onClick={() => setSelectedIndex(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white z-50"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              onClick={handlePrev}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white z-50"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white z-50"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[85vh] w-full glass-modal rounded-3xl overflow-hidden flex flex-col md:flex-row border border-white/20 shadow-2xl text-white"
            >
              <div className="w-full md:w-2/3 bg-black flex items-center justify-center min-h-[280px] max-h-[60vh] md:max-h-[80vh]">
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="w-full md:w-1/3 p-6 sm:p-8 flex flex-col justify-between bg-slate-950/85">
                <div>
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-sans-modern mb-3">
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-400" />
                    <span>
                      Photo {selectedIndex + 1} of {gallery.length}
                    </span>
                  </div>
                  <h3 className="font-serif-romantic text-2xl font-bold mb-4 leading-snug">
                    {activePhoto.caption}
                  </h3>
                  <div className="space-y-2 text-xs text-rose-200/80 font-sans-modern">
                    {activePhoto.location && (
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-rose-400" />
                        <span>{activePhoto.location}</span>
                      </p>
                    )}
                    {activePhoto.date && (
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-rose-400" />
                        <span>{activePhoto.date}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 text-center">
                  <p className="font-cursive text-2xl text-amber-200">
                    {settings.occasionName || 'Special Memories'}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Photo Modal */}
      {showAddModal && !isViewMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-modal max-w-md w-full p-6 rounded-3xl border border-white/20 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
              <h3 className="font-serif-romantic text-2xl font-bold">Add Photograph</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-full hover:bg-white/10 text-rose-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddPhoto} className="space-y-4 font-sans-modern">
              <div>
                <label className="text-xs text-rose-200 block mb-1">Photo Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Paste image URL..."
                    value={newPhoto.url}
                    onChange={(e) => setNewPhoto({ ...newPhoto, url: e.target.value })}
                    className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-amber-500 text-rose-950 text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {newPhoto.url && (
                  <div className="mt-2 w-full h-32 rounded-xl overflow-hidden border border-white/15">
                    <img src={newPhoto.url} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-rose-200">Caption</label>
                <input
                  type="text"
                  placeholder="e.g., Sunset stroll together"
                  value={newPhoto.caption}
                  onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })}
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-rose-200">Location</label>
                  <input
                    type="text"
                    placeholder="e.g., Beach Pier"
                    value={newPhoto.location}
                    onChange={(e) => setNewPhoto({ ...newPhoto, location: e.target.value })}
                    className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-rose-200">Date</label>
                  <input
                    type="text"
                    placeholder="e.g., Summer 2026"
                    value={newPhoto.date}
                    onChange={(e) => setNewPhoto({ ...newPhoto, date: e.target.value })}
                    className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-white/10 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 cel-btn-primary text-xs font-semibold shadow-lg"
                >
                  Add Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
