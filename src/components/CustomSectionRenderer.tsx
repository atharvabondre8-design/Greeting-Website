import React from 'react';
import { motion } from 'motion/react';
import { CustomSection, ThemeConfig } from '../types';
import { isSafeMediaUrl } from '../data/themes';
import { Edit2, Trash2, Quote, Calendar, Film, Sparkles, Image as ImageIcon } from 'lucide-react';

interface CustomSectionRendererProps {
  section: CustomSection;
  theme: ThemeConfig;
  isViewMode: boolean;
  onEdit?: (section: CustomSection) => void;
  onDelete?: (sectionId: string) => void;
}

function getSafeVideoEmbed(url: string): { kind: 'iframe' | 'video'; src: string } | null {
  if (!isSafeMediaUrl(url)) return null;

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      kind: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
    };
  }

  return { kind: 'video', src: url };
}

export const CustomSectionRenderer: React.FC<CustomSectionRendererProps> = ({
  section,
  theme,
  isViewMode,
  onEdit,
  onDelete
}) => {
  const safeImage = section.imageUrl && isSafeMediaUrl(section.imageUrl) ? section.imageUrl : '';
  const safeVideo = section.videoUrl ? getSafeVideoEmbed(section.videoUrl) : null;

  return (
    <section
      id={`section-${section.id}`}
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto relative"
    >
      {/* Edit Mode Floating Controls */}
      {!isViewMode && (onEdit || onDelete) && (
        <div className="flex justify-end gap-2 mb-4">
          {onEdit && (
            <button
              onClick={() => onEdit(section)}
              className="px-3.5 py-1.5 rounded-full border text-xs font-sans-modern font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity"
              style={{
                backgroundColor: theme.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
                borderColor: theme.cardBorderColor,
                color: theme.textColor
              }}
            >
              <Edit2 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
              <span>Edit Section</span>
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(section.id)}
              className="px-3.5 py-1.5 rounded-full border text-xs font-sans-modern font-semibold flex items-center gap-1.5 text-rose-300 border-rose-400/30 bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      )}

      {/* Optional Header for non-quote / non-message-card layouts */}
      {section.layout !== 'quote' && section.layout !== 'message-card' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-3"
        >
          {section.badge && (
            <span
              className="text-xs uppercase tracking-widest font-sans-modern font-semibold px-4 py-1.5 rounded-full border inline-flex items-center gap-1.5"
              style={{
                color: theme.accentColor,
                borderColor: theme.cardBorderColor,
                backgroundColor: theme.isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {section.badge}
            </span>
          )}
          <h2
            className="font-cursive text-5xl sm:text-6xl font-bold drop-shadow-md"
            style={{ color: theme.textColor }}
          >
            {section.heading}
          </h2>
          {section.subheading && (
            <p
              className="font-serif-romantic text-base sm:text-lg max-w-2xl mx-auto italic"
              style={{ color: theme.mutedTextColor }}
            >
              {section.subheading}
            </p>
          )}
        </motion.div>
      )}

      {/* Layout 1: Text Only */}
      {section.layout === 'text' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8 sm:p-12 max-w-4xl mx-auto"
        >
          <p
            className="font-serif-romantic text-lg sm:text-xl leading-relaxed whitespace-pre-line"
            style={{ color: theme.textColor }}
          >
            {section.body}
          </p>
        </motion.div>
      )}

      {/* Layout 2: Image + Text Split */}
      {section.layout === 'image-text' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
        >
          <div className="overflow-hidden rounded-2xl border aspect-[4/3] bg-black/20 flex items-center justify-center" style={{ borderColor: theme.cardBorderColor }}>
            {safeImage ? (
              <img
                src={safeImage}
                alt={section.imageCaption || section.heading}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 opacity-60">
                <ImageIcon className="w-10 h-10" />
                <span className="text-xs">No image added</span>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <p
              className="font-serif-romantic text-lg sm:text-xl leading-relaxed whitespace-pre-line"
              style={{ color: theme.textColor }}
            >
              {section.body}
            </p>
            {section.imageCaption && (
              <p className="text-xs font-sans-modern italic" style={{ color: theme.mutedTextColor }}>
                — {section.imageCaption}
              </p>
            )}
          </div>
        </motion.div>
      )}

      {/* Layout 3: Full Width Featured Photo */}
      {section.layout === 'full-image' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card p-4 sm:p-6 overflow-hidden"
        >
          <div className="relative rounded-2xl overflow-hidden max-h-[540px] bg-black/20 flex items-center justify-center">
            {safeImage ? (
              <img
                src={safeImage}
                alt={section.imageCaption || section.heading}
                className="w-full max-h-[540px] object-cover"
              />
            ) : (
              <div className="py-24 flex flex-col items-center gap-2 opacity-60">
                <ImageIcon className="w-12 h-12" />
                <span className="text-xs">No featured photo uploaded</span>
              </div>
            )}
          </div>
          {(section.imageCaption || section.body) && (
            <div className="pt-5 px-2 text-center space-y-2">
              {section.imageCaption && (
                <p className="font-serif-romantic text-lg font-semibold" style={{ color: theme.accentColor }}>
                  {section.imageCaption}
                </p>
              )}
              {section.body && (
                <p className="font-sans-modern text-sm max-w-2xl mx-auto" style={{ color: theme.mutedTextColor }}>
                  {section.body}
                </p>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* Layout 4: Multi-Photo Mini Gallery */}
      {section.layout === 'gallery' && (
        <div className="space-y-6">
          {section.body && (
            <p
              className="text-center font-sans-modern text-sm sm:text-base max-w-2xl mx-auto"
              style={{ color: theme.mutedTextColor }}
            >
              {section.body}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(section.items || []).map((item) => {
              const itemImg = item.imageUrl && isSafeMediaUrl(item.imageUrl) ? item.imageUrl : '';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="glass-card glass-card-hover overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-black/20 overflow-hidden">
                    {itemImg ? (
                      <img
                        src={itemImg}
                        alt={item.caption || item.title || section.heading}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-50">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  {(item.title || item.caption) && (
                    <div className="p-4 space-y-1">
                      {item.title && (
                        <h4 className="font-serif-romantic font-bold text-base" style={{ color: theme.textColor }}>
                          {item.title}
                        </h4>
                      )}
                      {item.caption && (
                        <p className="text-xs font-sans-modern" style={{ color: theme.mutedTextColor }}>
                          {item.caption}
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Layout 5: Quote Highlight */}
      {section.layout === 'quote' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-10 sm:p-16 text-center max-w-4xl mx-auto relative overflow-hidden"
        >
          <Quote
            className="w-10 h-10 mx-auto mb-5 opacity-70"
            style={{ color: theme.accentColor }}
          />
          {section.heading && (
            <p
              className="text-xs uppercase tracking-widest font-sans-modern font-semibold mb-4"
              style={{ color: theme.accentColor }}
            >
              {section.heading}
            </p>
          )}
          <blockquote
            className="font-serif-romantic text-2xl sm:text-4xl italic leading-relaxed mb-6"
            style={{ color: theme.textColor }}
          >
            “{section.body}”
          </blockquote>
          {section.quoteAuthor && (
            <p className="font-cursive text-3xl" style={{ color: theme.secondaryAccentColor }}>
              — {section.quoteAuthor}
            </p>
          )}
        </motion.div>
      )}

      {/* Layout 6: Video Tribute */}
      {section.layout === 'video' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-5 sm:p-8 max-w-4xl mx-auto space-y-5"
        >
          <div className="aspect-video rounded-2xl overflow-hidden bg-black/40 border flex items-center justify-center" style={{ borderColor: theme.cardBorderColor }}>
            {safeVideo?.kind === 'iframe' ? (
              <iframe
                src={safeVideo.src}
                title={section.heading}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : safeVideo?.kind === 'video' ? (
              <video
                src={safeVideo.src}
                controls
                playsInline
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 opacity-60">
                <Film className="w-10 h-10" />
                <span className="text-xs font-sans-modern">Add a YouTube, Vimeo, or uploaded MP4 video link</span>
              </div>
            )}
          </div>
          {section.body && (
            <p className="font-serif-romantic text-center text-base sm:text-lg" style={{ color: theme.mutedTextColor }}>
              {section.body}
            </p>
          )}
        </motion.div>
      )}

      {/* Layout 7: Custom Timeline / Milestones */}
      {section.layout === 'timeline' && (
        <div className="max-w-4xl mx-auto space-y-6">
          {section.body && (
            <p className="text-center font-sans-modern text-sm mb-6" style={{ color: theme.mutedTextColor }}>
              {section.body}
            </p>
          )}
          <div className="relative pl-6 sm:pl-8 border-l-2 space-y-6" style={{ borderColor: theme.cardBorderColor }}>
            {(section.items || []).map((item) => {
              const itemImg = item.imageUrl && isSafeMediaUrl(item.imageUrl) ? item.imageUrl : '';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="glass-card p-5 sm:p-6 relative"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full absolute -left-[31px] sm:-left-[39px] top-7 border-2"
                    style={{
                      backgroundColor: theme.accentColor,
                      borderColor: theme.textColor
                    }}
                  />
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    {itemImg && (
                      <img
                        src={itemImg}
                        alt={item.title || 'Milestone'}
                        className="w-full sm:w-32 h-28 object-cover rounded-xl shrink-0"
                      />
                    )}
                    <div className="space-y-1.5 flex-1">
                      {item.date && (
                        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: theme.accentColor }}>
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{item.date}</span>
                        </div>
                      )}
                      {item.title && (
                        <h4 className="font-serif-romantic text-xl font-bold" style={{ color: theme.textColor }}>
                          {item.title}
                        </h4>
                      )}
                      {item.description && (
                        <p className="text-sm font-sans-modern leading-relaxed" style={{ color: theme.mutedTextColor }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Layout 8: Special Message Card */}
      {section.layout === 'message-card' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8 sm:p-14 max-w-3xl mx-auto text-center border-2 space-y-5"
          style={{ borderColor: theme.accentColor }}
        >
          {section.badge && (
            <span
              className="text-xs uppercase tracking-widest font-sans-modern font-semibold px-4 py-1.5 rounded-full border inline-block"
              style={{
                color: theme.accentColor,
                borderColor: theme.cardBorderColor,
                backgroundColor: theme.isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'
              }}
            >
              {section.badge}
            </span>
          )}
          <h2 className="font-cursive text-5xl sm:text-6xl font-bold" style={{ color: theme.textColor }}>
            {section.heading}
          </h2>
          {section.subheading && (
            <p className="font-serif-romantic italic text-base" style={{ color: theme.mutedTextColor }}>
              {section.subheading}
            </p>
          )}
          <p
            className="font-serif-romantic text-lg sm:text-xl leading-relaxed whitespace-pre-line pt-2"
            style={{ color: theme.textColor }}
          >
            {section.body}
          </p>
          {section.quoteAuthor && (
            <p className="font-cursive text-3xl pt-3" style={{ color: theme.accentColor }}>
              {section.quoteAuthor}
            </p>
          )}
        </motion.div>
      )}
    </section>
  );
};
