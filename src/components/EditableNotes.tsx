import React, { useState, useEffect, useRef } from 'react';
import { FileText, Pencil, Check, X, Sparkles } from 'lucide-react';

interface EditableNotesProps {
  notes?: string;
  onSave: (newNotes: string) => Promise<void> | void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export const EditableNotes: React.FC<EditableNotesProps> = ({
  notes = '',
  onSave,
  label = 'Exercise Cue',
  placeholder = 'Add form cues, tempo, sets/reps or tips...',
  className = '',
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [text, setText] = useState<string>(notes);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText(notes || '');
  }, [notes]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      );
    }
  }, [isEditing]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(text.trim());
      setIsEditing(false);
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
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <div
      className={`mt-2.5 pt-2.5 border-t border-stone-200 dark:border-stone-800/80 text-xs ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 dark:text-stone-400">
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-amber-500" />
              <span>{label}</span>
            </span>
            <span className="text-[10px] text-stone-400 dark:text-stone-500">
              Ctrl+Enter to save
            </span>
          </div>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={2}
            className="w-full px-2.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 resize-none transition"
          />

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
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </form>
      ) : notes && notes.trim() ? (
        <div className="group/notes relative p-2.5 rounded-xl bg-amber-500/5 dark:bg-stone-950/70 border border-amber-500/20 dark:border-stone-800 transition hover:border-amber-500/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 min-w-0">
              <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-normal whitespace-pre-wrap break-words">
                {notes}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="p-1 rounded-md text-stone-400 hover:text-amber-500 dark:text-stone-500 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800/80 transition shrink-0"
              title="Edit Note / Cue"
            >
              <Pencil className="w-3 h-3" />
            </button>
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
            <span>+ Add cue / note</span>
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
