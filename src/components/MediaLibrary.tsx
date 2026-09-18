import React, { useState, useRef } from 'react';
import {
  FolderArchive,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Maximize2,
  Film,
  Image as ImageIcon,
  Calendar,
  AlertTriangle,
  Plus,
  Search,
  X,
  Smartphone
} from 'lucide-react';
import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';
import {
  exportBackupZip,
  importBackupZipOrFile,
  resetToSampleMedia
} from '../services/storage';
import { EditableNotes } from './EditableNotes';

interface MediaLibraryProps {
  mediaItems: WorkoutMediaItem[];
  onOpenViewer: (itemIndex: number) => void;
  onOpenUpload: () => void;
  onRefreshData: () => Promise<void>;
  onDelete: (id: string) => void;
  onUpdateDays: (id: string, days: DayOfWeek[]) => void;
  onUpdateNotes?: (id: string, notes: string) => Promise<void>;
  onOpenBackupModal?: () => void;
}

export const MediaLibrary: React.FC<MediaLibraryProps> = ({
  mediaItems,
  onOpenViewer,
  onOpenUpload,
  onRefreshData,
  onDelete,
  onUpdateDays,
  onUpdateNotes,
  onOpenBackupModal,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const importFileRef = useRef<HTMLInputElement>(null);

  // Derive unique categories
  const categories = Array.from(
    new Set(mediaItems.map((m) => m.category).filter(Boolean) as string[])
  );

  // Filter media
  const filtered = mediaItems.filter((item) => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchNotes = item.notes ? item.notes.toLowerCase().includes(q) : false;
      const matchCategory = item.category ? item.category.toLowerCase().includes(q) : false;
      const matchFileName = item.fileName ? item.fileName.toLowerCase().includes(q) : false;
      if (!matchTitle && !matchNotes && !matchCategory && !matchFileName) return false;
    }
    return true;
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const { blob, filename, stats } = await exportBackupZip();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setMsg({
        type: 'success',
        text: `All-in-one ZIP vault (${filename}) downloaded! (${stats.workouts} exercises, ${stats.folders} folders, ${stats.notes} notes, and ${stats.completionsDays} streak days)`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      setMsg({ type: 'error', text: `Failed to export backup: ${error.message || 'Unknown error'}` });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await importBackupZipOrFile(file);
      await onRefreshData();
      setMsg({
        type: 'success',
        text: `Backup restored: ${res.workoutMedia.length} exercises, ${res.folders.length} folders, ${res.markdownNotes.length} notes, and ${res.completionsDays} streak days!`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      setMsg({ type: 'error', text: error.message || 'Invalid backup file.' });
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDefaults = async () => {
    await resetToSampleMedia();
    await onRefreshData();
    setConfirmReset(false);
    setMsg({ type: 'success', text: 'Reset to standard guide diagrams.' });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <FolderArchive className="w-6 h-6 text-amber-500" />
            Media Storage &amp; Library
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            All your uploaded drawings, diagrams, and videos cached offline for gym workouts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="library-add-media-btn"
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Media</span>
          </button>

          {onOpenBackupModal && (
            <button
              type="button"
              onClick={onOpenBackupModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border border-amber-500/40 text-xs font-bold transition"
              title="Full phone-to-phone data & media migration"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Phone Transfer</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 text-xs font-medium border border-stone-300 dark:border-stone-700 transition"
            title="Export all-in-one .zip vault (exercises, media, notes & streaks)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export (.zip)</span>
          </button>

          <input
            ref={importFileRef}
            type="file"
            accept=".zip,.workoutbackup,.json,.rar,application/zip,application/x-zip-compressed"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importFileRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 text-xs font-medium border border-stone-300 dark:border-stone-700 transition"
            title="Restore from .zip archive or backup file"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {msg && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center justify-between ${
            msg.type === 'success'
              ? 'bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200"
          >
            ✕
          </button>
        </div>
      )}

      {/* Search Bar at Top of Library */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
          <input
            id="library-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search workout media by name, exercise, or muscle group..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 transition shadow-sm"
          />
          {searchQuery && (
            <button
              id="library-clear-search-btn"
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 p-1 rounded-md text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {searchQuery.trim() && (
          <div className="flex items-center justify-between mt-2 px-1 text-xs text-stone-500 dark:text-stone-400">
            <span>
              Found <strong className="text-amber-600 dark:text-amber-400">{filtered.length}</strong> {filtered.length === 1 ? 'item' : 'items'} matching "{searchQuery}"
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-amber-600 dark:text-amber-400 hover:underline font-medium"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterType === 'all'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'bg-stone-200/80 text-stone-600 hover:text-stone-900 dark:bg-stone-800/80 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            All ({mediaItems.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('image')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'image'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'bg-stone-200/80 text-stone-600 hover:text-stone-900 dark:bg-stone-800/80 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Drawings / Charts</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterType('video')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'video'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'bg-stone-200/80 text-stone-600 hover:text-stone-900 dark:bg-stone-800/80 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Videos</span>
          </button>
        </div>

        {categories.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500">Filter Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2.5 py-1 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Muscle Groups</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Grid of All Media */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white/60 dark:bg-stone-900/40 border border-dashed border-stone-300 dark:border-stone-800 text-stone-500 dark:text-stone-400 shadow-sm">
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
            {searchQuery.trim()
              ? `No workout media found matching "${searchQuery}".`
              : 'No workout media matched your filter.'}
          </p>
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-xs text-amber-600 dark:text-amber-400 border border-stone-300 dark:border-stone-700 transition"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const originalIndex = mediaItems.findIndex((m) => m.id === item.id);

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 overflow-hidden shadow-sm dark:shadow-md flex flex-col justify-between group"
              >
                {/* Media Thumbnail */}
                <div
                  onClick={() => onOpenViewer(originalIndex)}
                  className="relative aspect-video w-full bg-stone-950 cursor-pointer overflow-hidden flex items-center justify-center select-none"
                >
                  {item.type === 'video' ? (
                    <div className="w-full h-full relative flex items-center justify-center">
                      <video
                        src={item.mediaUrl}
                        preload="metadata"
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-lg">
                          <Film className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full p-2 flex items-center justify-center">
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-200"
                      />
                    </div>
                  )}

                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-900/80 text-amber-400 border border-stone-800 backdrop-blur-sm">
                      {item.category || 'General'}
                    </span>
                  </div>

                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition">
                    <span className="p-1.5 rounded-lg bg-stone-900/90 text-stone-200 border border-stone-700 inline-flex">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4
                      onClick={() => onOpenViewer(originalIndex)}
                      className="text-sm font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer transition truncate"
                    >
                      {item.title}
                    </h4>

                    {/* Simple Notes / Cues Field */}
                    <EditableNotes
                      notes={item.notes}
                      onSave={async (newNotes) => {
                        if (onUpdateNotes) {
                          await onUpdateNotes(item.id, newNotes);
                        }
                      }}
                      label="Exercise Cue"
                      placeholder="Add exercise cues, technique notes..."
                    />
                  </div>

                  {/* Days Active */}
                  <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-stone-400 dark:text-stone-500" />
                      <div className="flex items-center gap-0.5">
                        {DAYS_OF_WEEK.map((d) => (
                          <span
                            key={d.key}
                            className={`text-[9px] px-1 py-0.2 rounded font-bold uppercase ${
                              item.days.includes(d.key)
                                ? 'bg-amber-500 text-stone-950'
                                : 'text-stone-400 dark:text-stone-600'
                            }`}
                          >
                            {d.shortLabel}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-stone-100 dark:text-stone-500 dark:hover:text-rose-400 dark:hover:bg-stone-800 transition"
                      title="Delete from device storage"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Advanced Reset / Defaults */}
      <div className="pt-6 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-stone-500">
        <span>Offline IndexedDB Storage Engine</span>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="hover:text-amber-600 dark:hover:text-amber-400 text-stone-500 dark:text-stone-400 transition flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset to Starter Guides</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-rose-600 dark:text-rose-400 font-medium">Restore default guide diagrams?</span>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1 rounded bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
