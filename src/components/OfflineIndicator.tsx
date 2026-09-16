import React from 'react';
import { Wifi, WifiOff, HardDrive } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC<{ storageUsedMb?: string }> = ({ storageUsedMb }) => {
  const isOnline = useOnlineStatus();

  return (
    <div
      id="offline-indicator-wrapper"
      className="flex items-center gap-2 text-xs"
    >
      {!isOnline ? (
        <div
          id="offline-status-badge"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 animate-pulse font-medium"
          title="Running in 100% offline mode. All your workout media is stored locally on your device."
        >
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline (Gym Ready)</span>
        </div>
      ) : (
        <div
          id="online-status-badge"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-200/80 text-stone-700 border border-stone-300/80 dark:bg-stone-800/80 dark:text-stone-300 dark:border-stone-700/60 font-medium"
          title="Online - Ready to upload or browse media. Offline caching enabled."
        >
          <Wifi className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
          <span>Gym Ready</span>
        </div>
      )}

      {storageUsedMb && (
        <span
          id="storage-usage-pill"
          className="hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-stone-100 text-stone-600 border border-stone-300/70 dark:bg-stone-800/60 dark:text-stone-400 dark:border-stone-700/40 text-[11px]"
          title="Local device storage used for workout images and videos"
        >
          <HardDrive className="w-3 h-3 text-stone-500 dark:text-stone-400" />
          <span>{storageUsedMb} MB Local</span>
        </span>
      )}
    </div>
  );
};
