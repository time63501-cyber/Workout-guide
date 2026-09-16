import { get, set, del } from 'idb-keyval';
import { WorkoutMediaItem, DayOfWeek, ResourceFolder, ResourceMediaItem } from '../types';
import { SAMPLE_WORKOUT_MEDIA } from '../data/sampleWorkoutMedia';
import { SAMPLE_RESOURCE_FOLDERS, SAMPLE_RESOURCE_MEDIA } from '../data/sampleResourceFolders';

const INITIALIZED_KEY_V2 = 'workout_guide_initialized_v2';
const WORKOUT_META_KEY = 'workout_guide_media_meta_v2';
const FOLDERS_STORAGE_KEY = 'workout_guide_resource_folders_v2';
const RESOURCE_META_KEY = 'workout_guide_resource_meta_v2';

// In-memory cache of generated object URLs to revoke/manage
const activeObjectUrls = new Map<string, string>();

function getOrCreateObjectUrl(id: string, blob: Blob): string {
  const existing = activeObjectUrls.get(id);
  if (existing) {
    return existing;
  }
  const newUrl = URL.createObjectURL(blob);
  activeObjectUrls.set(id, newUrl);
  return newUrl;
}

function revokeObjectUrl(id: string) {
  const url = activeObjectUrls.get(id);
  if (url && url.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
    activeObjectUrls.delete(id);
  }
}

/**
 * Request Android Chrome & modern browsers to grant persistent storage
 * so that workout data and videos are never cleared on app restart or low memory.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const isPersisted = await navigator.storage.persist();
      console.log(`[Storage] Persistent storage granted: ${isPersisted}`);
      return isPersisted;
    }
  } catch (err) {
    console.warn('[Storage] Could not request persistence:', err);
  }
  return false;
}

// --- Daily Workout Media Storage ---

export async function getAllWorkoutMedia(): Promise<WorkoutMediaItem[]> {
  try {
    // Ensure persistence is requested on load
    requestPersistentStorage();

    // 1. Try reading metadata from IndexedDB
    let metaList = await get<WorkoutMediaItem[]>(WORKOUT_META_KEY);

    // 2. If IndexedDB had nothing or empty, check localStorage backup
    if (!metaList || !Array.isArray(metaList) || metaList.length === 0) {
      try {
        const localRaw = localStorage.getItem(WORKOUT_META_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            metaList = parsed;
            // Restore back to IndexedDB
            await set(WORKOUT_META_KEY, metaList);
            await set(INITIALIZED_KEY_V2, true);
          }
        }
      } catch (e) {
        console.warn('[Storage] Could not parse localStorage backup:', e);
      }
    }

    // 3. Check initialized state
    const isInitIdb = await get<boolean>(INITIALIZED_KEY_V2);
    const isInitLocal = localStorage.getItem(INITIALIZED_KEY_V2) === 'true';
    const isInit = isInitIdb || isInitLocal;

    if (!metaList || !Array.isArray(metaList)) {
      if (!isInit) {
        // First run ever: save sample items metadata and mark as initialized
        await set(WORKOUT_META_KEY, SAMPLE_WORKOUT_MEDIA);
        await set(INITIALIZED_KEY_V2, true);
        try {
          localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(SAMPLE_WORKOUT_MEDIA));
          localStorage.setItem(INITIALIZED_KEY_V2, 'true');
        } catch {}
        return SAMPLE_WORKOUT_MEDIA;
      }
      return [];
    }

    // Hydrate each item with its binary Blob URL if stored
    const hydrated: WorkoutMediaItem[] = [];
    for (const item of metaList) {
      if (item.isSample) {
        hydrated.push(item);
      } else {
        try {
          const blob = await get<Blob>(`workout_blob_${item.id}`);
          if (blob) {
            const objectUrl = getOrCreateObjectUrl(item.id, blob);
            hydrated.push({
              ...item,
              mediaBlob: blob,
              mediaUrl: objectUrl,
            });
          } else if (item.mediaUrl && item.mediaUrl.length > 0) {
            // Preserved base64 Data URL
            hydrated.push(item);
          } else {
            hydrated.push(item);
          }
        } catch (err) {
          console.warn(`[Storage] Could not load blob for ${item.id}:`, err);
          hydrated.push(item);
        }
      }
    }

    return hydrated;
  } catch (err) {
    console.error('[Storage] Failed to load workout media from IndexedDB:', err);
    try {
      const localRaw = localStorage.getItem(WORKOUT_META_KEY);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }
}

export async function saveWorkoutMedia(item: WorkoutMediaItem): Promise<WorkoutMediaItem[]> {
  try {
    // 1. If item has a binary Blob, save it cleanly in IndexedDB
    if (item.mediaBlob) {
      const cleanBlob = item.mediaBlob instanceof Blob
        ? item.mediaBlob.slice(0, item.mediaBlob.size, item.mimeType || item.mediaBlob.type || 'video/mp4')
        : item.mediaBlob;
      await set(`workout_blob_${item.id}`, cleanBlob);
      // Ensure we have an active object URL
      if (!item.mediaUrl || (!item.mediaUrl.startsWith('blob:') && !item.mediaUrl.startsWith('data:'))) {
        item.mediaUrl = getOrCreateObjectUrl(item.id, cleanBlob);
      }
    }

    // 2. Read existing metadata list
    const metaList = (await get<WorkoutMediaItem[]>(WORKOUT_META_KEY)) || [];
    
    // Clean metadata item: store metadata without keeping the heavy blob inside the meta array.
    // Preserve base64 data URLs for drawings/images so they never depend on temporary blob URLs!
    const isDataUrl = Boolean(item.mediaUrl && item.mediaUrl.startsWith('data:'));
    const metaToStore: WorkoutMediaItem = {
      id: item.id,
      title: item.title,
      type: item.type,
      mediaUrl: isDataUrl ? item.mediaUrl : (item.isSample ? item.mediaUrl : ''),
      days: item.days,
      category: item.category,
      notes: item.notes,
      order: item.order,
      createdAt: item.createdAt,
      fileName: item.fileName,
      fileSize: item.fileSize,
      mimeType: item.mimeType,
      isSample: item.isSample,
    };

    const existingIdx = metaList.findIndex((m) => m.id === item.id);
    let updatedMeta: WorkoutMediaItem[];
    if (existingIdx >= 0) {
      updatedMeta = [...metaList];
      updatedMeta[existingIdx] = metaToStore;
    } else {
      updatedMeta = [metaToStore, ...metaList];
    }

    // Persist to both IndexedDB and localStorage mirror
    await set(WORKOUT_META_KEY, updatedMeta);
    await set(INITIALIZED_KEY_V2, true);
    try {
      localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(updatedMeta));
      localStorage.setItem(INITIALIZED_KEY_V2, 'true');
    } catch {}

    // Return the fresh hydrated list
    return await getAllWorkoutMedia();
  } catch (err) {
    console.error('[Storage] Error saving workout media:', err);
    throw err;
  }
}

export async function deleteWorkoutMedia(id: string): Promise<WorkoutMediaItem[]> {
  try {
    // Remove binary blob
    await del(`workout_blob_${id}`);
    revokeObjectUrl(id);

    // Update metadata
    const metaList = (await get<WorkoutMediaItem[]>(WORKOUT_META_KEY)) || [];
    const updated = metaList.filter((m) => m.id !== id);
    await set(WORKOUT_META_KEY, updated);
    try {
      localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(updated));
    } catch {}

    return await getAllWorkoutMedia();
  } catch (err) {
    console.error('[Storage] Error deleting workout media:', err);
    throw err;
  }
}

export async function updateWorkoutMediaDays(id: string, days: DayOfWeek[]): Promise<WorkoutMediaItem[]> {
  try {
    const metaList = (await get<WorkoutMediaItem[]>(WORKOUT_META_KEY)) || [];
    const updated = metaList.map((item) => {
      if (item.id === id) {
        return { ...item, days };
      }
      return item;
    });
    await set(WORKOUT_META_KEY, updated);
    try {
      localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(updated));
    } catch {}
    return await getAllWorkoutMedia();
  } catch (err) {
    console.error('[Storage] Error updating workout media days:', err);
    throw err;
  }
}

export async function updateWorkoutMediaNotes(id: string, notes: string): Promise<WorkoutMediaItem[]> {
  try {
    const metaList = (await get<WorkoutMediaItem[]>(WORKOUT_META_KEY)) || [];
    const updated = metaList.map((item) => {
      if (item.id === id) {
        return { ...item, notes: notes.trim() };
      }
      return item;
    });
    await set(WORKOUT_META_KEY, updated);
    try {
      localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(updated));
    } catch {}
    return await getAllWorkoutMedia();
  } catch (err) {
    console.error('[Storage] Error updating workout media notes:', err);
    throw err;
  }
}

export async function resetToSampleMedia(): Promise<WorkoutMediaItem[]> {
  try {
    // Clear custom workout blobs
    const metaList = (await get<WorkoutMediaItem[]>(WORKOUT_META_KEY)) || [];
    for (const item of metaList) {
      if (!item.isSample) {
        await del(`workout_blob_${item.id}`);
        revokeObjectUrl(item.id);
      }
    }
    await set(WORKOUT_META_KEY, SAMPLE_WORKOUT_MEDIA);
    await set(INITIALIZED_KEY_V2, true);
    try {
      localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(SAMPLE_WORKOUT_MEDIA));
      localStorage.setItem(INITIALIZED_KEY_V2, 'true');
    } catch {}
    return SAMPLE_WORKOUT_MEDIA;
  } catch (err) {
    console.error('[Storage] Error resetting to sample media:', err);
    return SAMPLE_WORKOUT_MEDIA;
  }
}

// --- Resource Folders & Media Storage ---

export async function getAllResourceFolders(): Promise<ResourceFolder[]> {
  try {
    let stored = await get<ResourceFolder[]>(FOLDERS_STORAGE_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      try {
        const localRaw = localStorage.getItem(FOLDERS_STORAGE_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            stored = parsed;
            await set(FOLDERS_STORAGE_KEY, stored);
          }
        }
      } catch {}
    }

    if (!stored || !Array.isArray(stored)) {
      await set(FOLDERS_STORAGE_KEY, SAMPLE_RESOURCE_FOLDERS);
      try {
        localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(SAMPLE_RESOURCE_FOLDERS));
      } catch {}
      return SAMPLE_RESOURCE_FOLDERS;
    }
    return stored;
  } catch (err) {
    console.error('[Storage] Failed to load folders from IndexedDB:', err);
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
  try {
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export async function deleteResourceFolder(folderId: string): Promise<{
  folders: ResourceFolder[];
  resources: ResourceMediaItem[];
}> {
  const currentFolders = await getAllResourceFolders();
  const updatedFolders = currentFolders.filter((f) => f.id !== folderId);
  await set(FOLDERS_STORAGE_KEY, updatedFolders);
  try {
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(updatedFolders));
  } catch {}

  // Remove all media and blobs inside this deleted folder
  const currentMedia = await getAllResourceMedia();
  const toDelete = currentMedia.filter((m) => m.folderId === folderId);
  for (const m of toDelete) {
    await del(`resource_blob_${m.id}`);
    revokeObjectUrl(m.id);
  }

  const metaList = (await get<ResourceMediaItem[]>(RESOURCE_META_KEY)) || [];
  const updatedMeta = metaList.filter((m) => m.folderId !== folderId);
  await set(RESOURCE_META_KEY, updatedMeta);
  try {
    localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(updatedMeta));
  } catch {}

  const updatedResources = await getAllResourceMedia();
  return { folders: updatedFolders, resources: updatedResources };
}

export async function getAllResourceMedia(): Promise<ResourceMediaItem[]> {
  try {
    let metaList = await get<ResourceMediaItem[]>(RESOURCE_META_KEY);
    if (!metaList || !Array.isArray(metaList) || metaList.length === 0) {
      try {
        const localRaw = localStorage.getItem(RESOURCE_META_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            metaList = parsed;
            await set(RESOURCE_META_KEY, metaList);
          }
        }
      } catch {}
    }

    if (!metaList || !Array.isArray(metaList)) {
      await set(RESOURCE_META_KEY, SAMPLE_RESOURCE_MEDIA);
      try {
        localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(SAMPLE_RESOURCE_MEDIA));
      } catch {}
      return SAMPLE_RESOURCE_MEDIA;
    }

    const hydrated: ResourceMediaItem[] = [];
    for (const item of metaList) {
      if (item.isSample) {
        hydrated.push(item);
      } else {
        try {
          const blob = await get<Blob>(`resource_blob_${item.id}`);
          if (blob) {
            const objectUrl = getOrCreateObjectUrl(item.id, blob);
            hydrated.push({
              ...item,
              mediaBlob: blob,
              mediaUrl: objectUrl,
            });
          } else if (item.mediaUrl && item.mediaUrl.length > 0) {
            hydrated.push(item);
          } else {
            hydrated.push(item);
          }
        } catch (err) {
          console.warn(`[Storage] Could not load resource blob for ${item.id}:`, err);
          hydrated.push(item);
        }
      }
    }

    return hydrated;
  } catch (err) {
    console.error('[Storage] Failed to load resource media from IndexedDB:', err);
    return SAMPLE_RESOURCE_MEDIA;
  }
}

export async function saveResourceMedia(item: ResourceMediaItem): Promise<ResourceMediaItem[]> {
  try {
    if (item.mediaBlob) {
      const cleanBlob = item.mediaBlob instanceof Blob
        ? item.mediaBlob.slice(0, item.mediaBlob.size, item.mimeType || item.mediaBlob.type || 'video/mp4')
        : item.mediaBlob;
      await set(`resource_blob_${item.id}`, cleanBlob);
      if (!item.mediaUrl || (!item.mediaUrl.startsWith('blob:') && !item.mediaUrl.startsWith('data:'))) {
        item.mediaUrl = getOrCreateObjectUrl(item.id, cleanBlob);
      }
    }

    const metaList = (await get<ResourceMediaItem[]>(RESOURCE_META_KEY)) || [];
    const isDataUrl = Boolean(item.mediaUrl && item.mediaUrl.startsWith('data:'));
    const metaToStore: ResourceMediaItem = {
      id: item.id,
      folderId: item.folderId,
      title: item.title,
      type: item.type,
      mediaUrl: isDataUrl ? item.mediaUrl : (item.isSample ? item.mediaUrl : ''),
      notes: item.notes,
      createdAt: item.createdAt,
      fileName: item.fileName,
      fileSize: item.fileSize,
      mimeType: item.mimeType,
      isSample: item.isSample,
    };

    const existingIdx = metaList.findIndex((m) => m.id === item.id);
    let updatedMeta: ResourceMediaItem[];
    if (existingIdx >= 0) {
      updatedMeta = [...metaList];
      updatedMeta[existingIdx] = metaToStore;
    } else {
      updatedMeta = [metaToStore, ...metaList];
    }

    await set(RESOURCE_META_KEY, updatedMeta);
    try {
      localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(updatedMeta));
    } catch {}
    return await getAllResourceMedia();
  } catch (err) {
    console.error('[Storage] Error saving resource media:', err);
    throw err;
  }
}

export async function deleteResourceMedia(id: string): Promise<ResourceMediaItem[]> {
  try {
    await del(`resource_blob_${id}`);
    revokeObjectUrl(id);

    const metaList = (await get<ResourceMediaItem[]>(RESOURCE_META_KEY)) || [];
    const updated = metaList.filter((m) => m.id !== id);
    await set(RESOURCE_META_KEY, updated);
    try {
      localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(updated));
    } catch {}

    return await getAllResourceMedia();
  } catch (err) {
    console.error('[Storage] Error deleting resource media:', err);
    throw err;
  }
}

export async function updateResourceMediaNotes(id: string, notes: string): Promise<ResourceMediaItem[]> {
  try {
    const metaList = (await get<ResourceMediaItem[]>(RESOURCE_META_KEY)) || [];
    const updated = metaList.map((item) => {
      if (item.id === id) {
        return { ...item, notes: notes.trim() };
      }
      return item;
    });
    await set(RESOURCE_META_KEY, updated);
    try {
      localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(updated));
    } catch {}
    return await getAllResourceMedia();
  } catch (err) {
    console.error('[Storage] Error updating resource media notes:', err);
    throw err;
  }
}

// --- Backup & Restore (Full Package) ---

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/octet-stream';
  const bstr = atob(parts[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

export async function exportBackupJson(): Promise<string> {
  const workoutMedia = await getAllWorkoutMedia();
  const folders = await getAllResourceFolders();
  const resourceMedia = await getAllResourceMedia();

  // For portable backup, convert blobs to base64 export format
  const exportableWorkouts = [];
  for (const item of workoutMedia) {
    if (item.mediaBlob) {
      const b64 = await blobToBase64(item.mediaBlob);
      exportableWorkouts.push({ ...item, mediaUrl: b64, mediaBlob: undefined });
    } else {
      exportableWorkouts.push(item);
    }
  }

  const exportableResources = [];
  for (const item of resourceMedia) {
    if (item.mediaBlob) {
      const b64 = await blobToBase64(item.mediaBlob);
      exportableResources.push({ ...item, mediaUrl: b64, mediaBlob: undefined });
    } else {
      exportableResources.push(item);
    }
  }

  return JSON.stringify(
    {
      version: 3,
      exportedAt: new Date().toISOString(),
      workoutMedia: exportableWorkouts,
      folders,
      resourceMedia: exportableResources,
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

  const importedWorkouts: WorkoutMediaItem[] = parsed.workoutMedia || parsed.items || [];
  const folders: ResourceFolder[] = parsed.folders || SAMPLE_RESOURCE_FOLDERS;
  const importedResources: ResourceMediaItem[] = parsed.resourceMedia || SAMPLE_RESOURCE_MEDIA;

  // Restore workouts
  for (const item of importedWorkouts) {
    if (item.mediaUrl && item.mediaUrl.startsWith('data:') && !item.isSample) {
      const blob = base64ToBlob(item.mediaUrl);
      await set(`workout_blob_${item.id}`, blob);
      item.mediaBlob = blob;
      item.mediaUrl = '';
    }
  }
  const cleanWorkoutMeta = importedWorkouts.map((w) => ({
    ...w,
    mediaUrl: w.isSample ? w.mediaUrl : '',
    mediaBlob: undefined,
  }));
  await set(WORKOUT_META_KEY, cleanWorkoutMeta);
  await set(INITIALIZED_KEY_V2, true);

  // Restore folders
  await set(FOLDERS_STORAGE_KEY, folders);

  // Restore resources
  for (const item of importedResources) {
    if (item.mediaUrl && item.mediaUrl.startsWith('data:') && !item.isSample) {
      const blob = base64ToBlob(item.mediaUrl);
      await set(`resource_blob_${item.id}`, blob);
      item.mediaBlob = blob;
      item.mediaUrl = '';
    }
  }
  const cleanResourceMeta = importedResources.map((r) => ({
    ...r,
    mediaUrl: r.isSample ? r.mediaUrl : '',
    mediaBlob: undefined,
  }));
  await set(RESOURCE_META_KEY, cleanResourceMeta);

  return {
    workoutMedia: await getAllWorkoutMedia(),
    folders: await getAllResourceFolders(),
    resourceMedia: await getAllResourceMedia(),
  };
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
