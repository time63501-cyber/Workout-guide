export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface WorkoutMediaItem {
  id: string;
  title: string;
  type: 'image' | 'video';
  /** Data URL or object URL representing the stored media */
  mediaUrl: string;
  /** Raw Blob stored natively in IndexedDB for Android offline performance */
  mediaBlob?: Blob;
  /** Which days of the week this workout media should be displayed */
  days: DayOfWeek[];
  category?: string;
  notes?: string;
  order?: number;
  createdAt: number;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  isSample?: boolean;
}

export interface DayInfo {
  key: DayOfWeek;
  shortLabel: string;
  fullLabel: string;
  dayIndex: number; // 0 = Sunday, 1 = Monday, etc.
}

export interface ResourceFolder {
  id: string;
  name: string;
  description?: string;
  color?: string;
  createdAt: number;
}

export interface ResourceMediaItem {
  id: string;
  folderId: string;
  title: string;
  type: 'image' | 'video';
  mediaUrl: string;
  mediaBlob?: Blob;
  notes?: string;
  createdAt: number;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  isSample?: boolean;
}

export interface MarkdownNote {
  id: string;
  title: string;
  content: string; // Markdown text
  category?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DailyCompletionRecord {
  date: string; // YYYY-MM-DD
  completedItemIds: string[];
  updatedAt: number;
}

export interface CompleteBackupData {
  version: number;
  app: string;
  exportedAt: string;
  totalWorkouts: number;
  totalFolders: number;
  totalResources: number;
  totalNotes: number;
  workoutMedia: WorkoutMediaItem[];
  folders: ResourceFolder[];
  resourceMedia: ResourceMediaItem[];
  markdownNotes?: MarkdownNote[];
  completions?: Record<string, string[]>;
}

export const DAYS_OF_WEEK: DayInfo[] = [
  { key: 'monday', shortLabel: 'Mon', fullLabel: 'Monday', dayIndex: 1 },
  { key: 'tuesday', shortLabel: 'Tue', fullLabel: 'Tuesday', dayIndex: 2 },
  { key: 'wednesday', shortLabel: 'Wed', fullLabel: 'Wednesday', dayIndex: 3 },
  { key: 'thursday', shortLabel: 'Thu', fullLabel: 'Thursday', dayIndex: 4 },
  { key: 'friday', shortLabel: 'Fri', fullLabel: 'Friday', dayIndex: 5 },
  { key: 'saturday', shortLabel: 'Sat', fullLabel: 'Saturday', dayIndex: 6 },
  { key: 'sunday', shortLabel: 'Sun', fullLabel: 'Sunday', dayIndex: 0 },
];
