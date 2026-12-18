import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles, ChevronDown, Star, Flower2, Cake, Crown } from 'lucide-react';
import { CelebrationSettings, ThemeConfig } from '../types';

interface HeroProps {
  settings: CelebrationSettings;
  theme: ThemeConfig;
  nextSectionHref?: string;
}

export const Hero: React.FC<HeroProps> = ({ settings, theme, nextSectionHref = '#story' }) => {
  const renderIcon = () => {
    const cls = 'w-4 h-4';
    const style = { color: theme.accentColor };
    switch (theme.decorativeIcon) {
      case 'star':
        return <Star className={cls} style={style} />;
      case 'flower':
        return <Flower2 className={cls} style={style} />;
      case 'cake':
        return <Cake className={cls} style={style} />;
      case 'crown':
        return <Crown className={cls} style={style} />;
      case 'heart':
        return <Heart className={cls} style={{ ...style, fill: theme.secondaryAccentColor }} />;
      default:
        return <Sparkles className={cls} style={style} />;
    }
  };

  const badgeText =
    settings.heroBadgeText ||
    `${settings.occasionName || 'Celebration'} · ${settings.recipientName || 'Someone Special'}`;

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16 px-4"
    >
      {/* Subtle Decorative Ambient Glow */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] sm:w-[44rem] h-[28rem] sm:h-[44rem] rounded-full blur-[130px] pointer-events-none opacity-25"
        style={{ backgroundColor: theme.secondaryAccentColor }}
      />

      {/* Main Hero Container */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4 sm:px-6">
        {/* Eyebrow Occasion Line */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 glass-card text-xs sm:text-sm font-sans-modern font-medium mb-6"
          style={{ color: theme.mutedTextColor }}
        >
          {renderIcon()}
          <span>{badgeText}</span>
          {settings.celebrationDate && (
            <>
              <span aria-hidden="true">·</span>
              <span>{settings.celebrationDate}</span>
            </>
          )}
        </motion.div>

        {/* Hero Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="font-cursive text-5xl sm:text-7xl md:text-8xl font-bold leading-tight mb-6 text-balance"
          style={{ color: theme.textColor }}
        >
          {settings.heroTitle || `Celebrating ${settings.recipientName || 'You'}`}
        </motion.h1>

        {/* Hero Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-serif-romantic text-lg sm:text-xl md:text-2xl leading-relaxed max-w-2xl mx-auto mb-5 italic"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.heroSubheading}
        </motion.p>

        {/* Personal Introductory Message */}
        {settings.introMessage && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-sans-modern text-sm sm:text-base max-w-xl mx-auto mb-10 opacity-85"
            style={{ color: theme.textColor }}
          >
            {settings.introMessage}
          </motion.p>
        )}

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href={nextSectionHref}
            className="group relative inline-flex items-center gap-3 px-8 py-4 cel-btn-primary font-sans-modern text-base font-semibold shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 overflow-hidden"
          >
            <Heart className="w-5 h-5" style={{ fill: 'currentColor' }} />
            <span>{settings.heroCtaLabel || 'Explore Our Celebration'}</span>
            <ChevronDown className="w-5 h-5" />
          </a>
        </motion.div>
      </div>

      {/* Bottom Scroll Indicator */}
      <motion.a
        href={nextSectionHref}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 cursor-pointer opacity-70 hover:opacity-100"
        style={{ color: theme.mutedTextColor }}
      >
        <span className="text-[11px] tracking-widest uppercase font-sans-modern font-semibold">
          Scroll Down
        </span>
        <ChevronDown className="w-4 h-4" />
      </motion.a>
    </section>
  );
};
