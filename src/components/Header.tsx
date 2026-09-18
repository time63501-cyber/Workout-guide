import React from 'react';
import {
  Dumbbell,
  CalendarDays,
  FolderArchive,
  Layers,
  Plus,
  Timer,
  Sun,
  Moon,
  Smartphone,
  FileText,
  Activity,
  Flame,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { useTheme } from '../context/ThemeContext';

export type ActiveTab = 'today' | 'dashboard' | 'schedule' | 'folders' | 'notes' | 'library';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
  storageUsedMb?: string;
  onToggleTimer: () => void;
  onOpenBackupModal: () => void;
  currentStreak?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenUpload,
  storageUsedMb,
  onToggleTimer,
  onOpenBackupModal,
  currentStreak,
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
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Streak Pill Indicator */}
            {typeof currentStreak === 'number' && currentStreak > 0 && (
              <button
                type="button"
                onClick={() => onSelectTab('dashboard')}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold hover:scale-105 active:scale-95 transition shadow-sm"
                title={`Current streak: ${currentStreak} days! Tap to view Dashboard`}
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
                <span>{currentStreak}d streak</span>
              </button>
            )}

            <OfflineIndicator storageUsedMb={storageUsedMb} />

            {/* Phone Transfer / Backup Button */}
            <button
              id="header-backup-btn"
              type="button"
              onClick={onOpenBackupModal}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-amber-600 dark:bg-stone-900 dark:hover:bg-stone-800 dark:text-stone-300 dark:hover:text-amber-400 text-xs font-semibold border border-stone-300/80 dark:border-stone-800 transition shrink-0"
              title="Backup all workout media, folders & notes to shift to another phone"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Phone Transfer</span>
            </button>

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
        <div className="relative flex items-center gap-1 py-1.5 overflow-x-auto no-scrollbar border-t border-stone-200 dark:border-stone-900">
          <button
            id="tab-today-btn"
            type="button"
            onClick={() => onSelectTab('today')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'today'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'today' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Today's Workout</span>
          </button>

          <button
            id="tab-dashboard-btn"
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'dashboard'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'dashboard' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <Activity className="w-3.5 h-3.5 text-amber-500" />
            <span>Dashboard & Streaks</span>
          </button>

          <button
            id="tab-schedule-btn"
            type="button"
            onClick={() => onSelectTab('schedule')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'schedule'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'schedule' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Weekly Split</span>
          </button>

          <button
            id="tab-folders-btn"
            type="button"
            onClick={() => onSelectTab('folders')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'folders'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'folders' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <Layers className="w-3.5 h-3.5" />
            <span>Resource Folders</span>
          </button>

          <button
            id="tab-notes-btn"
            type="button"
            onClick={() => onSelectTab('notes')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'notes'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'notes' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            <span>Markdown Notes (.md)</span>
          </button>

          <button
            id="tab-library-btn"
            type="button"
            onClick={() => onSelectTab('library')}
            className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 z-10 ${
              activeTab === 'library'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {activeTab === 'library' && (
              <motion.div
                layoutId="headerActivePill"
                className="absolute inset-0 bg-amber-500/15 dark:bg-stone-800 border border-amber-500/40 dark:border-stone-700/80 rounded-xl shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Media Library</span>
          </button>
        </div>
      </div>
    </header>
  );
};
