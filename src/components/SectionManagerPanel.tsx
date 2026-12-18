import React, { useState } from 'react';
import { SectionConfig } from '../types';
import {
  GripVertical,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface SectionManagerPanelProps {
  sections: SectionConfig[];
  onChangeSections: (next: SectionConfig[]) => void;
  onEditSection: (section: SectionConfig) => void;
  onPreviewSection: (sectionId: string) => void;
  onCreateCustomSection: () => void;
}

export const SectionManagerPanel: React.FC<SectionManagerPanelProps> = ({
  sections,
  onChangeSections,
  onEditSection,
  onPreviewSection,
  onCreateCustomSection
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const hasLoveMeter = sections.some((s) => s.type === 'lovemeter');

  const toggleSection = (id: string) => {
    onChangeSections(
      sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const moveSection = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= sections.length || fromIndex === toIndex) return;
    const copy = [...sections];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    onChangeSections(copy);
  };

  const removeSection = (section: SectionConfig) => {
    if (section.type === 'custom' || section.type === 'lovemeter') {
      onChangeSections(sections.filter((s) => s.id !== section.id));
    } else {
      // Built-in sections disable cleanly so they can always be re-enabled
      onChangeSections(
        sections.map((s) => (s.id === section.id ? { ...s, enabled: false } : s))
      );
    }
  };

  const addOptionalLoveMeter = () => {
    if (hasLoveMeter) return;
    const finalIdx = sections.findIndex((s) => s.type === 'final');
    const newItem: SectionConfig = {
      id: 'lovemeter',
      type: 'lovemeter',
      label: 'Interactive Celebration Meter (Optional Add-On)',
      enabled: true
    };
    const next = [...sections];
    if (finalIdx >= 0) {
      next.splice(finalIdx, 0, newItem);
    } else {
      next.push(newItem);
    }
    onChangeSections(next);
  };

  return (
    <div className="space-y-4 font-sans-modern">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <h4 className="text-sm font-bold text-white">Manage & Reorder Sections</h4>
          <p className="text-xs text-rose-200/75">
            Drag and drop or use arrows to reorder. Disabled sections are completely hidden on your published website.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateCustomSection}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 hover:brightness-110"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Your Own Section</span>
        </button>
      </div>

      {/* Section List */}
      <div className="space-y-2">
        {sections.map((section, idx) => (
          <div
            key={section.id}
            draggable
            onDragStart={() => setDraggedIndex(idx)}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverIndex(idx);
            }}
            onDragLeave={() => setDragOverIndex(null)}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedIndex !== null) {
                moveSection(draggedIndex, idx);
              }
              setDraggedIndex(null);
              setDragOverIndex(null);
            }}
            onDragEnd={() => {
              setDraggedIndex(null);
              setDragOverIndex(null);
            }}
            className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-all ${
              dragOverIndex === idx
                ? 'border-amber-300 bg-amber-400/15'
                : section.enabled
                ? 'border-white/15 bg-white/5'
                : 'border-white/10 bg-black/25 opacity-60'
            }`}
          >
            {/* Drag Handle & Label */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span
                className="cursor-grab active:cursor-grabbing text-rose-300/70 hover:text-amber-300 p-1"
                title="Drag to reorder"
              >
                <GripVertical className="w-4 h-4" />
              </span>

              <span className="text-[11px] font-mono text-rose-300/70 w-5 tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>

              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-white truncate">
                  {section.label}
                </p>
                <p className="text-[11px] text-rose-200/70">
                  {section.type === 'custom' ? 'Custom Section' : 'Built-In Section'} ·{' '}
                  {section.enabled ? 'Visible' : 'Hidden'}
                </p>
              </div>
            </div>

            {/* Section Controls */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveSection(idx, idx - 1)}
                disabled={idx === 0}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-rose-200 disabled:opacity-30"
                title="Move Up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveSection(idx, idx + 1)}
                disabled={idx === sections.length - 1}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-rose-200 disabled:opacity-30"
                title="Move Down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onPreviewSection(section.id)}
                disabled={!section.enabled}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-rose-200 disabled:opacity-30"
                title="Scroll to Preview"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onEditSection(section)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-amber-300"
                title="Edit Section Content"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                  section.enabled
                    ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                    : 'bg-white/5 border border-white/15 text-rose-300'
                }`}
                title={section.enabled ? 'Disable Section' : 'Enable Section'}
              >
                {section.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{section.enabled ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => removeSection(section)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-red-600/60 text-rose-300 hover:text-white"
                title={section.type === 'custom' ? 'Delete Custom Section' : 'Hide Section'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Optional Add-ons Section */}
      {!hasLoveMeter && (
        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-white">Optional Interactive Section</p>
              <p className="text-[11px] text-rose-200/70">
                Add an interactive Celebration Meter widget if desired (hidden by default).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addOptionalLoveMeter}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-200 text-xs font-semibold shrink-0"
          >
            + Add Widget
          </button>
        </div>
      )}
    </div>
  );
};
