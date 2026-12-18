import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, X, Gift } from 'lucide-react';
import { CelebrationSettings, ThemeConfig } from '../types';

interface SurpriseModalProps {
  settings: CelebrationSettings;
  theme: ThemeConfig;
}

export const SurpriseModal: React.FC<SurpriseModalProps> = ({ settings, theme }) => {
  const [isOpen, setIsOpen] = useState(false);

  const triggerSurprise = () => {
    setIsOpen(true);
    try {
      const count = 180;
      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          origin: { y: 0.7 },
          ...opts,
          particleCount: Math.floor(count * particleRatio)
        });
      };
      fire(0.25, {
        spread: 30,
        startVelocity: 50,
        colors: [theme.buttonBgColor, theme.accentColor, theme.secondaryAccentColor]
      });
      fire(0.35, { spread: 90, decay: 0.91, scalar: 0.85 });
      fire(0.2, { spread: 110, startVelocity: 35, colors: ['#ffffff', theme.accentColor] });
    } catch {
      // Ignore confetti error in headless environment
    }
  };

  return (
    <section id="surprise" className="py-20 px-4 text-center relative max-w-3xl mx-auto">
      <motion.div
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="inline-block relative group"
      >
        <button
          onClick={triggerSurprise}
          className="relative px-9 py-5 cel-btn-primary font-sans-modern text-lg sm:text-xl font-bold shadow-2xl flex items-center gap-3 cursor-pointer"
        >
          <Gift className="w-6 h-6" />
          <span>{settings.surpriseButtonText || 'Click For A Special Surprise'}</span>
          <Sparkles className="w-5 h-5" />
        </button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl"
          >
            <motion.div
              initial={{ scale: 0.82, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.82, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full glass-modal rounded-3xl p-8 sm:p-12 text-center border border-amber-300/40 shadow-2xl overflow-hidden text-white"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div
                className="w-20 h-20 mx-auto mb-6 rounded-full p-[2px] shadow-2xl flex items-center justify-center animate-heart-beat"
                style={{
                  background: `linear-gradient(135deg, ${theme.buttonBgColor}, ${theme.accentColor})`
                }}
              >
                <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                  <Heart
                    className="w-10 h-10"
                    style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
                  />
                </div>
              </div>

              <span className="text-xs uppercase tracking-widest text-amber-300 font-sans-modern font-bold inline-block mb-3">
                {settings.surpriseBadgeText || settings.occasionName || 'Special Celebration'}
                {settings.recipientName ? ` · For ${settings.recipientName}` : ''}
              </span>

              <h2 className="font-cursive text-4xl sm:text-6xl text-rose-100 font-bold mb-5 leading-tight text-balance">
                {settings.surpriseHeadline || 'You Are Truly Cherished'}
              </h2>

              <p className="font-serif-romantic text-base sm:text-xl text-rose-100/90 italic leading-relaxed mb-8 max-w-lg mx-auto">
                {settings.surpriseBody}
              </p>

              <button
                onClick={() => setIsOpen(false)}
                className="px-8 py-3 cel-btn-primary font-sans-modern text-sm font-semibold shadow-lg hover:brightness-110"
              >
                {settings.surpriseCloseText || 'Return to Celebration'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
