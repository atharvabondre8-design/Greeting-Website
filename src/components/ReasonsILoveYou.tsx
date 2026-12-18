import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LoveReason, CelebrationSettings, ThemeConfig } from '../types';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';

interface ReasonsILoveYouProps {
  reasons: LoveReason[];
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateReasons: (updated: LoveReason[]) => void;
  isViewMode?: boolean;
}

export const ReasonsILoveYou: React.FC<ReasonsILoveYouProps> = ({
  reasons,
  settings,
  theme,
  onUpdateReasons,
  isViewMode = false
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editEmoji, setEditEmoji] = useState('✨');

  const [newText, setNewText] = useState('');
  const [newEmoji, setNewEmoji] = useState('✨');
  const [showAddForm, setShowAddForm] = useState(false);

  const startEdit = (item: LoveReason) => {
    if (isViewMode) return;
    setEditingId(item.id);
    setEditText(item.text);
    setEditEmoji(item.emoji);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onUpdateReasons(
      reasons.map((r) => (r.id === id ? { ...r, text: editText, emoji: editEmoji } : r))
    );
    setEditingId(null);
  };

  const deleteReason = (id: string) => {
    if (isViewMode) return;
    onUpdateReasons(reasons.filter((r) => r.id !== id));
  };

  const addReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const item: LoveReason = {
      id: `reason-${Date.now()}`,
      emoji: newEmoji || '✨',
      text: newText.trim()
    };
    onUpdateReasons([...reasons, item]);
    setNewText('');
    setShowAddForm(false);
  };

  return (
    <section id="reasons" className="py-24 px-4 relative max-w-6xl mx-auto">
      <div className="text-center mb-16 relative z-10">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.reasonsBadge || 'Endless Gratitude'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: theme.textColor }}
        >
          {settings.reasonsHeading || 'Reasons I Appreciate You'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-xl mx-auto italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.reasonsSubheading}
        </p>

        {!isViewMode && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 cel-btn-primary text-xs font-sans-modern font-semibold shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Another Reason</span>
          </button>
        )}
      </div>

      {showAddForm && !isViewMode && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          onSubmit={addReason}
          className="max-w-md mx-auto mb-12 glass-card p-5 font-sans-modern space-y-3"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={newEmoji}
              onChange={(e) => setNewEmoji(e.target.value)}
              placeholder="Emoji"
              className="w-16 bg-black/30 border border-white/20 rounded-xl px-2 py-2 text-center text-lg text-white"
            />
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Write something you appreciate..."
              required
              className="flex-1 bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 cel-btn-primary font-semibold text-xs shadow">
              Save
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        {reasons.map((item, index) => {
          const isEditing = editingId === item.id;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
              className="group glass-card glass-card-hover p-6 relative flex flex-col justify-between overflow-hidden min-h-[140px]"
            >
              {!isEditing ? (
                <>
                  <div className="flex items-start gap-3">
                    <span className="text-3xl select-none">{item.emoji}</span>
                    <p
                      className="font-serif-romantic text-lg sm:text-xl leading-snug font-medium"
                      style={{ color: theme.textColor }}
                    >
                      {item.text}
                    </p>
                  </div>

                  {!isViewMode ? (
                    <div
                      className="mt-4 pt-3 border-t flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{ borderColor: theme.cardBorderColor }}
                    >
                      <span
                        className="text-[11px] font-mono tabular-nums"
                        style={{ color: theme.mutedTextColor }}
                      >
                        #{index + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => startEdit(item)}
                          title="Edit"
                          className="p-1.5 rounded-full hover:bg-white/10"
                          style={{ color: theme.textColor }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteReason(item.id)}
                          title="Delete"
                          className="p-1.5 rounded-full hover:bg-red-600/60"
                          style={{ color: theme.textColor }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="mt-4 pt-2 border-t text-right"
                      style={{ borderColor: theme.cardBorderColor }}
                    >
                      <span
                        className="text-[11px] font-mono tabular-nums"
                        style={{ color: theme.mutedTextColor }}
                      >
                        #{index + 1}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3 font-sans-modern">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editEmoji}
                      onChange={(e) => setEditEmoji(e.target.value)}
                      className="w-12 bg-black/40 border border-white/20 rounded-lg p-1 text-center text-sm text-white"
                    />
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/20 rounded-lg px-2 py-1 text-sm text-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 rounded bg-white/10 text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => saveEdit(item.id)}
                      className="p-1 rounded bg-emerald-600 text-white"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
