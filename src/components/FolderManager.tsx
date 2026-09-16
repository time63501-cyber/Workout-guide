import React, { useState } from 'react';
import {
  Folder,
  FolderPlus,
  ArrowLeft,
  Plus,
  Trash2,
  Edit,
  HardDrive,
  Maximize2,
  Play,
  Film,
  Image as ImageIcon,
  Info,
  Layers
} from 'lucide-react';
import { ResourceFolder, ResourceMediaItem, WorkoutMediaItem } from '../types';

interface FolderManagerProps {
  folders: ResourceFolder[];
  resourceMedia: ResourceMediaItem[];
  onOpenCreateFolder: (editFolder?: ResourceFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onOpenUploadResource: (defaultFolderId: string) => void;
  onDeleteResource: (resourceId: string) => void;
  onOpenViewer: (items: WorkoutMediaItem[], index: number) => void;
}

export const FolderManager: React.FC<FolderManagerProps> = ({
  folders,
  resourceMedia,
  onOpenCreateFolder,
  onDeleteFolder,
  onOpenUploadResource,
  onDeleteResource,
  onOpenViewer,
}) => {
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [showStorageExplainer, setShowStorageExplainer] = useState<boolean>(true);

  const activeFolder = folders.find((f) => f.id === activeFolderId);
  const folderItems = resourceMedia.filter((m) => m.folderId === activeFolderId);

  const getColorClasses = (colorName?: string) => {
    switch (colorName) {
      case 'emerald':
        return { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400', badge: 'bg-emerald-500' };
      case 'blue':
        return { bg: 'bg-sky-500/10', border: 'border-sky-500/30', text: 'text-sky-400', badge: 'bg-sky-500' };
      case 'purple':
        return { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', badge: 'bg-purple-500' };
      case 'rose':
        return { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', badge: 'bg-rose-500' };
      case 'amber':
      default:
        return { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', badge: 'bg-amber-500' };
    }
  };

  // Convert ResourceMediaItem to WorkoutMediaItem format for the shared fullscreen viewer
  const handleLaunchViewer = (index: number) => {
    const converted: WorkoutMediaItem[] = folderItems.map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      mediaUrl: item.mediaUrl,
      days: [],
      notes: item.notes,
      category: activeFolder?.name || 'Resource',
      createdAt: item.createdAt,
    }));
    onOpenViewer(converted, index);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner explaining Data Storage & Separation */}
      {showStorageExplainer && (
        <div
          id="storage-explainer-card"
          className="relative p-4 rounded-2xl bg-stone-900/90 border border-stone-800 text-xs text-stone-300 flex items-start gap-3 shadow-lg"
        >
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="space-y-1 pr-6">
            <p className="font-bold text-stone-100 flex items-center gap-1.5 text-sm">
              <span>Where is your data stored?</span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                100% Local &amp; Offline
              </span>
            </p>
            <p className="text-stone-400 leading-relaxed">
              All folders, workout charts, eye routines, and stretching videos are stored directly inside your device's private{' '}
              <strong className="text-stone-200">IndexedDB sandboxed storage</strong>.
              No cloud servers, no account registration, and zero data leaves your phone. Everything remains accessible offline inside the gym or on airplane mode.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowStorageExplainer(false)}
            className="absolute top-3 right-3 text-stone-500 hover:text-stone-300"
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            {activeFolder ? (
              <button
                type="button"
                onClick={() => setActiveFolderId(null)}
                className="p-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition mr-1"
                title="Back to All Folders"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : null}

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-100 flex items-center gap-2">
              <Layers className="w-6 h-6 text-amber-500" />
              {activeFolder ? activeFolder.name : 'Resource Folders'}
            </h2>

            {activeFolder && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-800 text-stone-300 border border-stone-700">
                {folderItems.length} {folderItems.length === 1 ? 'Item' : 'Items'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            {activeFolder
              ? activeFolder.description || 'Custom category resources stored apart from weekly schedule.'
              : 'Categorize stretching, eye exercises, height routines, and other reference media.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeFolder ? (
            <>
              <button
                type="button"
                onClick={() => onOpenUploadResource(activeFolder.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add to {activeFolder.name}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCreateFolder(activeFolder)}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
                title="Edit Folder Name &amp; Color"
              >
                <Edit className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              id="new-folder-btn"
              type="button"
              onClick={() => onOpenCreateFolder()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Folder</span>
            </button>
          )}
        </div>
      </div>

      {/* VIEW A: Folders Grid (Root) */}
      {!activeFolder && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((folder) => {
            const count = resourceMedia.filter((m) => m.folderId === folder.id).length;
            const colors = getColorClasses(folder.color);

            return (
              <div
                key={folder.id}
                id={`folder-card-${folder.id}`}
                onClick={() => setActiveFolderId(folder.id)}
                className="group relative rounded-2xl bg-stone-900/80 border border-stone-800 hover:border-stone-700 p-5 cursor-pointer shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${colors.bg} ${colors.border} border flex items-center justify-center ${colors.text} transition group-hover:scale-105`}>
                      <Folder className="w-5 h-5 fill-current/30" />
                    </div>

                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onOpenCreateFolder(folder)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-stone-300 hover:bg-stone-800 transition"
                        title="Edit Folder"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFolder(folder.id)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-stone-800 transition"
                        title="Delete Folder"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-stone-100 group-hover:text-amber-400 transition">
                    {folder.name}
                  </h3>

                  {folder.description && (
                    <p className="text-xs text-stone-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {folder.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-500">
                  <span className="font-semibold text-stone-400">
                    {count} {count === 1 ? 'Resource' : 'Resources'}
                  </span>
                  <span className="text-[11px] text-amber-500 font-medium group-hover:underline">
                    Open Folder →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW B: Active Folder Media List */}
      {activeFolder && (
        <div>
          {folderItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 rounded-2xl bg-stone-900/40 border border-dashed border-stone-800 text-center">
              <Folder className="w-12 h-12 text-stone-600 mb-2" />
              <h3 className="text-sm font-bold text-stone-200">
                This folder is currently empty
              </h3>
              <p className="text-xs text-stone-400 mt-1 mb-4">
                Upload your stretching charts, eye exercise diagrams, or height routines.
              </p>
              <button
                type="button"
                onClick={() => onOpenUploadResource(activeFolder.id)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Media to {activeFolder.name}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {folderItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-stone-900/80 border border-stone-800 hover:border-stone-700 overflow-hidden shadow-md flex flex-col justify-between"
                >
                  {/* Media Thumbnail */}
                  <div
                    onClick={() => handleLaunchViewer(idx)}
                    className="relative aspect-video w-full bg-stone-950 cursor-pointer overflow-hidden flex items-center justify-center select-none"
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full relative flex items-center justify-center">
                        <video
                          src={item.mediaUrl}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-lg">
                            <Play className="w-4 h-4 fill-stone-950 ml-0.5" />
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

                    <div className="absolute top-2.5 right-2.5">
                      <span className="p-1 rounded-md bg-stone-950/80 backdrop-blur-sm text-stone-300 border border-stone-800 inline-flex">
                        {item.type === 'video' ? (
                          <Film className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-stone-300" />
                        )}
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition">
                      <span className="p-1.5 rounded-lg bg-stone-900/90 text-stone-200 border border-stone-700 inline-flex">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4
                        onClick={() => handleLaunchViewer(idx)}
                        className="text-sm font-bold text-stone-100 hover:text-amber-400 cursor-pointer transition truncate"
                      >
                        {item.title}
                      </h4>
                      {item.notes && (
                        <p className="text-xs text-stone-400 mt-1.5 line-clamp-2 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs text-stone-500">
                      <span className="text-[11px] text-stone-400">
                        {item.type.toUpperCase()} • Offline
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteResource(item.id)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-stone-800 transition"
                        title="Delete from Folder"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
