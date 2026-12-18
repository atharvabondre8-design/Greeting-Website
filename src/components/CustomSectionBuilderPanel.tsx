import React, { useState } from 'react';
import {
  CustomSection,
  CustomSectionItem,
  CustomSectionLayout,
  SectionConfig
} from '../types';
import { uploadCloudMedia } from '../services/mediaService';
import {
  Plus,
  Trash2,
  Edit2,
  Upload,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Quote,
  Film,
  Calendar,
  Mail,
  Maximize2,
  Check,
  X
} from 'lucide-react';

interface CustomSectionBuilderPanelProps {
  customSections: CustomSection[];
  sections: SectionConfig[];
  initialEditSectionId?: string | null;
  onAddCustomSection: (section: CustomSection) => void;
  onUpdateCustomSection: (section: CustomSection) => void;
  onDeleteCustomSection: (sectionId: string) => void;
}

const LAYOUT_OPTIONS: {
  id: CustomSectionLayout;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  { id: 'text', label: 'Text Story', desc: 'Clean editorial text block', icon: <FileText className="w-4 h-4" /> },
  { id: 'image-text', label: 'Image + Text', desc: 'Side-by-side photo & story', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'full-image', label: 'Full Photo', desc: 'Wide showcase photo & caption', icon: <Maximize2 className="w-4 h-4" /> },
  { id: 'gallery', label: 'Mini Gallery', desc: 'Grid of multiple photos', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'quote', label: 'Quote Block', desc: 'Highlighted quote & author', icon: <Quote className="w-4 h-4" /> },
  { id: 'video', label: 'Video Tribute', desc: 'Upload MP4 or YouTube/Vimeo', icon: <Film className="w-4 h-4" /> },
  { id: 'timeline', label: 'Custom Timeline', desc: 'Vertical milestone items', icon: <Calendar className="w-4 h-4" /> },
  { id: 'message-card', label: 'Message Card', desc: 'Framed special dedication card', icon: <Mail className="w-4 h-4" /> }
];

function createEmptySection(layout: CustomSectionLayout = 'image-text'): CustomSection {
  return {
    id: `csec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    layout,
    badge: 'Special Chapter',
    heading: 'A Special Moment',
    subheading: 'Add a warm subtitle or reflection here.',
    body: 'Share a story, memory, toast, or meaningful note that deserves its own dedicated section.',
    imageUrl: '',
    imageCaption: '',
    videoUrl: '',
    quoteAuthor: '',
    items: []
  };
}

export const CustomSectionBuilderPanel: React.FC<CustomSectionBuilderPanelProps> = ({
  customSections,
  initialEditSectionId,
  onAddCustomSection,
  onUpdateCustomSection,
  onDeleteCustomSection
}) => {
  const initialSelected =
    (initialEditSectionId && customSections.find((c) => c.id === initialEditSectionId)) || null;

  const [editing, setEditing] = useState<CustomSection | null>(initialSelected);
  const [isNew, setIsNew] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const startCreate = (layout: CustomSectionLayout = 'image-text') => {
    setEditing(createEmptySection(layout));
    setIsNew(true);
    setUploadError(null);
  };

  const startEdit = (sec: CustomSection) => {
    setEditing({ ...sec, items: sec.items ? sec.items.map((i) => ({ ...i })) : [] });
    setIsNew(false);
    setUploadError(null);
  };

  const handleSave = () => {
    if (!editing) return;
    const clean: CustomSection = {
      ...editing,
      heading: editing.heading.trim() || 'Custom Section'
    };
    if (isNew) {
      onAddCustomSection(clean);
    } else {
      onUpdateCustomSection(clean);
    }
    setEditing(null);
    setIsNew(false);
  };

  const handleUploadPrimaryMedia = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'imageUrl' | 'videoUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const url = await uploadCloudMedia(file, target === 'videoUrl' ? 'videos' : 'images');
      setEditing({ ...editing, [target]: url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const addChildItem = () => {
    if (!editing) return;
    const newItem: CustomSectionItem = {
      id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      title: editing.layout === 'timeline' ? 'Milestone Title' : 'Photo Title',
      date: editing.layout === 'timeline' ? 'Date' : '',
      imageUrl: '',
      caption: '',
      description: ''
    };
    setEditing({
      ...editing,
      items: [...(editing.items || []), newItem]
    });
  };

  const updateChildItem = (id: string, patch: Partial<CustomSectionItem>) => {
    if (!editing) return;
    setEditing({
      ...editing,
      items: (editing.items || []).map((item) => (item.id === id ? { ...item, ...patch } : item))
    });
  };

  const removeChildItem = (id: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      items: (editing.items || []).filter((item) => item.id !== id)
    });
  };

  const handleUploadItemImage = async (
    itemId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const url = await uploadCloudMedia(file, 'images');
      updateChildItem(itemId, { imageUrl: url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  if (editing) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div>
            <h3 className="font-serif-romantic text-xl font-bold text-white">
              {isNew ? 'Create Your Own Section' : `Edit "${editing.heading}"`}
            </h3>
            <p className="text-xs text-rose-200/70">
              Choose a layout, customize copy, and upload photos or video.
            </p>
          </div>
          <button
            onClick={() => {
              setEditing(null);
              setIsNew(false);
            }}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-rose-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Layout Selector */}
        <div>
          <label className="text-xs font-semibold text-amber-300 uppercase tracking-wider block mb-2">
            Section Layout
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LAYOUT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEditing({ ...editing, layout: opt.id })}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  editing.layout === opt.id
                    ? 'bg-rose-500/20 border-amber-300 text-white'
                    : 'bg-black/25 border-white/10 text-rose-200/80 hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200 mb-0.5">
                  {opt.icon}
                  <span>{opt.label}</span>
                </div>
                <p className="text-[11px] text-rose-200/60 leading-tight">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Common Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-rose-200 font-semibold block mb-1">Badge Label</label>
            <input
              type="text"
              value={editing.badge || ''}
              onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
              placeholder="e.g. Special Tribute"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>
          <div>
            <label className="text-xs text-rose-200 font-semibold block mb-1">Section Heading</label>
            <input
              type="text"
              value={editing.heading}
              onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
              placeholder="Section Heading"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>
        </div>

        {editing.layout !== 'quote' && (
          <div>
            <label className="text-xs text-rose-200 font-semibold block mb-1">Subheading (Optional)</label>
            <input
              type="text"
              value={editing.subheading || ''}
              onChange={(e) => setEditing({ ...editing, subheading: e.target.value })}
              placeholder="A short italic subheading"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>
        )}

        <div>
          <label className="text-xs text-rose-200 font-semibold block mb-1">
            {editing.layout === 'quote' ? 'Quote Text' : 'Main Content / Story'}
          </label>
          <textarea
            rows={4}
            value={editing.body}
            onChange={(e) => setEditing({ ...editing, body: e.target.value })}
            placeholder="Write your heartfelt message or description..."
            className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300 leading-relaxed"
          />
        </div>

        {(editing.layout === 'quote' || editing.layout === 'message-card') && (
          <div>
            <label className="text-xs text-rose-200 font-semibold block mb-1">
              {editing.layout === 'quote' ? 'Quote Author' : 'Card Signature'}
            </label>
            <input
              type="text"
              value={editing.quoteAuthor || ''}
              onChange={(e) => setEditing({ ...editing, quoteAuthor: e.target.value })}
              placeholder="e.g. With Love"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>
        )}

        {/* Single Image Upload for image-text / full-image */}
        {(editing.layout === 'image-text' || editing.layout === 'full-image') && (
          <div className="bg-black/30 rounded-2xl p-4 border border-white/10 space-y-3">
            <label className="text-xs text-amber-300 font-semibold block">Featured Photo</label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-amber-300" />
                <span>{isUploading ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadPrimaryMedia(e, 'imageUrl')}
                />
              </label>
              <input
                type="url"
                value={editing.imageUrl || ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                placeholder="Or paste https:// image URL"
                className="flex-1 min-w-[200px] bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
              />
            </div>
            <input
              type="text"
              value={editing.imageCaption || ''}
              onChange={(e) => setEditing({ ...editing, imageCaption: e.target.value })}
              placeholder="Photo caption (optional)"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>
        )}

        {/* Video Upload/Link for video layout */}
        {editing.layout === 'video' && (
          <div className="bg-black/30 rounded-2xl p-4 border border-white/10 space-y-3">
            <label className="text-xs text-amber-300 font-semibold block">
              Video Link or Upload (MP4 / WebM / YouTube / Vimeo)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-amber-300" />
                <span>{isUploading ? 'Uploading...' : 'Upload Video'}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  onChange={(e) => handleUploadPrimaryMedia(e, 'videoUrl')}
                />
              </label>
              <input
                type="url"
                value={editing.videoUrl || ''}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="Paste YouTube, Vimeo, or MP4 URL"
                className="flex-1 min-w-[200px] bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-300"
              />
            </div>
          </div>
        )}

        {/* Child Items for gallery or timeline */}
        {(editing.layout === 'gallery' || editing.layout === 'timeline') && (
          <div className="bg-black/30 rounded-2xl p-4 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                {editing.layout === 'gallery' ? 'Gallery Photos' : 'Timeline Milestones'}
              </span>
              <button
                type="button"
                onClick={addChildItem}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            {(editing.items || []).length === 0 && (
              <p className="text-xs text-rose-200/60 italic">
                No items added yet. Click &ldquo;Add Item&rdquo; above.
              </p>
            )}

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {(editing.items || []).map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-amber-200">Item #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeChildItem(item.id)}
                      className="text-rose-300 hover:text-rose-100 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) => updateChildItem(item.id, { title: e.target.value })}
                      placeholder="Title"
                      className="bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                    {editing.layout === 'timeline' ? (
                      <input
                        type="text"
                        value={item.date || ''}
                        onChange={(e) => updateChildItem(item.id, { date: e.target.value })}
                        placeholder="Date or Chapter"
                        className="bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    ) : (
                      <input
                        type="text"
                        value={item.caption || ''}
                        onChange={(e) => updateChildItem(item.id, { caption: e.target.value })}
                        placeholder="Caption"
                        className="bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-white flex items-center gap-1 shrink-0">
                      <Upload className="w-3 h-3 text-amber-300" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadItemImage(item.id, e)}
                      />
                    </label>
                    <input
                      type="url"
                      value={item.imageUrl || ''}
                      onChange={(e) => updateChildItem(item.id, { imageUrl: e.target.value })}
                      placeholder="Or photo URL"
                      className="flex-1 bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  {editing.layout === 'timeline' && (
                    <textarea
                      rows={2}
                      value={item.description || ''}
                      onChange={(e) => updateChildItem(item.id, { description: e.target.value })}
                      placeholder="Milestone description"
                      className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {uploadError && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-xl px-3 py-2">
            {uploadError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setIsNew(false);
            }}
            className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-rose-100 hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isUploading}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-lg hover:brightness-110 disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{isNew ? 'Add Section to Page' : 'Save Section'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif-romantic text-xl font-bold text-white">
            Create Your Own Sections
          </h3>
          <p className="text-xs text-rose-200/75">
            Add as many custom blocks as you like—tributes, video messages, photo grids, or extra timelines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startCreate('image-text')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:brightness-110"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Section</span>
        </button>
      </div>

      {/* Quick Layout Templates */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {LAYOUT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => startCreate(opt.id)}
            className="p-3 rounded-2xl bg-black/30 hover:bg-black/45 border border-white/10 hover:border-amber-300/40 text-left transition-all group"
          >
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-1">
              {opt.icon}
              <span>+ {opt.label}</span>
            </div>
            <p className="text-[11px] text-rose-200/65">{opt.desc}</p>
          </button>
        ))}
      </div>

      {/* Existing Custom Sections List */}
      <div className="space-y-2.5 pt-2">
        <h4 className="text-xs uppercase tracking-wider font-semibold text-amber-300">
          Your Custom Sections ({customSections.length})
        </h4>
        {customSections.length === 0 ? (
          <div className="p-6 rounded-2xl bg-black/25 border border-dashed border-white/15 text-center text-xs text-rose-200/70">
            No custom sections yet. Pick any layout above to create your first custom section.
          </div>
        ) : (
          customSections.map((sec) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-black/30 border border-white/10"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{sec.heading}</p>
                <p className="text-[11px] text-rose-200/70 capitalize">
                  Layout: {sec.layout.replace('-', ' + ')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(sec)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomSection(sec.id)}
                  className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                  title="Delete custom section"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
