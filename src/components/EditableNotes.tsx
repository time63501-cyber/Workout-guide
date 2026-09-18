import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import {
  FileText,
  Pencil,
  Check,
  X,
  Eye,
  Edit3,
  Download,
  Bold,
  Italic,
  List,
  CheckSquare,
  Heading3
} from 'lucide-react';

interface EditableNotesProps {
  notes?: string;
  onSave: (newNotes: string) => Promise<void> | void;
  label?: string;
  itemTitle?: string;
  placeholder?: string;
  className?: string;
}

export const EditableNotes: React.FC<EditableNotesProps> = ({
  notes = '',
  onSave,
  label = 'Exercise Cue',
  itemTitle = 'exercise-notes',
  placeholder = 'Add Markdown form cues (- [ ] checklist, **bold**, *tips*)...',
  className = '',
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [text, setText] = useState<string>(notes);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(notes || '');
  }, [notes]);

  useEffect(() => {
    if (isEditing && !previewMode && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing, previewMode]);

  const insertSnippet = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = text.substring(start, end);
    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const newText = text.substring(0, start) + replacement + text.substring(end);
    setText(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected.length || 4));
    }, 0);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(text.trim());
      setIsEditing(false);
      setPreviewMode(false);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save notes:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setText(notes || '');
    setIsEditing(false);
    setPreviewMode(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleDownloadMd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!notes || !notes.trim()) return;
    const cleanTitle = itemTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `${cleanTitle}-notes.md`;
    const blob = new Blob([notes], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`mt-2.5 pt-2.5 border-t border-stone-200 dark:border-stone-800/80 text-xs ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600 dark:text-stone-400">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-500" />
              <span>{label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-mono">
                .md
              </span>
            </span>

            {/* Edit / Preview Toggle */}
            <div className="flex items-center gap-1 bg-stone-200/70 dark:bg-stone-900 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                  !previewMode
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
              >
                <Edit3 className="w-3 h-3" />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                  previewMode
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Preview</span>
              </button>
            </div>
          </div>

          {/* Quick Markdown Formatting Toolbar */}
          {!previewMode && (
            <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-stone-200/50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800/80 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => insertSnippet('**', '**')}
                className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Bold (**text**)"
              >
                <Bold className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('*', '*')}
                className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Italic (*text*)"
              >
                <Italic className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('### ')}
                className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Heading (### Title)"
              >
                <Heading3 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('- [ ] ')}
                className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Checklist (- [ ] Task)"
              >
                <CheckSquare className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('- ')}
                className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
                title="Bullet List (- item)"
              >
                <List className="w-3 h-3" />
              </button>
              <span className="text-[10px] text-stone-400 dark:text-stone-500 ml-auto hidden sm:inline">
                Ctrl+Enter to save
              </span>
            </div>
          )}

          {previewMode ? (
            <div className="w-full min-h-[90px] max-h-48 overflow-y-auto px-3 py-2 rounded-xl bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-800 text-stone-800 dark:text-stone-200">
              {text.trim() ? (
                <div className="prose prose-xs dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-headings:my-1 prose-ul:my-1 prose-li:my-0.5">
                  <Markdown>{text}</Markdown>
                </div>
              ) : (
                <p className="text-stone-400 italic text-xs">Nothing to preview yet.</p>
              )}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={3}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 font-mono text-[11px] leading-relaxed transition"
            />
          )}

          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleCancel}
              className="px-2.5 py-1 rounded-lg text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-sm transition active:scale-95 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save .md Note'}</span>
            </button>
          </div>
        </form>
      ) : notes && notes.trim() ? (
        <div className="group/notes relative p-2.5 rounded-xl bg-amber-500/5 dark:bg-stone-950/70 border border-amber-500/20 dark:border-stone-800 transition hover:border-amber-500/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 min-w-0 flex-1">
              <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0 text-stone-700 dark:text-stone-300 leading-relaxed font-normal break-words prose prose-xs dark:prose-invert max-w-none prose-p:my-0.5 prose-ul:my-0.5 prose-li:my-0.5 prose-headings:my-1">
                <Markdown>{notes}</Markdown>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover/notes:opacity-100 transition">
              <button
                type="button"
                onClick={handleDownloadMd}
                className="p-1 rounded-md text-stone-400 hover:text-amber-500 dark:text-stone-500 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800/80 transition"
                title="Download this note as a .md file"
              >
                <Download className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="p-1 rounded-md text-stone-400 hover:text-amber-500 dark:text-stone-500 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800/80 transition"
                title="Edit Markdown Note"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          </div>

          {justSaved && (
            <span className="absolute bottom-1.5 right-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <Check className="w-2.5 h-2.5" /> Saved
            </span>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-stone-500 hover:text-amber-600 dark:text-stone-400 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800/60 transition"
          >
            <Pencil className="w-3 h-3" />
            <span>+ Add Markdown cue / notes</span>
          </button>

          {justSaved && (
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
              <Check className="w-2.5 h-2.5" /> Saved
            </span>
          )}
        </div>
      )}
    </div>
  );
};
