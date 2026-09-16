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
  Layers,
  Search,
  X
} from 'lucide-react';
import { ResourceFolder, ResourceMediaItem, WorkoutMediaItem } from '../types';
import { EditableNotes } from './EditableNotes';

interface FolderManagerProps {
  folders: ResourceFolder[];
  resourceMedia: ResourceMediaItem[];
  onOpenCreateFolder: (editFolder?: ResourceFolder) => void;
  onDeleteFolder: (folderId: string) => void;
  onOpenUploadResource: (defaultFolderId: string) => void;
  onDeleteResource: (resourceId: string) => void;
  onOpenViewer: (items: WorkoutMediaItem[], index: number) => void;
  onUpdateNotes?: (id: string, notes: string) => Promise<void>;
}

export const FolderManager: React.FC<FolderManagerProps> = ({
  folders,
  resourceMedia,
  onOpenCreateFolder,
  onDeleteFolder,
  onOpenUploadResource,
  onDeleteResource,
  onOpenViewer,
  onUpdateNotes,
}) => {
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [showStorageExplainer, setShowStorageExplainer] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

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
  const handleLaunchViewer = (items: ResourceMediaItem[], index: number, folderName?: string) => {
    const converted: WorkoutMediaItem[] = items.map((item) => {
      const parent = folders.find((f) => f.id === item.folderId);
      return {
        id: item.id,
        title: item.title,
        type: item.type,
        mediaUrl: item.mediaUrl,
        days: [],
        notes: item.notes,
        category: folderName || parent?.name || 'Resource',
        createdAt: item.createdAt,
      };
    });
    onOpenViewer(converted, index);
  };

  const cleanQuery = searchQuery.trim().toLowerCase();

  // Filter items inside active folder
  const displayedFolderItems = folderItems.filter((item) => {
    if (!cleanQuery) return true;
    const matchTitle = item.title.toLowerCase().includes(cleanQuery);
    const matchNotes = item.notes ? item.notes.toLowerCase().includes(cleanQuery) : false;
    const matchFileName = item.fileName ? item.fileName.toLowerCase().includes(cleanQuery) : false;
    return matchTitle || matchNotes || matchFileName;
  });

  // Filter root folders
  const matchingFolders = folders.filter((folder) => {
    if (!cleanQuery) return true;
    return (
      folder.name.toLowerCase().includes(cleanQuery) ||
      (folder.description && folder.description.toLowerCase().includes(cleanQuery))
    );
  });

  // Filter all resources matching search query across all folders
  const matchingAllResources = cleanQuery
    ? resourceMedia.filter((item) => {
        const matchTitle = item.title.toLowerCase().includes(cleanQuery);
        const matchNotes = item.notes ? item.notes.toLowerCase().includes(cleanQuery) : false;
        const matchFileName = item.fileName ? item.fileName.toLowerCase().includes(cleanQuery) : false;
        return matchTitle || matchNotes || matchFileName;
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Top Banner explaining Data Storage & Separation */}
      {showStorageExplainer && (
        <div
          id="storage-explainer-card"
          className="relative p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 flex items-start gap-3 shadow-sm dark:shadow-lg"
        >
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="space-y-1 pr-6">
            <p className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 text-sm">
              <span>Where is your data stored?</span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-[10px] font-bold">
                100% Local &amp; Offline
              </span>
            </p>
            <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
              All folders, workout charts, eye routines, and stretching videos are stored directly inside your device's private{' '}
              <strong className="text-stone-800 dark:text-stone-200">IndexedDB sandboxed storage</strong>.
              No cloud servers, no account registration, and zero data leaves your phone. Everything remains accessible offline inside the gym or on airplane mode.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowStorageExplainer(false)}
            className="absolute top-3 right-3 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            {activeFolder ? (
              <button
                type="button"
                onClick={() => {
                  setActiveFolderId(null);
                  setSearchQuery('');
                }}
                className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition mr-1"
                title="Back to All Folders"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : null}

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Layers className="w-6 h-6 text-amber-500" />
              {activeFolder ? activeFolder.name : 'Resource Folders'}
            </h2>

            {activeFolder && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700">
                {folderItems.length} {folderItems.length === 1 ? 'Item' : 'Items'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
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
                className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition"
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

      {/* Search Bar at Top of Folders Tab */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
          <input
            id="folder-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeFolder
                ? `Search items in ${activeFolder.name} by name...`
                : 'Search folders or specific resources by name...'
            }
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 transition shadow-sm"
          />
          {searchQuery && (
            <button
              id="folder-clear-search-btn"
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 p-1 rounded-md text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {cleanQuery && (
          <div className="flex items-center justify-between mt-2 px-1 text-xs text-stone-500 dark:text-stone-400">
            <span>
              {activeFolder ? (
                <>
                  Found <strong className="text-amber-600 dark:text-amber-400">{displayedFolderItems.length}</strong>{' '}
                  {displayedFolderItems.length === 1 ? 'item' : 'items'} in {activeFolder.name} matching "{searchQuery}"
                </>
              ) : (
                <>
                  Found <strong className="text-amber-600 dark:text-amber-400">{matchingFolders.length}</strong> folders &amp;{' '}
                  <strong className="text-amber-600 dark:text-amber-400">{matchingAllResources.length}</strong> resources matching "{searchQuery}"
                </>
              )}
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

      {/* VIEW A: Folders Grid (Root) */}
      {!activeFolder && (
        <div className="space-y-6">
          {/* If search query yields no folders and no resources */}
          {cleanQuery && matchingFolders.length === 0 && matchingAllResources.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white/60 dark:bg-stone-900/40 border border-dashed border-stone-300 dark:border-stone-800 text-stone-500 dark:text-stone-400 shadow-sm">
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                No folders or resources found matching "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-xs text-amber-600 dark:text-amber-400 border border-stone-300 dark:border-stone-700 transition"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <>
              {/* Folders List */}
              {matchingFolders.length > 0 && (
                <div>
                  {cleanQuery && (
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                      Matching Folders ({matchingFolders.length})
                    </h3>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matchingFolders.map((folder) => {
                      const count = resourceMedia.filter((m) => m.folderId === folder.id).length;
                      const colors = getColorClasses(folder.color);

                      return (
                        <div
                          key={folder.id}
                          id={`folder-card-${folder.id}`}
                          onClick={() => {
                            setActiveFolderId(folder.id);
                            setSearchQuery('');
                          }}
                          className="group relative rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 p-5 cursor-pointer shadow-sm dark:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div
                                className={`w-10 h-10 rounded-xl ${colors.bg} ${colors.border} border flex items-center justify-center ${colors.text} transition group-hover:scale-105`}
                              >
                                <Folder className="w-5 h-5 fill-current/30" />
                              </div>

                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => onOpenCreateFolder(folder)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:text-stone-500 dark:hover:text-stone-300 dark:hover:bg-stone-800 transition"
                                  title="Edit Folder"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteFolder(folder.id)}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-stone-100 dark:text-stone-500 dark:hover:text-rose-400 dark:hover:bg-stone-800 transition"
                                  title="Delete Folder"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition">
                              {folder.name}
                            </h3>

                            {folder.description && (
                              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5 line-clamp-2 leading-relaxed">
                                {folder.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-xs text-stone-500">
                            <span className="font-semibold text-stone-600 dark:text-stone-400">
                              {count} {count === 1 ? 'Resource' : 'Resources'}
                            </span>
                            <span className="text-[11px] text-amber-600 dark:text-amber-500 font-medium group-hover:underline">
                              Open Folder →
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Direct Resource Matches Across Folders when searching at Root */}
              {cleanQuery && matchingAllResources.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3 flex items-center gap-2">
                    <span>Direct Resource Matches</span>
                    <span className="px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                      {matchingAllResources.length}
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matchingAllResources.map((item, idx) => {
                      const parentFolder = folders.find((f) => f.id === item.folderId);
                      return (
                        <div
                          key={item.id}
                          className="group rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 overflow-hidden shadow-sm dark:shadow-md flex flex-col justify-between"
                        >
                          <div
                            onClick={() => handleLaunchViewer(matchingAllResources, idx, parentFolder?.name)}
                            className="relative aspect-video w-full bg-stone-950 cursor-pointer overflow-hidden flex items-center justify-center select-none"
                          >
                            {item.type === 'video' ? (
                              <div className="w-full h-full relative flex items-center justify-center">
                                <video
                                  src={item.mediaUrl}
                                  preload="metadata"
                                  muted
                                  playsInline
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

                            {parentFolder && (
                              <div className="absolute top-2.5 left-2.5">
                                <span className="px-2 py-0.5 rounded-md bg-stone-950/85 backdrop-blur-sm text-amber-400 border border-stone-800 text-[10px] font-bold">
                                  📁 {parentFolder.name}
                                </span>
                              </div>
                            )}

                            <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition">
                              <span className="p-1.5 rounded-lg bg-stone-900/90 text-stone-200 border border-stone-700 inline-flex">
                                <Maximize2 className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <h4
                                onClick={() => handleLaunchViewer(matchingAllResources, idx, parentFolder?.name)}
                                className="text-sm font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer transition truncate"
                              >
                                {item.title}
                              </h4>
                              <EditableNotes
                                notes={item.notes}
                                onSave={async (newNotes) => {
                                  if (onUpdateNotes) {
                                    await onUpdateNotes(item.id, newNotes);
                                  }
                                }}
                                label="Notes / Cues"
                                placeholder="Add tips or cues for this resource..."
                              />
                            </div>

                            <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                              <button
                                type="button"
                                onClick={() => {
                                  if (parentFolder) {
                                    setActiveFolderId(parentFolder.id);
                                    setSearchQuery('');
                                  }
                                }}
                                className="text-[11px] text-amber-600 dark:text-amber-500 hover:underline font-medium"
                              >
                                View in Folder →
                              </button>
                              <span className="text-[11px] text-stone-500 dark:text-stone-400">
                                {item.type.toUpperCase()} • Offline
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* VIEW B: Active Folder Media List */}
      {activeFolder && (
        <div>
          {displayedFolderItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 rounded-2xl bg-white/60 dark:bg-stone-900/40 border border-dashed border-stone-300 dark:border-stone-800 text-center shadow-sm">
              <Folder className="w-12 h-12 text-stone-400 dark:text-stone-600 mb-2" />
              <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                {cleanQuery ? `No resources found matching "${searchQuery}"` : 'This folder is currently empty'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 mb-4">
                {cleanQuery
                  ? `Try checking for typos or clear the search filter.`
                  : 'Upload your stretching charts, eye exercise diagrams, or height routines.'}
              </p>
              {cleanQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-amber-600 dark:text-amber-400 text-xs font-bold border border-stone-300 dark:border-stone-700 transition"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenUploadResource(activeFolder.id)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload Media to {activeFolder.name}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedFolderItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 overflow-hidden shadow-sm dark:shadow-md flex flex-col justify-between"
                >
                  {/* Media Thumbnail */}
                  <div
                    onClick={() => handleLaunchViewer(displayedFolderItems, idx, activeFolder.name)}
                    className="relative aspect-video w-full bg-stone-950 cursor-pointer overflow-hidden flex items-center justify-center select-none"
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full relative flex items-center justify-center">
                        <video
                          src={item.mediaUrl}
                          preload="metadata"
                          muted
                          playsInline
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
                        onClick={() => handleLaunchViewer(displayedFolderItems, idx, activeFolder.name)}
                        className="text-sm font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer transition truncate"
                      >
                        {item.title}
                      </h4>
                      <EditableNotes
                        notes={item.notes}
                        onSave={async (newNotes) => {
                          if (onUpdateNotes) {
                            await onUpdateNotes(item.id, newNotes);
                          }
                        }}
                        label="Notes / Cues"
                        placeholder="Add tips or cues for this resource..."
                      />
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">
                        {item.type.toUpperCase()} • Offline
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteResource(item.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-stone-100 dark:text-stone-500 dark:hover:text-rose-400 dark:hover:bg-stone-800 transition"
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
