import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { CelebrationSettings, ThemeConfig } from '../types';

interface FinalSectionProps {
  settings: CelebrationSettings;
  theme: ThemeConfig;
}

export const FinalSection: React.FC<FinalSectionProps> = ({ settings, theme }) => {
  return (
    <footer
      id="final"
      className="relative pt-24 pb-16 px-4 border-t overflow-hidden"
      style={{ borderColor: theme.cardBorderColor }}
    >
      <div className="max-w-4xl mx-auto text-center relative z-10 space-y-8">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="w-20 h-20 mx-auto rounded-full p-[2px] shadow-2xl flex items-center justify-center animate-heart-beat"
          style={{
            background: `linear-gradient(135deg, ${theme.buttonBgColor}, ${theme.accentColor})`
          }}
        >
          <div
            className="w-full h-full rounded-full flex items-center justify-center"
            style={{ backgroundColor: theme.isLight ? '#ffffff' : '#160812' }}
          >
            <Heart
              className="w-10 h-10"
              style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
            />
          </div>
        </motion.div>

        <motion.blockquote
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="font-serif-romantic text-3xl sm:text-4xl md:text-5xl font-normal italic leading-snug text-balance"
          style={{ color: theme.textColor }}
        >
          {settings.finalQuote}
        </motion.blockquote>

        <motion.h3
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="font-cursive text-5xl sm:text-6xl font-bold"
          style={{ color: theme.accentColor }}
        >
          {settings.finalHeadline || settings.occasionName || 'Celebrating You'}
        </motion.h3>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="font-sans-modern text-sm sm:text-base tracking-wider uppercase font-medium"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.finalSubtext ||
            `Crafted with love for ${settings.recipientName || 'You'}${
              settings.senderName ? ` · From ${settings.senderName}` : ''
            }`}
        </motion.p>

        <div
          className="w-24 h-[1px] mx-auto my-6 opacity-40"
          style={{ backgroundColor: theme.accentColor }}
        />

        <div
          className="flex items-center justify-center gap-2 text-xs font-sans-modern"
          style={{ color: theme.mutedTextColor }}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
          <span>{settings.finalFooterNote || 'Memories crafted to last forever.'}</span>
          <Heart
            className="w-3.5 h-3.5"
            style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
          />
        </div>
      </div>
    </footer>
  );
};
