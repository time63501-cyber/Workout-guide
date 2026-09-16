import React, { useState, useEffect, useCallback } from 'react';
import { DayOfWeek, WorkoutMediaItem, ResourceFolder, ResourceMediaItem } from './types';
import {
  getAllWorkoutMedia,
  saveWorkoutMedia,
  deleteWorkoutMedia,
  updateWorkoutMediaDays,
  getAllResourceFolders,
  saveResourceFolder,
  deleteResourceFolder,
  getAllResourceMedia,
  saveResourceMedia,
  deleteResourceMedia,
  getStorageEstimate,
} from './services/storage';
import { Header, ActiveTab } from './components/Header';
import { DaySelector } from './components/DaySelector';
import { WorkoutDayView } from './components/WorkoutDayView';
import { ScheduleManager } from './components/ScheduleManager';
import { MediaLibrary } from './components/MediaLibrary';
import { FolderManager } from './components/FolderManager';
import { CreateFolderModal } from './components/CreateFolderModal';
import { ResourceUploadModal } from './components/ResourceUploadModal';
import { MediaViewerModal } from './components/MediaViewerModal';
import { MediaUploadModal } from './components/MediaUploadModal';
import { GymRestTimer } from './components/GymRestTimer';

function getTodayDayOfWeek(): DayOfWeek {
  const dayIndex = new Date().getDay(); // 0 = Sunday, 1 = Monday, ...
  switch (dayIndex) {
    case 1:
      return 'monday';
    case 2:
      return 'tuesday';
    case 3:
      return 'wednesday';
    case 4:
      return 'thursday';
    case 5:
      return 'friday';
    case 6:
      return 'saturday';
    case 0:
    default:
      return 'sunday';
  }
}

export default function App() {
  const todayKey = getTodayDayOfWeek();

  // Core Workout Media State
  const [mediaItems, setMediaItems] = useState<WorkoutMediaItem[]>([]);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayKey);
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [storageUsedMb, setStorageUsedMb] = useState<string>('0');
  const [loading, setLoading] = useState<boolean>(true);

  // Resource Folders State (Separated from daily workout schedule)
  const [folders, setFolders] = useState<ResourceFolder[]>([]);
  const [resourceMedia, setResourceMedia] = useState<ResourceMediaItem[]>([]);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState<boolean>(false);
  const [folderToEdit, setFolderToEdit] = useState<ResourceFolder | null>(null);
  const [isResourceUploadOpen, setIsResourceUploadOpen] = useState<boolean>(false);
  const [resourceUploadFolderId, setResourceUploadFolderId] = useState<string>('');

  // Fullscreen Viewer state
  const [viewerItems, setViewerItems] = useState<WorkoutMediaItem[]>([]);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Workout Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [uploadInitialDay, setUploadInitialDay] = useState<DayOfWeek>(todayKey);

  // Rest timer state
  const [isTimerOpen, setIsTimerOpen] = useState<boolean>(false);
  const [timerKey, setTimerKey] = useState<number>(0);
  const [timerInitialSec, setTimerInitialSec] = useState<number>(60);

  // Load all local data from IndexedDB
  const refreshAllData = useCallback(async () => {
    try {
      const [workouts, loadedFolders, loadedResources, est] = await Promise.all([
        getAllWorkoutMedia(),
        getAllResourceFolders(),
        getAllResourceMedia(),
        getStorageEstimate(),
      ]);
      setMediaItems(workouts);
      setFolders(loadedFolders);
      setResourceMedia(loadedResources);
      setStorageUsedMb(est.usedMb);
    } catch (err) {
      console.error('Error loading data from local device storage:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // --- Handlers: Workout Media ---
  const handleSaveNewMedia = async (newItem: WorkoutMediaItem) => {
    const updated = await saveWorkoutMedia(newItem);
    setMediaItems(updated);
    const est = await getStorageEstimate();
    setStorageUsedMb(est.usedMb);
  };

  const handleDeleteMedia = async (id: string) => {
    const updated = await deleteWorkoutMedia(id);
    setMediaItems(updated);
    const est = await getStorageEstimate();
    setStorageUsedMb(est.usedMb);
    if (viewerIndex !== null) {
      setViewerIndex(null);
    }
  };

  const handleUpdateDays = async (id: string, days: DayOfWeek[]) => {
    const updated = await updateWorkoutMediaDays(id, days);
    setMediaItems(updated);
  };

  // --- Handlers: Resource Folders & Media ---
  const handleSaveFolder = async (folder: ResourceFolder) => {
    const updated = await saveResourceFolder(folder);
    setFolders(updated);
  };

  const handleDeleteFolder = async (folderId: string) => {
    const result = await deleteResourceFolder(folderId);
    setFolders(result.folders);
    setResourceMedia(result.resources);
    const est = await getStorageEstimate();
    setStorageUsedMb(est.usedMb);
  };

  const handleSaveResourceMedia = async (item: ResourceMediaItem) => {
    const updated = await saveResourceMedia(item);
    setResourceMedia(updated);
    const est = await getStorageEstimate();
    setStorageUsedMb(est.usedMb);
  };

  const handleDeleteResourceMedia = async (resourceId: string) => {
    const updated = await deleteResourceMedia(resourceId);
    setResourceMedia(updated);
    const est = await getStorageEstimate();
    setStorageUsedMb(est.usedMb);
  };

  const handleOpenCreateFolder = (editFolder?: ResourceFolder) => {
    setFolderToEdit(editFolder || null);
    setIsCreateFolderOpen(true);
  };

  const handleOpenUploadResource = (defaultFolderId?: string) => {
    const targetFolderId = defaultFolderId || (folders.length > 0 ? folders[0].id : '');
    setResourceUploadFolderId(targetFolderId);
    setIsResourceUploadOpen(true);
  };

  // --- Handlers: Viewer & Rest Timer ---
  const handleOpenViewerForDay = (index: number) => {
    const currentDayMedia = mediaItems.filter((m) => m.days.includes(selectedDay));
    setViewerItems(currentDayMedia);
    setViewerIndex(index);
  };

  const handleOpenViewerForLibrary = (index: number) => {
    setViewerItems(mediaItems);
    setViewerIndex(index);
  };

  const handleOpenViewerCustom = (items: WorkoutMediaItem[], index: number) => {
    setViewerItems(items);
    setViewerIndex(index);
  };

  const handleOpenUpload = (initialDay?: DayOfWeek) => {
    setUploadInitialDay(initialDay || selectedDay);
    setIsUploadOpen(true);
  };

  const handleTriggerRestTimer = (seconds: number) => {
    setTimerInitialSec(seconds);
    setIsTimerOpen(true);
    setTimerKey((prev) => prev + 1);
  };

  const handleSelectDayFromPlanner = (day: DayOfWeek) => {
    setSelectedDay(day);
    setActiveTab('today');
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-800 dark:selection:text-amber-200 transition-colors">
      {/* App Header with offline status, install prompt & navigation tabs */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenUpload={() => handleOpenUpload(selectedDay)}
        storageUsedMb={storageUsedMb}
        onToggleTimer={() => setIsTimerOpen(!isTimerOpen)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-stone-500 space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
            <p className="text-xs font-semibold tracking-wider uppercase">Loading Offline Guides...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Today's Workout Schedule */}
            {activeTab === 'today' && (
              <div className="space-y-6">
                <DaySelector
                  selectedDay={selectedDay}
                  onSelectDay={setSelectedDay}
                  mediaItems={mediaItems}
                  todayDayKey={todayKey}
                />

                <WorkoutDayView
                  dayKey={selectedDay}
                  mediaItems={mediaItems}
                  onOpenViewer={handleOpenViewerForDay}
                  onOpenUpload={() => handleOpenUpload(selectedDay)}
                  onUpdateDays={handleUpdateDays}
                  onDelete={handleDeleteMedia}
                />
              </div>
            )}

            {/* TAB 2: Weekly Split Schedule Planner */}
            {activeTab === 'schedule' && (
              <ScheduleManager
                mediaItems={mediaItems}
                onUpdateDays={handleUpdateDays}
                onOpenUpload={handleOpenUpload}
                onSelectDayForWorkout={handleSelectDayFromPlanner}
              />
            )}

            {/* TAB 3: Resource Folders (Stretching, Eyes, Height, etc. - Apart from Workout Schedule) */}
            {activeTab === 'folders' && (
              <FolderManager
                folders={folders}
                resourceMedia={resourceMedia}
                onOpenCreateFolder={handleOpenCreateFolder}
                onDeleteFolder={handleDeleteFolder}
                onOpenUploadResource={handleOpenUploadResource}
                onDeleteResource={handleDeleteResourceMedia}
                onOpenViewer={handleOpenViewerCustom}
              />
            )}

            {/* TAB 4: Workout Media Library & Backups */}
            {activeTab === 'library' && (
              <MediaLibrary
                mediaItems={mediaItems}
                onOpenViewer={handleOpenViewerForLibrary}
                onOpenUpload={() => handleOpenUpload(selectedDay)}
                onRefreshData={refreshAllData}
                onDelete={handleDeleteMedia}
                onUpdateDays={handleUpdateDays}
              />
            )}
          </>
        )}
      </main>

      {/* Persistent Gym Rest Interval Timer */}
      <GymRestTimer
        key={timerKey}
        defaultDuration={timerInitialSec}
        isOpen={isTimerOpen}
        onToggleOpen={() => setIsTimerOpen(!isTimerOpen)}
      />

      {/* Fullscreen Zoomable Guide Media Viewer Modal */}
      {viewerIndex !== null && viewerItems.length > 0 && (
        <MediaViewerModal
          mediaList={viewerItems}
          currentIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onSelectIndex={(newIdx) => setViewerIndex(newIdx)}
          onStartRestTimer={handleTriggerRestTimer}
        />
      )}

      {/* Workout Media Upload Modal */}
      {isUploadOpen && (
        <MediaUploadModal
          initialDay={uploadInitialDay}
          onClose={() => setIsUploadOpen(false)}
          onSave={handleSaveNewMedia}
        />
      )}

      {/* Create / Edit Resource Folder Modal */}
      {isCreateFolderOpen && (
        <CreateFolderModal
          initialFolder={folderToEdit}
          onClose={() => setIsCreateFolderOpen(false)}
          onSave={handleSaveFolder}
        />
      )}

      {/* Add Resource to Folder Modal */}
      {isResourceUploadOpen && folders.length > 0 && (
        <ResourceUploadModal
          folders={folders}
          defaultFolderId={resourceUploadFolderId || folders[0].id}
          onClose={() => setIsResourceUploadOpen(false)}
          onSave={handleSaveResourceMedia}
        />
      )}

      {/* Offline Storage Status Footer */}
      <footer className="mt-auto border-t border-stone-200 dark:border-stone-900 py-4 px-3 sm:px-6 text-center text-stone-500 text-xs transition-colors">
        <p className="max-w-md mx-auto leading-relaxed">
          Workout Media Guide &amp; Resource Folders • 100% Offline IndexedDB Device Storage • No Cloud Accounts Required
        </p>
      </footer>
    </div>
  );
}
