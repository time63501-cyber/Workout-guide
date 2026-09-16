import React, { useState, useRef } from 'react';
import {
  X,
  FolderOpen,
  Film,
  Image as ImageIcon,
  Check,
  AlertCircle,
  RotateCcw
} from 'lucide-react';
import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';

interface MediaUploadModalProps {
  initialDay?: DayOfWeek;
  onClose: () => void;
  onSave: (item: WorkoutMediaItem) => Promise<void>;
}

export const MediaUploadModal: React.FC<MediaUploadModalProps> = ({
  initialDay = 'monday',
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Chest & Triceps');
  const [notes, setNotes] = useState<string>('');
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([initialDay]);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [mediaDataUrl, setMediaDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [mimeType, setMimeType] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Explicit inputs for Android file selection
  const fileExplorerInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    'Chest & Triceps',
    'Back & Biceps',
    'Legs & Lower Body',
    'Shoulders',
    'Arms',
    'Core & Abs',
    'Full Body',
    'Mobility & Stretches',
    'Cardio & Warmup',
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    processFile(files[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = (file: File) => {
    setErrorMsg('');
    setIsProcessing(true);

    const ext = file.name.toLowerCase().split('.').pop() || '';
    const isVideo =
      file.type.startsWith('video/') ||
      ['mp4', 'webm', 'mov', 'mkv', '3gp', 'avi', 'm4v', 'ogv'].includes(ext);
    const isImage =
      file.type.startsWith('image/') ||
      ['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif', 'bmp'].includes(ext);

    if (!isVideo && !isImage) {
      setErrorMsg('Please select an image (PNG, JPG, SVG) or workout video (MP4, WebM, MKV).');
      setIsProcessing(false);
      return;
    }

    // Up to 100MB video limit for local device storage
    if (file.size > 100 * 1024 * 1024) {
      setErrorMsg('File is larger than 100MB. Please choose a smaller video for fast offline playback.');
      setIsProcessing(false);
      return;
    }

    try {
      if (isImage) {
        // For images: generate base64 data URL so it's 100% self-contained across app restarts
        const cleanBlob = file.slice(0, file.size, file.type || 'image/jpeg');
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          setMediaDataUrl(dataUrl);
          setMediaBlob(cleanBlob);
          setMediaType('image');
          setFileName(file.name);
          setFileSize(file.size);
          setMimeType(file.type || 'image/jpeg');
          if (!title) {
            const cleanName = file.name
              .replace(/\.[^/.]+$/, '')
              .replace(/[_-]/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
            setTitle(cleanName);
          }
          setIsProcessing(false);
        };
        reader.onerror = () => {
          const objectUrl = URL.createObjectURL(cleanBlob);
          setMediaDataUrl(objectUrl);
          setMediaBlob(cleanBlob);
          setMediaType('image');
          setFileName(file.name);
          setFileSize(file.size);
          setMimeType(file.type || 'image/jpeg');
          setIsProcessing(false);
        };
        reader.readAsDataURL(file);
        return;
      } else {
        // For workout videos: create clean blob for IndexedDB storage
        const cleanBlob = file.slice(0, file.size, file.type || 'video/mp4');
        const objectUrl = URL.createObjectURL(cleanBlob);
        setMediaBlob(cleanBlob);
        setMediaDataUrl(objectUrl);
        setMediaType('video');
        setFileName(file.name);
        setFileSize(file.size);
        setMimeType(file.type || 'video/mp4');

        if (!title) {
          const cleanName = file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/[_-]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
          setTitle(cleanName);
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not read file from device storage.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearSelectedFile = () => {
    setMediaBlob(null);
    setMediaDataUrl('');
    setFileName('');
    setFileSize(0);
    setMimeType('');
    setErrorMsg('');
  };

  const toggleDay = (dayKey: DayOfWeek) => {
    if (selectedDays.includes(dayKey)) {
      if (selectedDays.length === 1) {
        setErrorMsg('Each workout media must be assigned to at least 1 day.');
        return;
      }
      setSelectedDays(selectedDays.filter((d) => d !== dayKey));
    } else {
      setSelectedDays([...selectedDays, dayKey]);
    }
    setErrorMsg('');
  };

  const selectAllDays = () => {
    setSelectedDays(DAYS_OF_WEEK.map((d) => d.key));
  };

  const selectWeekdays = () => {
    setSelectedDays(['monday', 'tuesday', 'wednesday', 'thursday', 'friday']);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaDataUrl) {
      setErrorMsg('Please choose an image or video file of your workout.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please provide a title for this workout guide chart.');
      return;
    }
    if (selectedDays.length === 0) {
      setErrorMsg('Please select at least one day of the week.');
      return;
    }

    setIsProcessing(true);
    try {
      const newItem: WorkoutMediaItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: title.trim(),
        type: mediaType,
        mediaUrl: mediaDataUrl,
        mediaBlob: mediaBlob || undefined,
        days: selectedDays,
        category,
        notes: notes.trim() || undefined,
        createdAt: Date.now(),
        fileName,
        fileSize,
        mimeType,
      };

      await onSave(newItem);
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save media to offline device storage.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="upload-media-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 dark:bg-stone-950/80 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <div
        id="upload-media-modal"
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 shadow-2xl overflow-hidden my-auto transition-colors"
      >
        {/* Hidden inputs to trigger Android File Explorer vs specific media */}
        {/* Note: NO accept attribute forces Android to use System File Explorer / Files rather than Google Photos */}
        <input
          ref={fileExplorerInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept=".mp4,.webm,.mkv,.mov,.3gp,.avi,.m4v,video/mp4,video/webm"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={imageInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg,.webp,.gif,image/png,image/jpeg,image/svg+xml"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/90">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
              Add Workout Media / Guide Chart
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Pick from Android File Explorer, Downloads, or device storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* File Selection Section */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-2">
              Choose Workout Media
            </label>

            {!mediaDataUrl ? (
              <div className="space-y-2">
                {/* Primary Button: Android System File Explorer */}
                <button
                  id="pick-file-explorer-btn"
                  type="button"
                  onClick={() => fileExplorerInputRef.current?.click()}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border-2 border-amber-500/60 hover:border-amber-500 bg-amber-500/10 hover:bg-amber-500/15 text-left transition group active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-amber-500 text-stone-950 shadow-sm transition">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                        Open System File Explorer / Files
                      </p>
                      <p className="text-xs text-stone-600 dark:text-stone-400">
                        Browse Downloads, internal storage, SD Card (bypasses Google Photos)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-stone-900/80 px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-500/30">
                    Browse Files
                  </span>
                </button>

                {/* Secondary 2-column pickers: Video or Image directly */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    id="pick-video-btn"
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 bg-stone-50 dark:bg-stone-800/40 hover:bg-stone-100 dark:hover:bg-stone-800/80 text-left transition active:scale-[0.99]"
                  >
                    <div className="p-2 rounded-lg bg-stone-200 dark:bg-stone-800 text-sky-600 dark:text-sky-400">
                      <Film className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                        Workout Video File
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        MP4, WebM, MKV
                      </p>
                    </div>
                  </button>

                  <button
                    id="pick-image-btn"
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 bg-stone-50 dark:bg-stone-800/40 hover:bg-stone-100 dark:hover:bg-stone-800/80 text-left transition active:scale-[0.99]"
                  >
                    <div className="p-2 rounded-lg bg-stone-200 dark:bg-stone-800 text-emerald-600 dark:text-emerald-400">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                        Drawing / Chart
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        PNG, JPG, SVG
                      </p>
                    </div>
                  </button>
                </div>

                {/* Drag and Drop Zone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className="p-3 rounded-xl border border-dashed border-stone-300 dark:border-stone-800 text-center text-stone-400 dark:text-stone-500 text-xs"
                >
                  Or drag and drop files here from your computer
                </div>
              </div>
            ) : (
              /* Selected File Preview Box */
              <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/50 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                      {mediaType.toUpperCase()}
                    </span>
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-200 truncate">
                      {fileName}
                    </p>
                    <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
                      ({(fileSize / (1024 * 1024)).toFixed(1)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearSelectedFile}
                    className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 hover:text-rose-500 dark:hover:text-rose-300 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Change</span>
                  </button>
                </div>

                {/* Media Preview Player/Viewer */}
                <div className="rounded-lg overflow-hidden bg-stone-950 flex items-center justify-center max-h-56">
                  {mediaType === 'video' ? (
                    <video
                      src={mediaDataUrl}
                      controls
                      playsInline
                      className="max-h-56 w-full object-contain"
                    />
                  ) : (
                    <img
                      src={mediaDataUrl}
                      alt="Preview"
                      className="max-h-56 w-auto object-contain"
                    />
                  )}
                </div>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                  ✓ Ready for 100% offline device storage (persisted in IndexedDB)
                </p>
              </div>
            )}
          </div>

          {/* Title input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1.5">
              Exercise / Guide Title *
            </label>
            <input
              id="upload-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bench Press Form Cues, Deadlift Setup"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:border-amber-500 focus:outline-none text-stone-900 dark:text-stone-100 text-sm placeholder-stone-400 dark:placeholder-stone-500"
              required
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1.5">
              Category / Muscle Group
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:border-amber-500 focus:outline-none text-stone-900 dark:text-stone-100 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Day of Week Assignment */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                Scheduled Days * ({selectedDays.length} selected)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectWeekdays}
                  className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline transition font-semibold"
                >
                  Weekdays
                </button>
                <span className="text-stone-400 dark:text-stone-600 text-xs">•</span>
                <button
                  type="button"
                  onClick={selectAllDays}
                  className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline transition font-semibold"
                >
                  All Days
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const isSelected = selectedDays.includes(day.key);
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => toggleDay(day.key)}
                    className={`py-2 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                        : 'bg-stone-100 dark:bg-stone-800/80 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-200 border border-stone-200 dark:border-stone-700/60'
                    }`}
                  >
                    <span>{day.shortLabel}</span>
                    {isSelected && <Check className="w-3 h-3 stroke-[3] mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Notes / Gym Cues */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-1.5">
              Form Cues &amp; Rep Targets (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g. 4 sets x 8 reps, retract scapula, keep wrists straight"
              className="w-full px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 focus:border-amber-500 focus:outline-none text-stone-900 dark:text-stone-100 text-xs placeholder-stone-400 dark:placeholder-stone-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 text-xs font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition"
            >
              Cancel
            </button>
            <button
              id="upload-submit-btn"
              type="submit"
              disabled={isProcessing || !mediaDataUrl || !title.trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-amber-500/20"
            >
              {isProcessing ? 'Saving to Device...' : 'Save to Offline Workout'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
