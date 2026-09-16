import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  Film,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { ResourceFolder, ResourceMediaItem } from '../types';

interface ResourceUploadModalProps {
  folders: ResourceFolder[];
  defaultFolderId: string;
  onClose: () => void;
  onSave: (item: ResourceMediaItem) => Promise<void>;
}

export const ResourceUploadModal: React.FC<ResourceUploadModalProps> = ({
  folders,
  defaultFolderId,
  onClose,
  onSave,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>(defaultFolderId);
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaDataUrl, setMediaDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [mimeType, setMimeType] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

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
      setErrorMsg('Please select a valid image or video file.');
      setIsProcessing(false);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setErrorMsg('File exceeds 50MB limit for local device storage.');
      setIsProcessing(false);
      return;
    }

    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type);
    setMediaType(isVideo ? 'video' : 'image');

    if (!title) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaDataUrl) {
      setErrorMsg('Please select an image or video file.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please give this resource a title.');
      return;
    }
    if (!selectedFolderId) {
      setErrorMsg('Please choose a folder.');
      return;
    }

    setIsProcessing(true);
    try {
      const item: ResourceMediaItem = {
        id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        folderId: selectedFolderId,
        title: title.trim(),
        type: mediaType,
        mediaUrl: mediaDataUrl,
        notes: notes.trim() || undefined,
        createdAt: Date.now(),
        fileName,
        fileSize,
        mimeType,
      };

      await onSave(item);
      onClose();
    } catch {
      setErrorMsg('Failed to save to local offline storage.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="resource-upload-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <div
        id="resource-upload-modal"
        className="w-full max-w-lg rounded-2xl bg-stone-900 border border-stone-800 text-stone-100 shadow-2xl overflow-hidden my-auto"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-800 bg-stone-900/90">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-100">
              Add Resource to Folder
            </h2>
            <p className="text-xs text-stone-400">
              Save stretching, eye exercises, height routines, or any guide.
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Folder Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Select Destination Folder
            </label>
            <select
              value={selectedFolderId}
              onChange={(e) => setSelectedFolderId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-800/90 border border-stone-700 text-xs text-stone-100 focus:outline-none focus:border-amber-500 transition"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* File Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Resource Media File (Image or Video)
            </label>

            {!mediaDataUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-stone-700 hover:border-amber-500 bg-stone-800/30 hover:bg-stone-800/60 cursor-pointer transition text-center group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="p-2.5 rounded-full bg-stone-800 group-hover:bg-amber-500/20 text-stone-400 group-hover:text-amber-400 transition mb-2">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-xs font-medium text-stone-200">
                  Tap to upload or drag &amp; drop diagram/video
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Saved offline in local IndexedDB
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-stone-700 bg-stone-800/40 p-3 flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-14 h-14 rounded-lg bg-stone-900 border border-stone-700 flex items-center justify-center overflow-hidden shrink-0">
                    {mediaType === 'video' ? (
                      <Film className="w-6 h-6 text-amber-400" />
                    ) : (
                      <img src={mediaDataUrl} alt="Preview" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-stone-100 truncate">{fileName || 'File'}</p>
                    <p className="text-[11px] text-stone-400">{mediaType.toUpperCase()} • {(fileSize / 1024).toFixed(0)} KB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMediaDataUrl('');
                    setFileName('');
                  }}
                  className="text-xs text-stone-400 hover:text-rose-400 px-2 py-1"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Resource Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 20-20-20 Eye Exercise Chart"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-800/90 border border-stone-700 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
              Instructions &amp; Cues (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Do 5 minutes every morning before breakfast. Keep spine straight."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stone-800/90 border border-stone-700 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 transition resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-stone-400 hover:text-stone-200"
            >
              Cancel
            </button>
            <button
              id="submit-resource-media-btn"
              type="submit"
              disabled={isProcessing || !mediaDataUrl}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition disabled:opacity-50"
            >
              {isProcessing ? 'Saving...' : 'Save to Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
