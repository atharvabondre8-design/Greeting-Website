import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MemoryNote, CelebrationSettings, ThemeConfig } from '../types';
import { uploadCloudMedia } from '../services/mediaService';
import { Plus, Trash2, Calendar, Pin, X, Upload } from 'lucide-react';

interface MemoryWallProps {
  memories: MemoryNote[];
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateMemories: (updated: MemoryNote[]) => void;
  isViewMode?: boolean;
}

export const MemoryWall: React.FC<MemoryWallProps> = ({
  memories,
  settings,
  theme,
  onUpdateMemories,
  isViewMode = false
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    date: '',
    image: '',
    description: ''
  });

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.image) return;
    const newNote: MemoryNote = {
      id: `mem-${Date.now()}`,
      title: form.title,
      date: form.date || 'Memorable Day',
      image: form.image,
      description: form.description,
      rotation: (Math.random() - 0.5) * 6
    };
    onUpdateMemories([...memories, newNote]);
    setForm({ title: '', date: '', image: '', description: '' });
    setShowAddModal(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadCloudMedia(file, 'images');
      setForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      console.error('Memory image upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const deleteMemory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isViewMode) return;
    onUpdateMemories(memories.filter((m) => m.id !== id));
  };

  return (
    <section id="memories" className="py-24 px-4 relative max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.memoriesBadge || 'Pinned Moments'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: theme.textColor }}
        >
          {settings.memoriesHeading || 'Memories Wall'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-xl mx-auto italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.memoriesSubheading}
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
            <span>Pin New Memory</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 relative z-10">
        {memories.map((note, index) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: (index % 6) * 0.06 }}
            style={{ transform: `rotate(${note.rotation}deg)` }}
            className="group relative bg-amber-50/95 text-slate-900 p-4 pt-7 rounded-2xl shadow-xl hover:scale-105 hover:rotate-0 transition-all duration-300 border border-amber-200/80"
          >
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full shadow-md flex items-center justify-center border border-white/60 z-20"
              style={{ backgroundColor: theme.buttonBgColor }}
            >
              <Pin className="w-3.5 h-3.5 text-white fill-white" />
            </div>

            {!isViewMode && (
              <button
                onClick={(e) => deleteMemory(note.id, e)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-20"
                title="Delete Note"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <div className="w-full h-44 rounded-xl overflow-hidden mb-3 border border-amber-200 shadow-inner bg-amber-100">
              <img
                src={note.image}
                alt={note.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <div className="flex items-center gap-1 text-[11px] font-sans-modern font-semibold text-rose-700 mb-1">
              <Calendar className="w-3 h-3" />
              <span>{note.date}</span>
            </div>

            <h3 className="font-serif-romantic text-xl font-bold text-slate-900 mb-2 leading-snug">
              {note.title}
            </h3>

            <p className="font-sans-modern text-xs text-slate-700 leading-relaxed italic">
              "{note.description}"
            </p>
          </motion.div>
        ))}
      </div>

      {showAddModal && !isViewMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-modal max-w-md w-full p-6 rounded-3xl border border-white/20 shadow-2xl text-white">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
              <h3 className="font-serif-romantic text-2xl font-bold">Pin a New Memory</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-full hover:bg-white/10 text-rose-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMemory} className="space-y-4 font-sans-modern">
              <div>
                <label className="text-xs text-rose-200">Memory Title</label>
                <input
                  type="text"
                  placeholder="e.g., Coffee in the Park"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-rose-200">Date</label>
                <input
                  type="text"
                  placeholder="e.g., July 14th"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-rose-200 block mb-1">Photo Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Paste image URL..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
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
                {form.image && (
                  <div className="mt-2 w-full h-32 rounded-xl overflow-hidden border border-white/15">
                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-rose-200">Short Story / Note</label>
                <textarea
                  rows={3}
                  placeholder="What made this moment unforgettable?"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-3 text-sm text-white"
                />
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
                  Pin Memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
