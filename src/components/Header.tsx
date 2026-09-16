import React from 'react';
import {
  Dumbbell,
  CalendarDays,
  FolderArchive,
  Layers,
  Plus,
  Timer,
  Sun,
  Moon
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { useTheme } from '../context/ThemeContext';

export type ActiveTab = 'today' | 'schedule' | 'folders' | 'library';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
  storageUsedMb?: string;
  onToggleTimer: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenUpload,
  storageUsedMb,
  onToggleTimer,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header
      id="app-header"
      className="sticky top-0 z-30 w-full bg-white/95 text-stone-900 border-b border-stone-200/90 dark:bg-stone-950/95 dark:text-stone-100 dark:border-stone-800/90 backdrop-blur-md transition-colors"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        {/* Top bar with branding, offline badge, install button */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Brand Logo & Name */}
          <div
            onClick={() => onSelectTab('today')}
            className="flex items-center gap-2.5 cursor-pointer select-none group shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-105 transition">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm sm:text-base font-black tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                Workout<span className="text-amber-500">Guide</span>
              </span>
              <span className="text-[10px] text-stone-500 dark:text-stone-400 font-medium block leading-none">
                Offline Gym Media
              </span>
            </div>
          </div>

          {/* Center / Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <OfflineIndicator storageUsedMb={storageUsedMb} />

            {/* Light / Dark Mode Toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-stone-100 border border-stone-300/80 hover:border-stone-400 text-stone-700 hover:text-amber-600 dark:bg-stone-900 dark:border-stone-800 dark:hover:border-stone-700 dark:text-stone-300 dark:hover:text-amber-400 transition"
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Gym Theme'}
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-600" />}
            </button>

            {/* Rest Timer button */}
            <button
              id="header-timer-btn"
              type="button"
              onClick={onToggleTimer}
              className="p-2 rounded-xl bg-stone-100 border border-stone-300/80 hover:border-stone-400 text-stone-700 hover:text-amber-600 dark:bg-stone-900 dark:border-stone-800 dark:hover:border-stone-700 dark:text-stone-300 dark:hover:text-amber-400 transition"
              title="Rest Timer"
            >
              <Timer className="w-4 h-4" />
            </button>

            {/* PWA Install Button */}
            <PWAInstallButton />

            {/* Quick Upload Media */}
            <button
              id="header-add-media-btn"
              type="button"
              onClick={onOpenUpload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Media</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center gap-1 py-1.5 overflow-x-auto no-scrollbar border-t border-stone-200 dark:border-stone-900">
          <button
            id="tab-today-btn"
            type="button"
            onClick={() => onSelectTab('today')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'today'
                ? 'bg-amber-500/15 text-amber-700 border border-amber-500/40 dark:bg-stone-800 dark:text-amber-400 dark:border-stone-700/80 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-900'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Today's Workout</span>
          </button>

          <button
            id="tab-schedule-btn"
            type="button"
            onClick={() => onSelectTab('schedule')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'schedule'
                ? 'bg-amber-500/15 text-amber-700 border border-amber-500/40 dark:bg-stone-800 dark:text-amber-400 dark:border-stone-700/80 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Weekly Split</span>
          </button>

          <button
            id="tab-folders-btn"
            type="button"
            onClick={() => onSelectTab('folders')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'folders'
                ? 'bg-amber-500/15 text-amber-700 border border-amber-500/40 dark:bg-stone-800 dark:text-amber-400 dark:border-stone-700/80 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Resource Folders</span>
          </button>

          <button
            id="tab-library-btn"
            type="button"
            onClick={() => onSelectTab('library')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'library'
                ? 'bg-amber-500/15 text-amber-700 border border-amber-500/40 dark:bg-stone-800 dark:text-amber-400 dark:border-stone-700/80 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-900'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Media Library</span>
          </button>
        </div>
      </div>
    </header>
  );
};
