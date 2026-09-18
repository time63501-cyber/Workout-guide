import { get, set, del } from 'idb-keyval';
import JSZip from 'jszip';
import {
  WorkoutMediaItem,
  DayOfWeek,
  ResourceFolder,
  ResourceMediaItem,
  MarkdownNote,
  CompleteBackupData,
} from '../types';
import { SAMPLE_WORKOUT_MEDIA } from '../data/sampleWorkoutMedia';
import { SAMPLE_RESOURCE_FOLDERS, SAMPLE_RESOURCE_MEDIA } from '../data/sampleResourceFolders';

const INITIALIZED_KEY_V2 = 'workout_guide_initialized_v2';
const WORKOUT_META_KEY = 'workout_guide_media_meta_v2';
const FOLDERS_STORAGE_KEY = 'workout_guide_resource_folders_v2';
const RESOURCE_META_KEY = 'workout_guide_resource_meta_v2';
const MARKDOWN_NOTES_STORAGE_KEY = 'workout_guide_markdown_notes_v1';
const COMPLETIONS_STORAGE_KEY = 'workout_guide_completions_v2';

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

// --- Markdown Notes Storage (.md) ---

export const SAMPLE_MARKDOWN_NOTES: MarkdownNote[] = [
  {
    id: 'note-push-day',
    title: 'Push Day Form Cues & Cautions',
    category: 'Form Cues',
    tags: ['Chest', 'Shoulders', 'Triceps'],
    content: `# Push Day Form Cues & Checkpoints

> **Primary Objective:** Protect the rotator cuff while maximizing pectoral & deltoid mechanical tension.

---

### Incline Dumbbell Bench Press
- [ ] Retract and depress scapula firmly into bench pad
- [ ] 30–45° bench angle — avoid overly upright incline
- [ ] Elbows tucked at **45–60°**, never flared straight out at 90°
- [ ] 3-second eccentric (down), 1-second dynamic drive up
- [ ] Deep stretch at bottom without overextending shoulder joint capsule

---

### Overhead Press (Barbell / Dumbbell)
- [ ] Squeeze glutes and brace core to prevent lumbar hyperextension
- [ ] Clear chin, press vertically in natural arc close to face
- [ ] Shrug slightly at lockout to stabilize clavicles
- [ ] Control descent down to upper clavicle line

---

### Chest Dips & Pushups Finisher
- [ ] Slight forward torso lean (~15–20°) targets pectoral fibers
- [ ] Stop descent when shoulders align with elbows
- [ ] Perform controlled 2-second negatives to failure
`,
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'note-posture-routine',
    title: 'Posture & Spinal Decompression Routine',
    category: 'Mobility',
    tags: ['Posture', 'Spine', 'Mobility'],
    content: `# Posture & Spinal Decompression Routine

Daily protocol for thoracic extension, anterior chain opening, and desk posture recovery:

---

### Morning Activation (5–8 mins)
1. **Cat-Cow Breathing**: 10 slow rhythmic cycles articulating thoracic vertebrae.
2. **Dead Hangs**: 2 x 45s from pull-up bar (decompresses spine & opens shoulders).
3. **World's Greatest Stretch**: 5 reps each side with full thoracic rotation.

---

### Desk Work Micro-Breaks
- Every 45 minutes: **Wall Angels** x 10 reps
- Doorway pec stretch: 30s per side
- Chin tucks: 10 reps (resets forward head posture)

---

### Nightly Wind-Down
- [ ] 3 minutes lying with foam roller across thoracic spine
- [ ] Diaphragmatic box breathing (4s inhale, 4s hold, 4s exhale, 4s hold)
`,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'note-gym-log',
    title: 'Workout Training Journal & PR Tracker',
    category: 'Log',
    tags: ['Journal', 'PRs', 'Tracking'],
    content: `# Workout Training Journal & PR Tracker

### Today's Training Log Template:

## [Date: 2026-09-16] — Push Session
**Focus:** Progressive Overload & Clean Tempo  
**Energy Level:** 9/10  

| Exercise | Set 1 | Set 2 | Set 3 | Set 4 | Notes |
|---|---|---|---|---|---|
| Incline DB Press | 32 kg x 8 | 32 kg x 8 | 34 kg x 6 (PR!) | 30 kg x 10 | Kept elbows tucked |
| Seated Cable Row | 70 kg x 10 | 75 kg x 10 | 80 kg x 8 | 80 kg x 8 | Clean lat squeeze |
| Lateral Raises | 12 kg x 15 | 12 kg x 14 | 10 kg x 18 | Drop to 8kg | Strict tempo |

---

### Post-Workout Notes & Reflections:
- Hydration on point (2.5L prior to workout).
- Left shoulder felt 100% stable with scapular retraction cues.
- Next week: aim for 34 kg x 7 on Incline DB Press.
`,
    createdAt: Date.now() - 86400000 * 7,
    updatedAt: Date.now() - 86400000 * 3,
  },
];

export async function getAllMarkdownNotes(): Promise<MarkdownNote[]> {
  try {
    let stored = await get<MarkdownNote[]>(MARKDOWN_NOTES_STORAGE_KEY);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      try {
        const localRaw = localStorage.getItem(MARKDOWN_NOTES_STORAGE_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            stored = parsed;
            await set(MARKDOWN_NOTES_STORAGE_KEY, stored);
          }
        }
      } catch {}
    }

    if (!stored || !Array.isArray(stored)) {
      await set(MARKDOWN_NOTES_STORAGE_KEY, SAMPLE_MARKDOWN_NOTES);
      try {
        localStorage.setItem(MARKDOWN_NOTES_STORAGE_KEY, JSON.stringify(SAMPLE_MARKDOWN_NOTES));
      } catch {}
      return SAMPLE_MARKDOWN_NOTES;
    }
    return stored;
  } catch (err) {
    console.error('[Storage] Failed to load markdown notes:', err);
    return SAMPLE_MARKDOWN_NOTES;
  }
}

export async function saveMarkdownNote(note: MarkdownNote): Promise<MarkdownNote[]> {
  const current = await getAllMarkdownNotes();
  const existingIdx = current.findIndex((n) => n.id === note.id);
  let updated: MarkdownNote[];
  const noteToSave: MarkdownNote = {
    ...note,
    updatedAt: Date.now(),
  };

  if (existingIdx >= 0) {
    updated = [...current];
    updated[existingIdx] = noteToSave;
  } else {
    updated = [noteToSave, ...current];
  }

  await set(MARKDOWN_NOTES_STORAGE_KEY, updated);
  try {
    localStorage.setItem(MARKDOWN_NOTES_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export async function deleteMarkdownNote(id: string): Promise<MarkdownNote[]> {
  const current = await getAllMarkdownNotes();
  const updated = current.filter((n) => n.id !== id);
  await set(MARKDOWN_NOTES_STORAGE_KEY, updated);
  try {
    localStorage.setItem(MARKDOWN_NOTES_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

// --- Backup & Restore (Full Package with Original Media) ---

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function base64ToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    return new Blob([], { type: 'application/octet-stream' });
  }
  const header = dataUrl.substring(0, commaIdx);
  const base64Data = dataUrl.substring(commaIdx + 1);
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';

  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export type BackupProgressCallback = (statusText: string, percentage: number) => void;

export async function exportBackupJson(onProgress?: BackupProgressCallback): Promise<string> {
  onProgress?.('Reading workout routines and metadata...', 5);
  const workoutMedia = await getAllWorkoutMedia();
  const folders = await getAllResourceFolders();
  const resourceMedia = await getAllResourceMedia();
  const markdownNotes = await getAllMarkdownNotes();

  const totalItems = workoutMedia.length + resourceMedia.length;
  let processed = 0;

  // 1. Pack workout media with original media Blobs converted to Base64
  const exportableWorkouts: WorkoutMediaItem[] = [];
  for (let i = 0; i < workoutMedia.length; i++) {
    const item = workoutMedia[i];
    processed++;
    const percent = Math.round((processed / Math.max(1, totalItems)) * 80);
    onProgress?.(`Packing workout ${i + 1}/${workoutMedia.length}: ${item.title}`, percent);

    // Ensure blob is loaded even if it was evicted from active memory
    let blob = item.mediaBlob;
    if (!blob && !item.isSample) {
      try {
        blob = (await get<Blob>(`workout_blob_${item.id}`)) || undefined;
      } catch (err) {
        console.warn(`Could not load blob for workout ${item.id}`, err);
      }
    }

    if (blob) {
      const b64 = await blobToBase64(blob);
      exportableWorkouts.push({
        ...item,
        mediaUrl: b64,
        mediaBlob: undefined,
      });
    } else {
      exportableWorkouts.push({
        ...item,
        mediaBlob: undefined,
      });
    }
  }

  // 2. Pack resource media with original media Blobs
  const exportableResources: ResourceMediaItem[] = [];
  for (let i = 0; i < resourceMedia.length; i++) {
    const item = resourceMedia[i];
    processed++;
    const percent = Math.round((processed / Math.max(1, totalItems)) * 80);
    onProgress?.(`Packing resource ${i + 1}/${resourceMedia.length}: ${item.title}`, percent);

    let blob = item.mediaBlob;
    if (!blob && !item.isSample) {
      try {
        blob = (await get<Blob>(`resource_blob_${item.id}`)) || undefined;
      } catch (err) {
        console.warn(`Could not load blob for resource ${item.id}`, err);
      }
    }

    if (blob) {
      const b64 = await blobToBase64(blob);
      exportableResources.push({
        ...item,
        mediaUrl: b64,
        mediaBlob: undefined,
      });
    } else {
      exportableResources.push({
        ...item,
        mediaBlob: undefined,
      });
    }
  }

  onProgress?.('Packaging Markdown notes & generating backup bundle...', 95);

  const completions = await getAllCompletions();

  const backupData: CompleteBackupData = {
    version: 5,
    app: 'WorkoutGuideOffline',
    exportedAt: new Date().toISOString(),
    totalWorkouts: exportableWorkouts.length,
    totalFolders: folders.length,
    totalResources: exportableResources.length,
    totalNotes: markdownNotes.length,
    workoutMedia: exportableWorkouts,
    folders,
    resourceMedia: exportableResources,
    markdownNotes,
    completions,
  };

  const jsonString = JSON.stringify(backupData, null, 2);
  onProgress?.('Backup ready for download!', 100);
  return jsonString;
}

export interface BackupRestoreResult {
  workoutMedia: WorkoutMediaItem[];
  folders: ResourceFolder[];
  resourceMedia: ResourceMediaItem[];
  markdownNotes: MarkdownNote[];
  completionsDays: number;
}

/**
 * Common restoration engine that imports workouts, resource folders,
 * original media blobs, Markdown notes, AND completion streaks into IndexedDB + localStorage.
 */
export async function restoreFromParsedBackupData(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  parsed: any,
  onProgress?: BackupProgressCallback
): Promise<BackupRestoreResult> {
  onProgress?.('Parsing and validating backup contents...', 15);

  const importedWorkouts: WorkoutMediaItem[] = parsed.workoutMedia || parsed.items || [];
  const folders: ResourceFolder[] = parsed.folders || SAMPLE_RESOURCE_FOLDERS;
  const importedResources: ResourceMediaItem[] = parsed.resourceMedia || SAMPLE_RESOURCE_MEDIA;
  const importedNotes: MarkdownNote[] = parsed.markdownNotes || SAMPLE_MARKDOWN_NOTES;

  const totalMedia = importedWorkouts.length + importedResources.length;
  let restoredCount = 0;

  // 1. Restore workouts and save native Blobs into IndexedDB
  for (let i = 0; i < importedWorkouts.length; i++) {
    const item = importedWorkouts[i];
    restoredCount++;
    const pct = 15 + Math.round((restoredCount / Math.max(1, totalMedia)) * 45);
    onProgress?.(`Restoring workout ${i + 1}/${importedWorkouts.length}: ${item.title}`, pct);

    if (item.mediaUrl && item.mediaUrl.startsWith('data:') && !item.isSample) {
      try {
        const blob = base64ToBlob(item.mediaUrl);
        await set(`workout_blob_${item.id}`, blob);
        item.mediaBlob = blob;
        item.mediaUrl = '';
      } catch (err) {
        console.warn(`Error converting base64 blob for workout ${item.id}:`, err);
      }
    }
  }

  const cleanWorkoutMeta = importedWorkouts.map((w) => ({
    ...w,
    mediaUrl: w.isSample ? w.mediaUrl : '',
    mediaBlob: undefined,
  }));
  await set(WORKOUT_META_KEY, cleanWorkoutMeta);
  try {
    localStorage.setItem(WORKOUT_META_KEY, JSON.stringify(cleanWorkoutMeta));
  } catch {}
  await set(INITIALIZED_KEY_V2, true);
  try {
    localStorage.setItem(INITIALIZED_KEY_V2, 'true');
  } catch {}

  // 2. Restore folders
  onProgress?.('Restoring resource folders...', 65);
  await set(FOLDERS_STORAGE_KEY, folders);
  try {
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
  } catch {}

  // 3. Restore resources and save native Blobs into IndexedDB
  for (let i = 0; i < importedResources.length; i++) {
    const item = importedResources[i];
    restoredCount++;
    const pct = 65 + Math.round((restoredCount / Math.max(1, totalMedia)) * 20);
    onProgress?.(`Restoring resource clip ${i + 1}/${importedResources.length}: ${item.title}`, pct);

    if (item.mediaUrl && item.mediaUrl.startsWith('data:') && !item.isSample) {
      try {
        const blob = base64ToBlob(item.mediaUrl);
        await set(`resource_blob_${item.id}`, blob);
        item.mediaBlob = blob;
        item.mediaUrl = '';
      } catch (err) {
        console.warn(`Error converting base64 blob for resource ${item.id}:`, err);
      }
    }
  }

  const cleanResourceMeta = importedResources.map((r) => ({
    ...r,
    mediaUrl: r.isSample ? r.mediaUrl : '',
    mediaBlob: undefined,
  }));
  await set(RESOURCE_META_KEY, cleanResourceMeta);
  try {
    localStorage.setItem(RESOURCE_META_KEY, JSON.stringify(cleanResourceMeta));
  } catch {}

  // 4. Restore Markdown notes
  onProgress?.('Restoring Markdown notes (.md)...', 88);
  await set(MARKDOWN_NOTES_STORAGE_KEY, importedNotes);
  try {
    localStorage.setItem(MARKDOWN_NOTES_STORAGE_KEY, JSON.stringify(importedNotes));
  } catch {}

  // 5. Restore workout completion & streak history
  let completionsDays = 0;
  if (parsed.completions && typeof parsed.completions === 'object') {
    onProgress?.('Restoring workout streaks & completions...', 94);
    await set(COMPLETIONS_STORAGE_KEY, parsed.completions);
    try {
      localStorage.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(parsed.completions));
    } catch {}
    completionsDays = Object.keys(parsed.completions).length;
  }

  onProgress?.('Finalizing offline device database...', 98);

  const finalWorkouts = await getAllWorkoutMedia();
  const finalFolders = await getAllResourceFolders();
  const finalResources = await getAllResourceMedia();
  const finalNotes = await getAllMarkdownNotes();

  onProgress?.('All data, media & streaks restored successfully!', 100);

  return {
    workoutMedia: finalWorkouts,
    folders: finalFolders,
    resourceMedia: finalResources,
    markdownNotes: finalNotes,
    completionsDays,
  };
}

/**
 * Creates a single unified ZIP archive containing everything:
 * - backup-data.json (full database with embedded media blobs, streaks, notes)
 * - streaks-and-completions.json (dedicated streak tracking records)
 * - notes/ directory with standalone .md files for each note
 * - README.txt with restore instructions
 */
export async function exportBackupZip(
  onProgress?: BackupProgressCallback
): Promise<{
  blob: Blob;
  filename: string;
  stats: {
    workouts: number;
    folders: number;
    resources: number;
    notes: number;
    completionsDays: number;
  };
}> {
  onProgress?.('Gathering offline routines & exercise data...', 5);
  const workoutMedia = await getAllWorkoutMedia();
  const folders = await getAllResourceFolders();
  const resourceMedia = await getAllResourceMedia();
  const markdownNotes = await getAllMarkdownNotes();
  const completions = await getAllCompletions();

  const totalItems = workoutMedia.length + resourceMedia.length;
  let processed = 0;

  // 1. Pack workout media with original media Blobs converted to Base64
  const exportableWorkouts: WorkoutMediaItem[] = [];
  for (let i = 0; i < workoutMedia.length; i++) {
    const item = workoutMedia[i];
    processed++;
    const percent = 5 + Math.round((processed / Math.max(1, totalItems)) * 55);
    onProgress?.(`Packing workout ${i + 1}/${workoutMedia.length}: ${item.title}`, percent);

    let blob = item.mediaBlob;
    if (!blob && !item.isSample) {
      try {
        blob = (await get<Blob>(`workout_blob_${item.id}`)) || undefined;
      } catch (err) {
        console.warn(`Could not load blob for workout ${item.id}`, err);
      }
    }

    if (blob) {
      const b64 = await blobToBase64(blob);
      exportableWorkouts.push({
        ...item,
        mediaUrl: b64,
        mediaBlob: undefined,
      });
    } else {
      exportableWorkouts.push({
        ...item,
        mediaBlob: undefined,
      });
    }
  }

  // 2. Pack resource media
  const exportableResources: ResourceMediaItem[] = [];
  for (let i = 0; i < resourceMedia.length; i++) {
    const item = resourceMedia[i];
    processed++;
    const percent = 60 + Math.round((processed / Math.max(1, totalItems)) * 15);
    onProgress?.(`Packing resource ${i + 1}/${resourceMedia.length}: ${item.title}`, percent);

    let blob = item.mediaBlob;
    if (!blob && !item.isSample) {
      try {
        blob = (await get<Blob>(`resource_blob_${item.id}`)) || undefined;
      } catch (err) {
        console.warn(`Could not load blob for resource ${item.id}`, err);
      }
    }

    if (blob) {
      const b64 = await blobToBase64(blob);
      exportableResources.push({
        ...item,
        mediaUrl: b64,
        mediaBlob: undefined,
      });
    } else {
      exportableResources.push({
        ...item,
        mediaBlob: undefined,
      });
    }
  }

  onProgress?.('Structuring single-file ZIP archive...', 78);

  const backupData: CompleteBackupData = {
    version: 5,
    app: 'WorkoutGuideOffline',
    exportedAt: new Date().toISOString(),
    totalWorkouts: exportableWorkouts.length,
    totalFolders: folders.length,
    totalResources: exportableResources.length,
    totalNotes: markdownNotes.length,
    workoutMedia: exportableWorkouts,
    folders,
    resourceMedia: exportableResources,
    markdownNotes,
    completions,
  };

  const zip = new JSZip();

  // 1. Primary comprehensive database bundle
  zip.file('backup-data.json', JSON.stringify(backupData, null, 2));

  // 2. Dedicated streak & completion history log for inspection
  zip.file(
    'streaks-and-completions.json',
    JSON.stringify(
      {
        appName: 'Workout Media Guide',
        exportedAt: new Date().toISOString(),
        totalLoggedDays: Object.keys(completions).length,
        completions,
      },
      null,
      2
    )
  );

  // 3. Human-readable notes folder with standalone .md files
  const notesFolder = zip.folder('notes');
  if (notesFolder) {
    for (let i = 0; i < markdownNotes.length; i++) {
      const note = markdownNotes[i];
      const safeTitle = (note.title || `note-${i + 1}`)
        .replace(/[^a-zA-Z0-9_\-\s]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase();
      notesFolder.file(`${safeTitle || `note-${i + 1}`}.md`, note.content);
    }
    const consolidatedDoc = await exportAllNotesAsMarkdownDocument();
    notesFolder.file('all-notes-and-cues-summary.md', consolidatedDoc);
  }

  // 4. Instructions Readme
  const readmeText = `=====================================================
WORKOUT MEDIA GUIDE & VAULT - COMPLETE ALL-IN-ONE ARCHIVE
=====================================================
Exported at: ${new Date().toLocaleString()}
Version: 5.0 (All-in-One Self-Contained Archive)

THIS SINGLE .ZIP FILE CONTAINS ALL YOUR DATA:
✓ All scheduled exercises, splits, and form demonstration media (videos & images)
✓ Resource folders (Stretching, Eye exercises, Height, Mobility)
✓ All training logs and markdown notes (.md)
✓ Complete workout checkoff history & daily consistency streaks

FILES INSIDE THIS ZIP:
1. backup-data.json: Master database with embedded media blobs and completion history.
2. streaks-and-completions.json: Clean breakdown of daily completion dates and completed item IDs.
3. notes/ directory: Standalone .md files for each note you wrote, readable in any text app or Obsidian.
4. README.txt: This document.

HOW TO RESTORE ON ANY DEVICE (NEW PHONE / TABLET / PC):
1. Open the Workout Media Guide web app or PWA on your new phone.
2. Open "Phone Transfer & Full Backup" -> "1-Click Restore".
3. Simply tap to choose or drag and drop THIS ENTIRE .ZIP FILE!
4. All exercises, clips, folders, notes, and streaks will be restored in one click with zero loss.
=====================================================`;

  zip.file('README.txt', readmeText);

  onProgress?.('Compressing all contents into single ZIP file...', 82);

  const zipBlob = await zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    },
    (metadata) => {
      const pct = 82 + Math.round(metadata.percent * 0.17);
      onProgress?.(`Compressing ZIP archive (${Math.round(metadata.percent)}%)...`, pct);
    }
  );

  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `workout-vault-backup-${dateStr}.zip`;

  onProgress?.('ZIP backup ready!', 100);

  return {
    blob: zipBlob,
    filename,
    stats: {
      workouts: exportableWorkouts.length,
      folders: folders.length,
      resources: exportableResources.length,
      notes: markdownNotes.length,
      completionsDays: Object.keys(completions).length,
    },
  };
}

/**
 * Universal backup importer that accepts .zip, .workoutbackup, or .json files.
 * Decompresses and extracts backup-data.json with all media, notes, and streaks.
 */
export async function importBackupZipOrFile(
  file: File,
  onProgress?: BackupProgressCallback
): Promise<BackupRestoreResult> {
  const fileNameLower = file.name.toLowerCase();

  // 1. Check if user provided a ZIP archive
  if (
    fileNameLower.endsWith('.zip') ||
    file.type === 'application/zip' ||
    file.type === 'application/x-zip-compressed'
  ) {
    onProgress?.('Reading and opening ZIP archive...', 10);
    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(file);
    } catch (err: unknown) {
      const error = err as Error;
      throw new Error(`Unable to read ZIP archive: ${error.message || 'Invalid or corrupted zip file'}`);
    }

    onProgress?.('Locating backup database manifest inside ZIP...', 20);
    let backupJsonStr = '';

    // Check for standard backup-data.json
    const primaryFile = zip.file('backup-data.json');
    if (primaryFile) {
      backupJsonStr = await primaryFile.async('string');
    } else {
      // Find any json or workoutbackup file in the zip
      const allFiles = Object.keys(zip.files);
      const candidates = allFiles.filter(
        (f) => !f.startsWith('__MACOSX') && (f.endsWith('.json') || f.endsWith('.workoutbackup'))
      );
      for (const candidate of candidates) {
        const text = await zip.files[candidate].async('string');
        if (text.includes('workoutMedia') || text.includes('folders') || text.includes('completions')) {
          backupJsonStr = text;
          break;
        }
      }
    }

    if (!backupJsonStr) {
      throw new Error(
        'No valid backup data found inside this ZIP archive. Expected "backup-data.json".'
      );
    }

    const parsed = JSON.parse(backupJsonStr);
    return restoreFromParsedBackupData(parsed, onProgress);
  }

  // 2. Check if user provided a legacy .workoutbackup or .json file
  if (fileNameLower.endsWith('.workoutbackup') || fileNameLower.endsWith('.json')) {
    onProgress?.('Reading legacy backup file...', 10);
    const text = await file.text();
    const parsed = JSON.parse(text);
    return restoreFromParsedBackupData(parsed, onProgress);
  }

  // 3. Check if user uploaded a .rar file
  if (fileNameLower.endsWith('.rar')) {
    // Attempt zip unpack in case it was a renamed zip file
    try {
      const zip = await JSZip.loadAsync(file);
      const primaryFile = zip.file('backup-data.json');
      if (primaryFile) {
        const backupJsonStr = await primaryFile.async('string');
        const parsed = JSON.parse(backupJsonStr);
        return restoreFromParsedBackupData(parsed, onProgress);
      }
    } catch {
      throw new Error(
        'The selected file is a proprietary .rar binary archive. Please export or use the standard .zip archive format, which is universally supported across all phones and web browsers.'
      );
    }
  }

  // 4. General fallback: try reading as text (JSON) or ZIP
  try {
    const text = await file.text();
    if (text.trim().startsWith('{')) {
      const parsed = JSON.parse(text);
      return restoreFromParsedBackupData(parsed, onProgress);
    }
  } catch {
    try {
      const zip = await JSZip.loadAsync(file);
      const primaryFile = zip.file('backup-data.json');
      if (primaryFile) {
        const backupJsonStr = await primaryFile.async('string');
        const parsed = JSON.parse(backupJsonStr);
        return restoreFromParsedBackupData(parsed, onProgress);
      }
    } catch {}
  }

  throw new Error('Unsupported backup file format. Please upload a .zip or .workoutbackup file.');
}

export async function importBackupJson(
  jsonString: string,
  onProgress?: BackupProgressCallback
): Promise<BackupRestoreResult> {
  const parsed = JSON.parse(jsonString);
  return restoreFromParsedBackupData(parsed, onProgress);
}

/**
 * Exports all Workout notes, cues, and dedicated training logs as a consolidated .md Markdown document.
 */
export async function exportAllNotesAsMarkdownDocument(): Promise<string> {
  const workoutMedia = await getAllWorkoutMedia();
  const folders = await getAllResourceFolders();
  const resourceMedia = await getAllResourceMedia();
  const markdownNotes = await getAllMarkdownNotes();

  let doc = `# Complete Workout & Technique Notes Archive
*Exported on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}*
*Workout Guide Offline Vault*

---

## 1. Dedicated Training Notes & Protocols

`;

  for (const note of markdownNotes) {
    doc += `\n### ${note.title}\n`;
    if (note.tags && note.tags.length > 0) {
      doc += `*Tags: ${note.tags.map((t) => `#${t}`).join(' ')}*  \n`;
    }
    doc += `*Last Updated: ${new Date(note.updatedAt).toLocaleDateString()}*\n\n`;
    doc += `${note.content.trim()}\n\n---\n`;
  }

  doc += `\n## 2. Weekly Split Exercise Cues & Notes\n\n`;
  for (const item of workoutMedia) {
    doc += `### ${item.title} (${item.category || 'General'})\n`;
    doc += `- **Assigned Days:** ${item.days.map((d) => d.toUpperCase()).join(', ')}\n`;
    doc += `- **Type:** ${item.type === 'video' ? 'Video Demonstration' : 'Visual Guide'}\n`;
    if (item.notes && item.notes.trim()) {
      doc += `- **Notes & Form Cues:**\n\n${item.notes.trim()}\n`;
    } else {
      doc += `- **Notes:** *(No notes added yet)*\n`;
    }
    doc += `\n`;
  }

  doc += `\n---\n\n## 3. Resource Folders & Mobility Routines\n\n`;
  for (const folder of folders) {
    const items = resourceMedia.filter((m) => m.folderId === folder.id);
    doc += `### Folder: ${folder.name}\n`;
    if (folder.description) doc += `*${folder.description}*\n\n`;
    for (const res of items) {
      doc += `#### ${res.title}\n`;
      if (res.notes && res.notes.trim()) {
        doc += `${res.notes.trim()}\n\n`;
      }
    }
  }

  return doc;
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

// --- Daily Workout Completion & Streak Tracking ---

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getAllCompletions(): Promise<Record<string, string[]>> {
  try {
    let stored = await get<Record<string, string[]>>(COMPLETIONS_STORAGE_KEY);
    if (!stored || typeof stored !== 'object') {
      const localRaw = localStorage.getItem(COMPLETIONS_STORAGE_KEY);
      if (localRaw) {
        try {
          stored = JSON.parse(localRaw);
        } catch {}
      }
    }
    if (!stored) {
      // Seed a couple of recent days for immediate streak visualization on fresh installs
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const twoDaysAgo = new Date(today);
      twoDaysAgo.setDate(today.getDate() - 2);

      stored = {
        [formatDateToIso(yesterday)]: ['sample-chest-1', 'sample-chest-2', 'sample-chest-3'],
        [formatDateToIso(twoDaysAgo)]: ['sample-leg-1', 'sample-leg-2'],
      };
      await set(COMPLETIONS_STORAGE_KEY, stored);
      try {
        localStorage.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(stored));
      } catch {}
    }
    return stored || {};
  } catch (err) {
    console.warn('Error reading completions:', err);
    return {};
  }
}

export async function getCompletionsForDate(dateStr: string): Promise<string[]> {
  const all = await getAllCompletions();
  return all[dateStr] || [];
}

export async function toggleItemCompletion(
  dateStr: string,
  itemId: string
): Promise<Record<string, string[]>> {
  const all = await getAllCompletions();
  const current = all[dateStr] ? [...all[dateStr]] : [];
  const index = current.indexOf(itemId);
  if (index >= 0) {
    current.splice(index, 1);
  } else {
    current.push(itemId);
  }
  all[dateStr] = current;
  await set(COMPLETIONS_STORAGE_KEY, all);
  try {
    localStorage.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(all));
  } catch {}
  return all;
}

export async function setDayCompletions(
  dateStr: string,
  itemIds: string[]
): Promise<Record<string, string[]>> {
  const all = await getAllCompletions();
  all[dateStr] = itemIds;
  await set(COMPLETIONS_STORAGE_KEY, all);
  try {
    localStorage.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(all));
  } catch {}
  return all;
}

export async function clearAllCompletions(): Promise<Record<string, string[]>> {
  await set(COMPLETIONS_STORAGE_KEY, {});
  try {
    localStorage.removeItem(COMPLETIONS_STORAGE_KEY);
  } catch {}
  return {};
}

export const clearCompletions = clearAllCompletions;

