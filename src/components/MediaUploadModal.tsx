import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  Film,
  Image as ImageIcon,
  Check,
  AlertCircle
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
  const [mediaDataUrl, setMediaDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [mimeType, setMimeType] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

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

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      setErrorMsg('Please select a valid image (PNG, JPG, SVG, WebP) or video (MP4, WebM) file.');
      setIsProcessing(false);
      return;
    }

    // Limit client file size if needed, e.g. 50MB for video
    if (file.size > 50 * 1024 * 1024) {
      setErrorMsg('File is larger than 50MB. Please choose a smaller media file for offline gym storage.');
      setIsProcessing(false);
      return;
    }

    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type);
    setMediaType(isVideo ? 'video' : 'image');

    if (!title) {
      // Auto populate title from filename
      const cleanName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      setTitle(cleanName);
    }

    const reader = new FileReader();
    reader.onload = () => {
      setMediaDataUrl(reader.result as string);
      setIsProcessing(false);
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read file from your device.');
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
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
      setErrorMsg('Failed to save media to offline storage.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="upload-media-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <div
        id="upload-media-modal"
        className="w-full max-w-xl rounded-2xl bg-stone-900 border border-stone-800 text-stone-100 shadow-2xl overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-800 bg-stone-900/90">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-100">
              Add Workout Media / Guide Chart
            </h2>
            <p className="text-xs text-stone-400">
              Upload your hand-drawn charts, diagrams, or exercise form videos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* File Dropzone / Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Workout Media File (Image or Video)
            </label>

            {!mediaDataUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-6 sm:p-8 rounded-xl border-2 border-dashed border-stone-700 hover:border-amber-500 bg-stone-800/30 hover:bg-stone-800/60 cursor-pointer transition text-center group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="p-3 rounded-full bg-stone-800 group-hover:bg-amber-500/20 text-stone-400 group-hover:text-amber-400 transition mb-3">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <p className="text-sm font-medium text-stone-200">
                  Tap to upload or drag &amp; drop file
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Supports drawn images (PNG, JPG, SVG), diagrams, and workout videos (MP4)
                </p>
              </div>
            ) : (
              <div className="relative rounded-xl border border-stone-700 bg-stone-800/40 p-3 flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-16 h-16 rounded-lg bg-stone-900 border border-stone-700 flex items-center justify-center overflow-hidden shrink-0">
                    {mediaType === 'video' ? (
                      <Film className="w-6 h-6 text-amber-400" />
                    ) : (
                      <img
                        src={mediaDataUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-stone-100 truncate">
                      {fileName || 'Workout File'}
                    </p>
                    <p className="text-xs text-stone-400">
                      {mediaType.toUpperCase()} • {(fileSize / 1024).toFixed(0)} KB
                    </p>
                    <span className="inline-block mt-0.5 text-[10px] text-emerald-400 font-medium">
                      ✓ Ready for offline storage
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMediaDataUrl('');
                    setFileName('');
                  }}
                  className="text-xs text-stone-400 hover:text-rose-400 px-2.5 py-1.5 rounded-lg hover:bg-stone-800 transition"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          {/* Exercise Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Exercise / Chart Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Incline Dumbbell Press Diagram"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-800/90 border border-stone-700 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Target Days Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400">
                Show On Which Days?
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectWeekdays}
                  className="text-[11px] text-stone-400 hover:text-amber-400 transition"
                >
                  Mon-Fri
                </button>
                <span className="text-stone-600 text-xs">•</span>
                <button
                  type="button"
                  onClick={selectAllDays}
                  className="text-[11px] text-stone-400 hover:text-amber-400 transition"
                >
                  Every Day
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
                    className={`py-2 px-1 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center gap-0.5 ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'bg-stone-800/80 hover:bg-stone-800 text-stone-400'
                    }`}
                  >
                    <span>{day.shortLabel}</span>
                    {isSelected ? (
                      <Check className="w-3 h-3 text-stone-950" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-stone-700" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category / Muscle Group */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                Target Muscle Group
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-800/90 border border-stone-700 text-xs text-stone-100 focus:outline-none focus:border-amber-500 transition"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Media Type Indicator */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                Media Format
              </label>
              <div className="flex items-center gap-2 h-[38px]">
                <div
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-medium border ${
                    mediaType === 'image'
                      ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                      : 'border-stone-700 bg-stone-800/40 text-stone-500'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Drawing / Image</span>
                </div>
                <div
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-medium border ${
                    mediaType === 'video'
                      ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                      : 'border-stone-700 bg-stone-800/40 text-stone-500'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Workout Video</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Cues & Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Form Cues &amp; Rep Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. 4 sets x 8 reps. Keep elbows at 45 degrees, squeeze at top for 1s."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-800/90 border border-stone-700 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition resize-none"
            />
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition"
            >
              Cancel
            </button>
            <button
              id="save-media-submit-btn"
              type="submit"
              disabled={isProcessing || !mediaDataUrl}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-stone-950 shadow-md shadow-amber-500/20 transition active:scale-95"
            >
              {isProcessing ? 'Saving to Device...' : 'Save to Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
