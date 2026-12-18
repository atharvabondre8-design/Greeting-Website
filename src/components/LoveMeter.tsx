import React, { useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, Zap } from 'lucide-react';
import { ThemeConfig } from '../types';

interface LoveMeterProps {
  theme?: ThemeConfig;
}

export const LoveMeter: React.FC<LoveMeterProps> = ({ theme }) => {
  const [level, setLevel] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);

  const startLoveCalculation = () => {
    if (isCalculating) return;
    setIsCalculating(true);
    setHasCompleted(false);
    setLevel(0);

    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 4;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setLevel(100);
        setIsCalculating(false);
        setHasCompleted(true);
        triggerConfettiFireworks();
      } else {
        setLevel(current);
      }
    }, 100);
  };

  const triggerConfettiFireworks = () => {
    const duration = 2600;
    const animationEnd = Date.now() + duration;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }
      const particleCount = 45 * (timeLeft / duration);
      try {
        confetti({
          particleCount,
          startVelocity: 30,
          spread: 360,
          origin: { x: Math.random(), y: Math.random() - 0.2 },
          colors: [
            theme?.buttonBgColor || '#f43f5e',
            theme?.secondaryAccentColor || '#fb7185',
            theme?.accentColor || '#ffd700',
            '#ffffff'
          ]
        });
      } catch {
        // Ignore in headless environments
      }
    }, 250);
  };

  return (
    <section id="meter" className="py-24 px-4 relative max-w-4xl mx-auto">
      <div className="glass-card p-8 sm:p-12 text-center relative overflow-hidden">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold px-4 py-1.5 rounded-full border inline-block mb-3"
          style={{
            color: theme?.accentColor || '#fbbf24',
            borderColor: theme?.cardBorderColor || 'rgba(255,255,255,0.2)',
            backgroundColor: theme?.isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'
          }}
        >
          Interactive Keepsake Widget
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-3 drop-shadow-md"
          style={{ color: theme?.textColor }}
        >
          Love & Appreciation Meter
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-md mx-auto italic mb-8"
          style={{ color: theme?.mutedTextColor }}
        >
          Measuring the warmth, gratitude, and joy behind this celebration...
        </p>

        <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto mb-8 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full p-[3px] shadow-xl animate-pulse"
            style={{
              background: `linear-gradient(135deg, ${theme?.buttonBgColor || '#e11d48'}, ${
                theme?.accentColor || '#fbbf24'
              })`
            }}
          />

          <div
            className="w-full h-full rounded-full flex flex-col items-center justify-center p-4 relative z-10 border"
            style={{
              backgroundColor: theme?.isLight ? '#ffffff' : '#160812',
              borderColor: theme?.cardBorderColor || 'rgba(255,255,255,0.2)'
            }}
          >
            <Heart
              className={`w-12 h-12 mb-2 transition-transform duration-300 ${
                isCalculating ? 'animate-bounce' : 'animate-heart-beat'
              }`}
              style={{
                color: theme?.secondaryAccentColor || '#f43f5e',
                fill: theme?.secondaryAccentColor || '#f43f5e'
              }}
            />

            <span
              className="font-mono text-4xl sm:text-5xl font-bold"
              style={{ color: theme?.accentColor || '#fbbf24' }}
            >
              {level}%
            </span>

            <span
              className="font-sans-modern text-[11px] uppercase tracking-widest mt-1"
              style={{ color: theme?.mutedTextColor }}
            >
              {isCalculating ? 'Calculating...' : hasCompleted ? 'Off the Charts!' : 'Tap Calculate'}
            </span>
          </div>
        </div>

        <div
          className="max-w-md mx-auto h-4 rounded-full p-[2px] border mb-8 overflow-hidden shadow-inner"
          style={{
            backgroundColor: theme?.isLight ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.35)',
            borderColor: theme?.cardBorderColor || 'rgba(255,255,255,0.2)'
          }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              width: `${level}%`,
              background: `linear-gradient(90deg, ${theme?.buttonBgColor || '#e11d48'}, ${
                theme?.accentColor || '#fbbf24'
              })`
            }}
            transition={{ ease: 'easeOut' }}
          />
        </div>

        {hasCompleted && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-8 p-4 rounded-2xl border font-serif-romantic text-xl sm:text-2xl font-bold"
            style={{
              backgroundColor: theme?.isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.07)',
              borderColor: theme?.accentColor || 'rgba(251,191,36,0.4)',
              color: theme?.accentColor || '#fde68a'
            }}
          >
            "Infinite Appreciation — This celebration breaks every scale!"
          </motion.div>
        )}

        <button
          onClick={startLoveCalculation}
          disabled={isCalculating}
          className="px-8 py-4 cel-btn-primary font-sans-modern text-base font-semibold shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 mx-auto disabled:opacity-50"
        >
          <Zap className="w-5 h-5" />
          <span>{isCalculating ? 'Measuring...' : 'Calculate Celebration Level'}</span>
        </button>
      </div>
    </section>
  );
};
