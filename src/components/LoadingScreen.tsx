import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  recipientName: string;
  occasionName?: string;
  onLoaded?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  recipientName,
  occasionName,
  onLoaded
}) => {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setLoading(false);
            if (onLoaded) onLoaded();
          }, 250);
          return 100;
        }
        return prev + 10;
      });
    }, 35);

    return () => clearInterval(timer);
  }, [onLoaded]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-xl px-4"
          style={{
            backgroundColor: 'rgba(18, 8, 18, 0.96)',
            color: '#fff1f2'
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="relative mb-6"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-600 to-amber-400 p-[2px] shadow-2xl flex items-center justify-center">
              <div className="w-full h-full bg-rose-950 rounded-full flex items-center justify-center">
                <Heart className="w-10 h-10 text-rose-400 fill-rose-500/80" />
              </div>
            </div>
          </motion.div>

          <h2 className="font-cursive text-4xl sm:text-5xl text-rose-100 mb-2 text-center">
            For {recipientName || 'Someone Special'}
          </h2>
          <p className="font-sans-modern text-xs sm:text-sm text-rose-300/80 mb-6 tracking-widest uppercase flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{occasionName || 'Preparing Celebration'}</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          </p>

          <div className="w-56 max-w-xs h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="font-mono text-xs text-rose-300/70 mt-2 tabular-nums">{progress}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
