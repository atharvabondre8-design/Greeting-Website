import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FutureDream, CelebrationSettings, ThemeConfig } from '../types';
import { Plus, Trash2, Sparkles } from 'lucide-react';

interface FutureDreamsProps {
  dreams: FutureDream[];
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateDreams: (updated: FutureDream[]) => void;
  isViewMode?: boolean;
}

export const FutureDreams: React.FC<FutureDreamsProps> = ({
  dreams,
  settings,
  theme,
  onUpdateDreams,
  isViewMode = false
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDream, setNewDream] = useState({ emoji: '✨', title: '', description: '' });

  const addDream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDream.title) return;
    const item: FutureDream = {
      id: `dream-${Date.now()}`,
      emoji: newDream.emoji || '✨',
      title: newDream.title,
      description: newDream.description
    };
    onUpdateDreams([...dreams, item]);
    setNewDream({ emoji: '✨', title: '', description: '' });
    setShowAddForm(false);
  };

  const deleteDream = (id: string) => {
    if (isViewMode) return;
    onUpdateDreams(dreams.filter((d) => d.id !== id));
  };

  return (
    <section id="dreams" className="py-24 px-4 relative max-w-6xl mx-auto">
      <div className="text-center mb-16 relative z-10">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.dreamsBadge || 'Looking Ahead'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: theme.textColor }}
        >
          {settings.dreamsHeading || 'Future Dreams'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-xl mx-auto italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.dreamsSubheading}
        </p>

        {!isViewMode && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-sans-modern font-semibold shadow-md transition-all"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
              borderColor: theme.cardBorderColor,
              color: theme.textColor
            }}
          >
            <Plus className="w-4 h-4" style={{ color: theme.accentColor }} />
            <span>Add Future Dream</span>
          </button>
        )}
      </div>

      {showAddForm && !isViewMode && (
        <form
          onSubmit={addDream}
          className="max-w-md mx-auto mb-12 glass-card p-5 font-sans-modern space-y-3 relative z-10"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={newDream.emoji}
              onChange={(e) => setNewDream({ ...newDream, emoji: e.target.value })}
              placeholder="Emoji"
              className="w-16 bg-black/30 border border-white/20 rounded-xl p-2 text-center text-lg text-white"
            />
            <input
              type="text"
              value={newDream.title}
              onChange={(e) => setNewDream({ ...newDream, title: e.target.value })}
              placeholder="Dream Title"
              required
              className="flex-1 bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <textarea
            rows={2}
            value={newDream.description}
            onChange={(e) => setNewDream({ ...newDream, description: e.target.value })}
            placeholder="Short details..."
            className="w-full bg-black/30 border border-white/20 rounded-xl p-2.5 text-xs text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 cel-btn-primary font-semibold text-xs shadow">
              Add Dream
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        {dreams.map((dream, index) => (
          <motion.div
            key={dream.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
            className="group glass-card glass-card-hover p-6 relative overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl p-2.5 rounded-2xl bg-white/10 border border-white/10">
                  {dream.emoji}
                </span>
                {!isViewMode && (
                  <button
                    onClick={() => deleteDream(dream.id)}
                    className="p-1.5 rounded-full bg-black/40 hover:bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove Dream"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <h3
                className="font-serif-romantic text-2xl font-bold mb-2"
                style={{ color: theme.textColor }}
              >
                {dream.title}
              </h3>

              <p
                className="font-sans-modern text-sm leading-relaxed"
                style={{ color: theme.mutedTextColor }}
              >
                {dream.description}
              </p>
            </div>

            <div
              className="mt-6 pt-3 border-t flex items-center justify-between text-[11px] font-sans-modern font-medium"
              style={{ borderColor: theme.cardBorderColor, color: theme.accentColor }}
            >
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Future Wish
              </span>
              <span>Ahead Together</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
