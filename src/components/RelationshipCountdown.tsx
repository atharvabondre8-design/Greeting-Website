import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';
import { CelebrationSettings, ThemeConfig } from '../types';

interface RelationshipCountdownProps {
  settings: CelebrationSettings;
  theme: ThemeConfig;
  onUpdateDate: (newDate: string, mode: 'since' | 'until') => void;
  isViewMode?: boolean;
}

export const RelationshipCountdown: React.FC<RelationshipCountdownProps> = ({
  settings,
  theme,
  onUpdateDate,
  isViewMode = false
}) => {
  const [timeUnits, setTimeUnits] = useState({
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const targetDateStr = settings.relationshipStartDate || `${settings.celebrationDate || '2024-06-15'}T00:00:00`;
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [inputDate, setInputDate] = useState(targetDateStr.split('T')[0] || '2024-06-15');
  const [mode, setMode] = useState<'since' | 'until'>(settings.countdownMode || 'since');

  useEffect(() => {
    setMode(settings.countdownMode || 'since');
    setInputDate((settings.relationshipStartDate || settings.celebrationDate || '2024-06-15').split('T')[0]);
  }, [settings.countdownMode, settings.relationshipStartDate, settings.celebrationDate]);

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(targetDateStr).getTime();
      const now = Date.now();
      const diff =
        (settings.countdownMode || 'since') === 'until'
          ? Math.max(0, target - now)
          : Math.max(0, now - target);

      const seconds = Math.floor((diff / 1000) % 60);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

      const daysTotal = Math.floor(diff / (1000 * 60 * 60 * 24));
      const years = Math.floor(daysTotal / 365);
      const months = Math.floor((daysTotal % 365) / 30);
      const days = Math.floor((daysTotal % 365) % 30);

      setTimeUnits({ years, months, days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [targetDateStr, settings.countdownMode]);

  const handleSaveDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputDate) return;
    onUpdateDate(`${inputDate}T00:00:00`, mode);
    setIsEditingDate(false);
  };

  const cards = [
    { label: 'Years', value: timeUnits.years },
    { label: 'Months', value: timeUnits.months },
    { label: 'Days', value: timeUnits.days },
    { label: 'Hours', value: timeUnits.hours },
    { label: 'Minutes', value: timeUnits.minutes },
    { label: 'Seconds', value: timeUnits.seconds }
  ];

  return (
    <section id="countdown" className="py-24 px-4 relative max-w-5xl mx-auto">
      <div className="text-center mb-14 relative z-10">
        <span
          className="text-xs uppercase tracking-widest font-sans-modern font-semibold inline-block mb-3"
          style={{ color: theme.accentColor }}
        >
          {settings.countdownBadge || 'Every Second Counts'}
        </span>
        <h2
          className="font-cursive text-5xl sm:text-6xl font-bold mb-3"
          style={{ color: theme.textColor }}
        >
          {settings.countdownHeading || 'Time & Milestones'}
        </h2>
        <p
          className="font-serif-romantic text-base sm:text-lg max-w-lg mx-auto italic mb-4"
          style={{ color: theme.mutedTextColor }}
        >
          {settings.countdownSubheading}
        </p>

        {!isViewMode && (
          <button
            onClick={() => setIsEditingDate(!isEditingDate)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-xs font-sans-modern"
            style={{
              backgroundColor: theme.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
              borderColor: theme.cardBorderColor,
              color: theme.textColor
            }}
          >
            <Calendar className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span>Edit Date & Mode</span>
          </button>
        )}
      </div>

      {isEditingDate && !isViewMode && (
        <form
          onSubmit={handleSaveDate}
          className="max-w-lg mx-auto mb-10 glass-card p-5 font-sans-modern flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
              Milestone / Event Date
            </label>
            <input
              type="date"
              value={inputDate}
              onChange={(e) => setInputDate(e.target.value)}
              className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs block mb-1" style={{ color: theme.mutedTextColor }}>
              Counter Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'since' | 'until')}
              className="w-full bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-sm text-white"
            >
              <option value="since" className="bg-slate-900">Time Since Date</option>
              <option value="until" className="bg-slate-900">Countdown To Date</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-2 px-4 cel-btn-primary text-xs font-semibold shadow"
          >
            Update
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 relative z-10">
        {cards.map((unit, idx) => (
          <motion.div
            key={unit.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="glass-card glass-card-hover p-5 text-center relative overflow-hidden"
          >
            <div
              className="font-mono tabular-nums text-4xl sm:text-5xl font-bold mb-1"
              style={{ color: theme.accentColor }}
            >
              {String(unit.value).padStart(2, '0')}
            </div>
            <div
              className="font-sans-modern text-xs font-semibold uppercase tracking-wider"
              style={{ color: theme.mutedTextColor }}
            >
              {unit.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
