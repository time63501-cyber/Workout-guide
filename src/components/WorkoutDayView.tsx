import React, { useState } from 'react';
import {
  Play,
  Maximize2,
  Calendar,
  Plus,
  Trash2,
  Dumbbell,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Edit2,
  Check,
  Flame,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { EditableNotes } from './EditableNotes';
import { triggerCompletionConfetti } from '../services/streakStats';

interface WorkoutDayViewProps {
  dayKey: DayOfWeek;
  mediaItems: WorkoutMediaItem[];
  completedIds?: string[];
  onToggleComplete?: (itemId: string) => void;
  onMarkAllComplete?: (dayItemIds: string[]) => void;
  onResetDayComplete?: (dayItemIds: string[]) => void;
  onOpenViewer: (itemIndex: number) => void;
  onOpenUpload: () => void;
  onUpdateDays: (id: string, days: DayOfWeek[]) => void;
  onUpdateNotes?: (id: string, notes: string) => Promise<void>;
  onDelete: (id: string) => void;
  currentStreak?: number;
}

export const WorkoutDayView: React.FC<WorkoutDayViewProps> = ({
  dayKey,
  mediaItems,
  completedIds = [],
  onToggleComplete,
  onMarkAllComplete,
  onResetDayComplete,
  onOpenViewer,
  onOpenUpload,
  onUpdateDays,
  onUpdateNotes,
  onDelete,
  currentStreak = 0,
}) => {
  // Filter media for this specific day
  const dayMedia = mediaItems.filter((item) => item.days.includes(dayKey));
  const dayInfo = DAYS_OF_WEEK.find((d) => d.key === dayKey);

  const [scheduleEditId, setScheduleEditId] = useState<string | null>(null);

  // Completion calculation for this day
  const dayItemIds = dayMedia.map((m) => m.id);
  const completedCount = dayItemIds.filter((id) => completedIds.includes(id)).length;
  const totalCount = dayMedia.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isDayFinished = totalCount > 0 && completedCount === totalCount;

  const handleToggleCheck = (itemId: string) => {
    if (onToggleComplete) {
      const willBeComplete = !completedIds.includes(itemId);
      onToggleComplete(itemId);

      // Check if completing this item will finish the day
      if (willBeComplete && completedCount + 1 >= totalCount && totalCount > 0) {
        triggerCompletionConfetti();
      }
    }
  };

  const handleMarkAll = () => {
    if (onMarkAllComplete) {
      onMarkAllComplete(dayItemIds);
      triggerCompletionConfetti();
    }
  };

  const handleResetDay = () => {
    if (onResetDayComplete) {
      onResetDayComplete(dayItemIds);
    }
  };

  const handleToggleDayAssignment = (item: WorkoutMediaItem, targetDay: DayOfWeek) => {
    let newDays: DayOfWeek[];
    if (item.days.includes(targetDay)) {
      if (item.days.length === 1) return; // Keep at least one
      newDays = item.days.filter((d) => d !== targetDay);
    } else {
      newDays = [...item.days, targetDay];
    }
    onUpdateDays(item.id, newDays);
  };

  return (
    <div className="space-y-4">
      {/* Top Action & Day Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200 dark:border-stone-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 capitalize flex items-center gap-2">
              <span>{dayInfo?.fullLabel} Routine</span>
              {currentStreak > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  <Flame className="w-3 h-3 fill-current animate-pulse" />
                  <span>{currentStreak}d Streak</span>
                </span>
              )}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
              {dayMedia.length} {dayMedia.length === 1 ? 'Exercise' : 'Exercises'}
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Check off exercises as you complete each movement to maintain your consistency streak.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {dayMedia.length > 0 && (
            <button
              id="start-workout-flow-btn"
              type="button"
              onClick={() => onOpenViewer(0)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-stone-950" />
              <span>Start Workout</span>
            </button>
          )}

          <button
            id="add-media-to-day-btn"
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-200 text-xs font-medium border border-stone-300/80 dark:border-stone-700 transition active:scale-95"
          >
            <Plus className="w-4 h-4 text-amber-500" />
            <span>Add Media</span>
          </button>
        </div>
      </div>

      {/* Apple-Style Daily Completion Ring & Progress Bar */}
      {dayMedia.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 border transition-all ${
            isDayFinished
              ? 'bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-stone-900/40 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
              : 'bg-white/90 dark:bg-stone-900/80 border-stone-200 dark:border-stone-800 shadow-sm'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Left: Ring and Text */}
            <div className="flex items-center gap-4">
              {/* Mini Apple Fitness Ring */}
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center select-none">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="stroke-stone-200 dark:stroke-stone-800"
                    strokeWidth="3.5"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <motion.path
                    className={isDayFinished ? 'stroke-emerald-500' : 'stroke-amber-500'}
                    strokeWidth="3.5"
                    strokeDasharray={`${progressPct}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    initial={{ strokeDasharray: '0, 100' }}
                    animate={{ strokeDasharray: `${progressPct}, 100` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-[11px] text-stone-800 dark:text-stone-200">
                  {isDayFinished ? (
                    <Check className="w-4 h-4 text-emerald-500 stroke-[3]" />
                  ) : (
                    `${progressPct}%`
                  )}
                </div>
              </div>

              {/* Progress Title and Cue */}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                    {isDayFinished ? 'Today’s Routine Completed!' : 'Today’s Progress'}
                  </h3>
                  {isDayFinished && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Streak Protected
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  <span className="font-semibold text-stone-800 dark:text-stone-200">
                    {completedCount} of {totalCount}
                  </span>{' '}
                  exercises completed ({progressPct}%)
                </p>
              </div>
            </div>

            {/* Right: Quick Check All / Reset Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              {!isDayFinished ? (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  type="button"
                  onClick={handleMarkAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-bold shadow-sm shadow-emerald-500/20 transition"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Mark All Completed</span>
                </motion.button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleResetDay}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-medium border border-stone-300/80 dark:border-stone-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Today</span>
                </motion.button>
              )}
            </div>
          </div>

          {/* Smooth Linear Progress Bar */}
          <div className="mt-3.5 w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                isDayFinished
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : 'bg-gradient-to-r from-amber-500 to-orange-400'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      )}

      {/* Empty State: No media on this day */}
      {dayMedia.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          id="rest-day-empty-state"
          className="flex flex-col items-center justify-center p-8 sm:p-12 rounded-2xl bg-white/80 dark:bg-stone-900/60 border border-dashed border-stone-300 dark:border-stone-800 text-center shadow-sm"
        >
          <div className="w-14 h-14 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-3 text-stone-400">
            <Dumbbell className="w-7 h-7 text-amber-500" />
          </div>
          <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
            No Workout Media Scheduled for {dayInfo?.fullLabel}
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mt-1 mb-4 leading-relaxed">
            This can be your rest day, or you can assign your drawn workout charts and videos to display on this day.
          </p>
          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Media for {dayInfo?.fullLabel}</span>
          </button>
        </motion.div>
      )}

      {/* List of Media Cards with Apple-style Checkboxes & Spring Transitions */}
      {dayMedia.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {dayMedia.map((item, index) => {
              const isEditingDays = scheduleEditId === item.id;
              const isCompleted = completedIds.includes(item.id);

              return (
                <motion.div
                  key={item.id}
                  id={`workout-card-${item.id}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    type: 'spring',
                    stiffness: 350,
                    damping: 26,
                    delay: Math.min(index * 0.04, 0.25),
                  }}
                  className={`group relative flex flex-col rounded-2xl bg-white dark:bg-stone-900/90 border overflow-hidden shadow-sm transition-all duration-200 ${
                    isCompleted
                      ? 'border-emerald-500/50 dark:border-emerald-500/40 shadow-emerald-500/5'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {/* Media Preview Box (Clickable to open high-res viewer) */}
                  <div
                    onClick={() => onOpenViewer(index)}
                    className="relative aspect-[16/10] w-full bg-stone-950 cursor-pointer overflow-hidden flex items-center justify-center select-none"
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full relative flex items-center justify-center">
                        <video
                          src={item.mediaUrl}
                          preload="metadata"
                          muted
                          playsInline
                          className={`w-full h-full object-cover transition-opacity ${
                            isCompleted ? 'opacity-65' : 'opacity-85 group-hover:opacity-100'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-amber-500/90 group-hover:bg-amber-400 text-stone-950 flex items-center justify-center shadow-xl transition transform group-hover:scale-110">
                            <Play className="w-5 h-5 fill-stone-950 ml-0.5" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full relative flex items-center justify-center p-2">
                        <img
                          src={item.mediaUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 ${
                            isCompleted ? 'opacity-70' : 'opacity-100'
                          }`}
                        />
                        <div className="absolute inset-0 bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="px-3 py-1.5 rounded-xl bg-stone-900/90 text-stone-100 text-xs font-semibold flex items-center gap-1.5 shadow-xl border border-stone-700">
                            <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Tap to Zoom Chart</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Top Left Badges */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-stone-950/80 backdrop-blur-sm text-[11px] font-bold text-stone-200 border border-stone-800">
                        #{index + 1}
                      </span>
                      {item.category && (
                        <span className="px-2 py-0.5 rounded-md bg-stone-950/80 backdrop-blur-sm text-[11px] font-medium text-amber-400 border border-stone-800">
                          {item.category}
                        </span>
                      )}
                      {isCompleted && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/90 backdrop-blur-sm text-[11px] font-black text-stone-950 flex items-center gap-1 shadow-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Done</span>
                        </span>
                      )}
                    </div>

                    {/* Top Right Media Type Badge */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      <span className="p-1 rounded-md bg-stone-950/80 backdrop-blur-sm text-stone-300 border border-stone-800 inline-flex">
                        {item.type === 'video' ? (
                          <Film className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-stone-300" />
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Card Info & Details with Apple-style Checkbox */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3
                            onClick={() => onOpenViewer(index)}
                            className={`text-base font-bold cursor-pointer transition ${
                              isCompleted
                                ? 'text-stone-500 dark:text-stone-400 line-through'
                                : 'text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400'
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>

                        {/* Apple-Style Satisfying Completion Checkbox */}
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          whileHover={{ scale: 1.08 }}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleCheck(item.id);
                          }}
                          className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-sm ${
                            isCompleted
                              ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-stone-950 shadow-emerald-500/30'
                              : 'border-2 border-stone-300 dark:border-stone-700 hover:border-amber-500 dark:hover:border-amber-400 bg-stone-100/80 dark:bg-stone-800/80'
                          }`}
                          title={isCompleted ? 'Mark as incomplete' : 'Mark routine as completed'}
                        >
                          <Check
                            className={`w-4 h-4 stroke-[3] transition-transform duration-200 ${
                              isCompleted ? 'scale-100 text-stone-950' : 'scale-0'
                            }`}
                          />
                        </motion.button>
                      </div>

                      {/* Notes / Cues Field */}
                      <div className="mt-1.5">
                        <EditableNotes
                          notes={item.notes}
                          onSave={async (newNotes) => {
                            if (onUpdateNotes) {
                              await onUpdateNotes(item.id, newNotes);
                            }
                          }}
                          label="Gym Cue"
                          placeholder="Add gym cues, rep ranges, or tempo..."
                        />
                      </div>
                    </div>

                    {/* Quick Schedule Days / Action Controls */}
                    <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-800/80 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-stone-400 dark:text-stone-500" />
                          <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                            Active Days:
                          </span>
                          <div className="flex items-center gap-1 ml-1">
                            {DAYS_OF_WEEK.map((d) => (
                              <span
                                key={d.key}
                                className={`text-[9px] px-1 py-0.2 rounded font-bold uppercase ${
                                  item.days.includes(d.key)
                                    ? d.key === dayKey
                                      ? 'bg-amber-500 text-stone-950'
                                      : 'bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200'
                                    : 'text-stone-400 dark:text-stone-600'
                                }`}
                              >
                                {d.shortLabel}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setScheduleEditId(isEditingDays ? null : item.id)}
                            className={`p-1.5 rounded-lg text-xs transition ${
                              isEditingDays
                                ? 'bg-amber-500 text-stone-950 font-bold'
                                : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
                            }`}
                            title="Edit Scheduled Days"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-stone-100 dark:text-stone-500 dark:hover:text-rose-400 dark:hover:bg-stone-800 transition"
                            title="Delete from Library"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Schedule Quick Edit Drawer */}
                      {isEditingDays && (
                        <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950/80 border border-stone-200 dark:border-stone-800 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                            <span>Toggle Days for This Guide:</span>
                            <button
                              type="button"
                              onClick={() => setScheduleEditId(null)}
                              className="text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                            >
                              Done
                            </button>
                          </div>
                          <div className="grid grid-cols-7 gap-1">
                            {DAYS_OF_WEEK.map((d) => {
                              const isAssigned = item.days.includes(d.key);
                              return (
                                <button
                                  key={d.key}
                                  type="button"
                                  onClick={() => handleToggleDayAssignment(item, d.key)}
                                  className={`py-1 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-0.5 ${
                                    isAssigned
                                      ? 'bg-amber-500 text-stone-950'
                                      : 'bg-stone-200 text-stone-600 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-500 dark:hover:bg-stone-700 dark:hover:text-stone-300'
                                  }`}
                                >
                                  <span>{d.shortLabel}</span>
                                  {isAssigned && <CheckCircle2 className="w-2.5 h-2.5 ml-0.5" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
