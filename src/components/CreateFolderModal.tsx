import React, { useState } from 'react';
import { X, FolderPlus, Palette } from 'lucide-react';
import { ResourceFolder } from '../types';

interface CreateFolderModalProps {
  initialFolder?: ResourceFolder | null;
  onClose: () => void;
  onSave: (folder: ResourceFolder) => Promise<void>;
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  initialFolder,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState<string>(initialFolder?.name || '');
  const [description, setDescription] = useState<string>(initialFolder?.description || '');
  const [color, setColor] = useState<string>(initialFolder?.color || 'amber');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const colorOptions = [
    { id: 'amber', label: 'Amber', bg: 'bg-amber-500' },
    { id: 'emerald', label: 'Emerald', bg: 'bg-emerald-500' },
    { id: 'blue', label: 'Blue', bg: 'bg-sky-500' },
    { id: 'purple', label: 'Purple', bg: 'bg-purple-500' },
    { id: 'rose', label: 'Rose', bg: 'bg-rose-500' },
    { id: 'stone', label: 'Stone', bg: 'bg-stone-500' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter a folder name.');
      return;
    }

    setIsSaving(true);
    try {
      const folder: ResourceFolder = {
        id: initialFolder?.id || `folder-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        createdAt: initialFolder?.createdAt || Date.now(),
      };
      await onSave(folder);
      onClose();
    } catch {
      setErrorMsg('Failed to save folder.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="create-folder-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 dark:bg-stone-950/80 p-4 backdrop-blur-sm"
    >
      <div
        id="create-folder-modal"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/90">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {initialFolder ? 'Edit Resource Folder' : 'New Resource Folder'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-lg border border-rose-200 dark:border-rose-800">
              {errorMsg}
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1.5">
              Folder Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Eye Exercises, Stretching, Height Routines"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1.5">
              Description (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Vision tracking drills &amp; screen strain reduction"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700 text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              <span>Theme Color Tag</span>
            </label>
            <div className="flex items-center gap-2">
              {colorOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setColor(opt.id)}
                  className={`w-8 h-8 rounded-xl ${opt.bg} flex items-center justify-center transition-all ${
                    color === opt.id ? 'ring-2 ring-amber-500 dark:ring-stone-100 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                  title={opt.label}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-stone-500 hover:text-stone-800 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800 transition"
            >
              Cancel
            </button>
            <button
              id="save-folder-btn"
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition active:scale-95 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : initialFolder ? 'Save Changes' : 'Create Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
