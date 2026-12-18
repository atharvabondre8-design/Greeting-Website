import React, { useState } from 'react';
import { motion } from 'motion/react';
import { TimelineEvent, CelebrationSettings, ThemeConfig } from '../types';
import { uploadCloudMedia } from '../services/mediaService';
import {
  Sparkles,
  MessageCircleHeart,
  Coffee,
  Camera,
  HeartHandshake,
  Infinity as InfinityIcon,
  Heart,
  Calendar,
  Edit2,
  Check,
  X,
  Upload,
  Plus,
  Trash2
} from 'lucide-react';

interface LoveStoryTimelineProps {
  timeline: TimelineEvent[];
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateTimeline: (updated: TimelineEvent[]) => void;
  isViewMode?: boolean;
}

export const LoveStoryTimeline: React.FC<LoveStoryTimelineProps> = ({
  timeline,
  settings,
  theme,
  onUpdateTimeline,
  isViewMode = false
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TimelineEvent | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const getIcon = (name: string) => {
    const style = { color: theme.accentColor };
    switch (name) {
      case 'Sparkles':
        return <Sparkles className="w-5 h-5" style={style} />;
      case 'MessageCircleHeart':
        return <MessageCircleHeart className="w-5 h-5" style={style} />;
      case 'Coffee':
        return <Coffee className="w-5 h-5" style={style} />;
      case 'Camera':
        return <Camera className="w-5 h-5" style={style} />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-5 h-5" style={style} />;
      case 'Infinity':
        return <InfinityIcon className="w-5 h-5" style={style} />;
      default:
        return <Heart className="w-5 h-5" style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }} />;
    }
  };

  const startEdit = (item: TimelineEvent) => {
    if (isViewMode) return;
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const saveEdit = () => {
    if (!editForm) return;
    onUpdateTimeline(timeline.map((t) => (t.id === editForm.id ? editForm : t)));
    setEditingId(null);
    setEditForm(null);
  };

  const addMilestone = () => {
    const newItem: TimelineEvent = {
      id: `tl_${Date.now()}`,
      title: 'New Milestone',
      date: 'Special Date',
      iconName: 'Sparkles',
      image: timeline[0]?.image || '',
      description: 'Add your favorite details about this chapter.'
    };
    onUpdateTimeline([...timeline, newItem]);
    setEditingId(newItem.id);
    setEditForm(newItem);
  };

  const deleteMilestone = (id: string) => {
    if (isViewMode) return;
    onUpdateTimeline(timeline.filter((t) => t.id !== id));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editForm) return;
    setIsUploading(true);
    try {
      const url = await uploadCloudMedia(file, 'images');
      setEditForm({ ...editForm, image: url });
    } catch (err) {
      console.error('Timeline image upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section id="story" className="py-24 px-4 relative max-w-5xl mx-auto">
      <div className="text-center mb-16">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.storyBadge || 'Our Chapters'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: theme.textColor }}
        >
          {settings.storyHeading || 'Our Story'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-xl mx-auto italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.storySubheading}
        </p>

        {!isViewMode && (
          <button
            onClick={addMilestone}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-sans-modern font-semibold shadow-md transition-all"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
              borderColor: theme.cardBorderColor,
              color: theme.textColor
            }}
          >
            <Plus className="w-4 h-4" style={{ color: theme.accentColor }} />
            <span>Add Milestone</span>
          </button>
        )}
      </div>

      <div className="relative">
        <div
          className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 opacity-40"
          style={{ backgroundColor: theme.secondaryAccentColor }}
        />

        <div className="space-y-12 md:space-y-16">
          {timeline.map((item, index) => {
            const isEven = index % 2 === 0;
            const isEditing = editingId === item.id;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.3) }}
                className={`relative flex flex-col md:flex-row items-center ${
                  isEven ? 'md:flex-row-reverse' : ''
                }`}
              >
                <div
                  className="absolute left-4 md:left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-2 shadow-lg flex items-center justify-center z-20 my-auto"
                  style={{
                    backgroundColor: theme.isLight ? '#ffffff' : '#1b0a14',
                    borderColor: theme.secondaryAccentColor
                  }}
                >
                  {getIcon(item.iconName)}
                </div>

                <div className="w-full md:w-1/2 pl-12 md:pl-0 md:px-8">
                  <div className="glass-card glass-card-hover p-5 sm:p-6 relative group overflow-hidden">
                    {!isEditing ? (
                      <>
                        {!isViewMode && (
                          <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <button
                              onClick={() => startEdit(item)}
                              title="Edit milestone"
                              className="p-2 rounded-full bg-black/50 hover:bg-black/70 text-white"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteMilestone(item.id)}
                              title="Delete milestone"
                              className="p-2 rounded-full bg-black/50 hover:bg-red-600 text-white"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <div
                          className="inline-flex items-center gap-1.5 text-xs font-sans-modern font-semibold mb-2"
                          style={{ color: theme.accentColor }}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{item.date}</span>
                        </div>

                        <h3
                          className="font-serif-romantic text-2xl font-bold mb-3"
                          style={{ color: theme.textColor }}
                        >
                          {item.title}
                        </h3>

                        {item.image && (
                          <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-4 border border-white/15 shadow-md">
                            <img
                              src={item.image}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          </div>
                        )}

                        <p
                          className="font-sans-modern text-sm sm:text-base leading-relaxed"
                          style={{ color: theme.mutedTextColor }}
                        >
                          {item.description}
                        </p>
                      </>
                    ) : (
                      <div className="space-y-3 font-sans-modern">
                        <div className="flex items-center justify-between border-b border-white/15 pb-2">
                          <span className="text-xs font-semibold uppercase text-amber-300">
                            Editing Milestone
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={saveEdit}
                              className="p-1.5 rounded-md bg-emerald-600 text-white"
                              title="Save"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditForm(null);
                              }}
                              className="p-1.5 rounded-md bg-white/10 text-white"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={editForm?.title || ''}
                          onChange={(e) => setEditForm({ ...editForm!, title: e.target.value })}
                          placeholder="Milestone Title"
                          className="w-full bg-black/40 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white"
                        />
                        <input
                          type="text"
                          value={editForm?.date || ''}
                          onChange={(e) => setEditForm({ ...editForm!, date: e.target.value })}
                          placeholder="Date or Chapter"
                          className="w-full bg-black/40 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white"
                        />

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editForm?.image || ''}
                            onChange={(e) => setEditForm({ ...editForm!, image: e.target.value })}
                            placeholder="Image URL"
                            className="w-full bg-black/40 border border-white/20 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                          <label className="px-3 py-1.5 rounded-lg bg-amber-500 text-rose-950 text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1">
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

                        <textarea
                          rows={3}
                          value={editForm?.description || ''}
                          onChange={(e) =>
                            setEditForm({ ...editForm!, description: e.target.value })
                          }
                          className="w-full bg-black/40 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="hidden md:block w-1/2" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
