import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, Edit2, Check } from 'lucide-react';
import { CelebrationSettings, ThemeConfig } from '../types';

interface HeartfeltLetterProps {
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateLetter: (
    heading: string,
    greeting: string,
    body: string,
    signature: string
  ) => void;
  isViewMode?: boolean;
}

export const HeartfeltLetter: React.FC<HeartfeltLetterProps> = ({
  settings,
  theme,
  onUpdateLetter,
  isViewMode = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editHeading, setEditHeading] = useState(settings.letterHeading);
  const [editGreeting, setEditGreeting] = useState(settings.letterGreeting || '');
  const [editBody, setEditBody] = useState(settings.letterBody);
  const [editSignature, setEditSignature] = useState(settings.letterSignature);

  useEffect(() => {
    setEditHeading(settings.letterHeading);
    setEditGreeting(settings.letterGreeting || `Dear ${settings.recipientName || 'Friend'},`);
    setEditBody(settings.letterBody);
    setEditSignature(settings.letterSignature);
  }, [settings]);

  const handleSave = () => {
    onUpdateLetter(editHeading, editGreeting, editBody, editSignature);
    setIsEditing(false);
  };

  return (
    <section id="letter" className="py-24 px-4 relative max-w-4xl mx-auto">
      <div className="text-center mb-12 relative z-10">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.letterBadge || 'From My Heart To Yours'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-2"
          style={{ color: theme.textColor }}
        >
          {settings.letterHeading || 'Personal Letter'}
        </h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative glass-card p-8 sm:p-12 overflow-hidden"
      >
        <div
          className="hidden sm:flex absolute top-7 right-7 w-14 h-14 rounded-full p-[2px] shadow-xl items-center justify-center rotate-12"
          style={{
            background: `linear-gradient(135deg, ${theme.buttonBgColor}, ${theme.accentColor})`
          }}
        >
          <div
            className="w-full h-full rounded-full flex items-center justify-center"
            style={{ backgroundColor: theme.isLight ? '#fff' : '#1f0b16' }}
          >
            <Heart
              className="w-6 h-6"
              style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
            />
          </div>
        </div>

        {!isEditing && !isViewMode && (
          <button
            onClick={() => setIsEditing(true)}
            className="mb-4 px-3.5 py-1.5 rounded-full border text-xs font-sans-modern flex items-center gap-1.5 shadow-sm"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
              borderColor: theme.cardBorderColor,
              color: theme.textColor
            }}
          >
            <Edit2 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Edit Letter</span>
          </button>
        )}

        {!isEditing ? (
          <div className="space-y-6">
            <p
              className="font-handwriting text-3xl sm:text-4xl"
              style={{ color: theme.accentColor }}
            >
              {settings.letterGreeting || `Dear ${settings.recipientName || 'Someone Special'},`}
            </p>

            <div
              className="font-serif-romantic text-base sm:text-xl leading-relaxed whitespace-pre-line tracking-wide"
              style={{ color: theme.textColor }}
            >
              {settings.letterBody}
            </div>

            <div
              className="pt-8 border-t flex flex-col items-end"
              style={{ borderColor: theme.cardBorderColor }}
            >
              <span
                className="font-sans-modern text-xs uppercase tracking-widest mb-1"
                style={{ color: theme.mutedTextColor }}
              >
                {settings.letterClosing || 'With All My Love'}
              </span>
              <p
                className="font-handwriting text-4xl sm:text-5xl"
                style={{ color: theme.accentColor }}
              >
                {settings.letterSignature || settings.senderName || 'Always & Forever'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 font-sans-modern">
            <div>
              <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
                Letter Heading
              </label>
              <input
                type="text"
                value={editHeading}
                onChange={(e) => setEditHeading(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
                Greeting Line
              </label>
              <input
                type="text"
                value={editGreeting}
                onChange={(e) => setEditGreeting(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
                Personal Message
              </label>
              <textarea
                rows={8}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-xl p-3 text-sm text-white font-serif-romantic leading-relaxed"
              />
            </div>

            <div>
              <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
                Signature Line
              </label>
              <input
                type="text"
                value={editSignature}
                onChange={(e) => setEditSignature(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Letter</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
};
