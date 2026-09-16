import { get, set } from 'idb-keyval';
import { WorkoutMediaItem, DayOfWeek, ResourceFolder, ResourceMediaItem } from '../types';
import { SAMPLE_WORKOUT_MEDIA } from '../data/sampleWorkoutMedia';
import { SAMPLE_RESOURCE_FOLDERS, SAMPLE_RESOURCE_MEDIA } from '../data/sampleResourceFolders';

const STORAGE_KEY = 'workout_guide_media_collection';
const FOLDERS_STORAGE_KEY = 'workout_guide_resource_folders';
const RESOURCES_STORAGE_KEY = 'workout_guide_resource_media';

// --- Daily Workout Media Storage ---

export async function getAllWorkoutMedia(): Promise<WorkoutMediaItem[]> {
  try {
    const stored = await get<WorkoutMediaItem[]>(STORAGE_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      await set(STORAGE_KEY, SAMPLE_WORKOUT_MEDIA);
      return SAMPLE_WORKOUT_MEDIA;
    }
    return stored;
  } catch (err) {
    console.error('Failed to load media from IndexedDB, using fallback:', err);
    return SAMPLE_WORKOUT_MEDIA;
  }
}

export async function saveWorkoutMedia(item: WorkoutMediaItem): Promise<WorkoutMediaItem[]> {
  const current = await getAllWorkoutMedia();
  const existingIdx = current.findIndex((m) => m.id === item.id);
  let updated: WorkoutMediaItem[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = item;
  } else {
    updated = [item, ...current];
  }
  await set(STORAGE_KEY, updated);
  return updated;
}

export async function deleteWorkoutMedia(id: string): Promise<WorkoutMediaItem[]> {
  const current = await getAllWorkoutMedia();
  const updated = current.filter((m) => m.id !== id);
  await set(STORAGE_KEY, updated);
  return updated;
}

export async function updateWorkoutMediaDays(id: string, days: DayOfWeek[]): Promise<WorkoutMediaItem[]> {
  const current = await getAllWorkoutMedia();
  const updated = current.map((item) => {
    if (item.id === id) {
      return { ...item, days };
    }
    return item;
  });
  await set(STORAGE_KEY, updated);
  return updated;
}

export async function resetToSampleMedia(): Promise<WorkoutMediaItem[]> {
  await set(STORAGE_KEY, SAMPLE_WORKOUT_MEDIA);
  return SAMPLE_WORKOUT_MEDIA;
}

// --- Resource Folders & Media Storage ---

export async function getAllResourceFolders(): Promise<ResourceFolder[]> {
  try {
    const stored = await get<ResourceFolder[]>(FOLDERS_STORAGE_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      await set(FOLDERS_STORAGE_KEY, SAMPLE_RESOURCE_FOLDERS);
      return SAMPLE_RESOURCE_FOLDERS;
    }
    return stored;
  } catch (err) {
    console.error('Failed to load folders from IndexedDB:', err);
    return SAMPLE_RESOURCE_FOLDERS;
  }
}

export async function saveResourceFolder(folder: ResourceFolder): Promise<ResourceFolder[]> {
  const current = await getAllResourceFolders();
  const existingIdx = current.findIndex((f) => f.id === folder.id);
  let updated: ResourceFolder[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = folder;
  } else {
    updated = [...current, folder];
  }
  await set(FOLDERS_STORAGE_KEY, updated);
  return updated;
}

export async function deleteResourceFolder(folderId: string): Promise<{
  folders: ResourceFolder[];
  resources: ResourceMediaItem[];
}> {
  const currentFolders = await getAllResourceFolders();
  const updatedFolders = currentFolders.filter((f) => f.id !== folderId);
  await set(FOLDERS_STORAGE_KEY, updatedFolders);

  // Also remove all media inside this deleted folder
  const currentMedia = await getAllResourceMedia();
  const updatedMedia = currentMedia.filter((m) => m.folderId !== folderId);
  await set(RESOURCES_STORAGE_KEY, updatedMedia);

  return { folders: updatedFolders, resources: updatedMedia };
}

export async function getAllResourceMedia(): Promise<ResourceMediaItem[]> {
  try {
    const stored = await get<ResourceMediaItem[]>(RESOURCES_STORAGE_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      await set(RESOURCES_STORAGE_KEY, SAMPLE_RESOURCE_MEDIA);
      return SAMPLE_RESOURCE_MEDIA;
    }
    return stored;
  } catch (err) {
    console.error('Failed to load resource media from IndexedDB:', err);
    return SAMPLE_RESOURCE_MEDIA;
  }
}

export async function saveResourceMedia(item: ResourceMediaItem): Promise<ResourceMediaItem[]> {
  const current = await getAllResourceMedia();
  const existingIdx = current.findIndex((m) => m.id === item.id);
  let updated: ResourceMediaItem[];
  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = item;
  } else {
    updated = [item, ...current];
  }
  await set(RESOURCES_STORAGE_KEY, updated);
  return updated;
}

export async function deleteResourceMedia(id: string): Promise<ResourceMediaItem[]> {
  const current = await getAllResourceMedia();
  const updated = current.filter((m) => m.id !== id);
  await set(RESOURCES_STORAGE_KEY, updated);
  return updated;
}

// --- Backup & Restore (Full Package) ---

export async function exportBackupJson(): Promise<string> {
  const workoutMedia = await getAllWorkoutMedia();
  const folders = await getAllResourceFolders();
  const resourceMedia = await getAllResourceMedia();

  return JSON.stringify(
    {
      version: 2,
      exportedAt: new Date().toISOString(),
      workoutMedia,
      folders,
      resourceMedia,
    },
    null,
    2
  );
}

export async function importBackupJson(jsonString: string): Promise<{
  workoutMedia: WorkoutMediaItem[];
  folders: ResourceFolder[];
  resourceMedia: ResourceMediaItem[];
}> {
  const parsed = JSON.parse(jsonString);

  // Handle version 2 or version 1 backup
  const workoutMedia: WorkoutMediaItem[] = parsed.workoutMedia || parsed.items || [];
  const folders: ResourceFolder[] = parsed.folders || SAMPLE_RESOURCE_FOLDERS;
  const resourceMedia: ResourceMediaItem[] = parsed.resourceMedia || SAMPLE_RESOURCE_MEDIA;

  if (workoutMedia.length > 0) {
    await set(STORAGE_KEY, workoutMedia);
  }
  if (folders.length > 0) {
    await set(FOLDERS_STORAGE_KEY, folders);
  }
  if (resourceMedia.length > 0) {
    await set(RESOURCES_STORAGE_KEY, resourceMedia);
  }

  return { workoutMedia, folders, resourceMedia };
}

export async function getStorageEstimate(): Promise<{ usedMb: string; available: boolean }> {
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const usedMb = ((estimate.usage || 0) / (1024 * 1024)).toFixed(1);
      return { usedMb, available: true };
    } catch {
      return { usedMb: '0', available: false };
    }
  }
  return { usedMb: '0', available: false };
}
