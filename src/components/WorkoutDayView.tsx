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
  Edit2
} from 'lucide-react';
import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { EditableNotes } from './EditableNotes';

interface WorkoutDayViewProps {
  dayKey: DayOfWeek;
  mediaItems: WorkoutMediaItem[];
  onOpenViewer: (itemIndex: number) => void;
  onOpenUpload: () => void;
  onUpdateDays: (id: string, days: DayOfWeek[]) => void;
  onUpdateNotes?: (id: string, notes: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export const WorkoutDayView: React.FC<WorkoutDayViewProps> = ({
  dayKey,
  mediaItems,
  onOpenViewer,
  onOpenUpload,
  onUpdateDays,
  onUpdateNotes,
  onDelete,
}) => {
  // Filter media for this specific day
  const dayMedia = mediaItems.filter((item) => item.days.includes(dayKey));
  const dayInfo = DAYS_OF_WEEK.find((d) => d.key === dayKey);

  const [scheduleEditId, setScheduleEditId] = useState<string | null>(null);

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
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200 dark:border-stone-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 capitalize">
              {dayInfo?.fullLabel} Routine
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
              {dayMedia.length} {dayMedia.length === 1 ? 'Exercise' : 'Exercises'}
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Your visual workout guide charts and videos scheduled for {dayInfo?.fullLabel}.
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

      {/* Empty State: No media on this day */}
      {dayMedia.length === 0 && (
        <div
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
        </div>
      )}

      {/* List of Media Cards */}
      {dayMedia.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dayMedia.map((item, index) => {
            const isEditingDays = scheduleEditId === item.id;

            return (
              <div
                key={item.id}
                id={`workout-card-${item.id}`}
                className="group relative flex flex-col rounded-2xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 overflow-hidden shadow-sm dark:shadow-lg transition-all duration-200"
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
                        className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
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
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-3 py-1.5 rounded-xl bg-stone-900/90 text-stone-100 text-xs font-semibold flex items-center gap-1.5 shadow-xl border border-stone-700">
                          <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Tap to Zoom Chart</span>
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-stone-950/80 backdrop-blur-sm text-[11px] font-bold text-stone-200 border border-stone-800">
                      #{index + 1}
                    </span>
                    {item.category && (
                      <span className="px-2 py-0.5 rounded-md bg-stone-950/80 backdrop-blur-sm text-[11px] font-medium text-amber-400 border border-stone-800">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <div className="absolute top-2.5 right-2.5">
                    <span className="p-1 rounded-md bg-stone-950/80 backdrop-blur-sm text-stone-300 border border-stone-800 inline-flex">
                      {item.type === 'video' ? (
                        <Film className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-stone-300" />
                      )}
                    </span>
                  </div>
                </div>

                {/* Card Info & Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      onClick={() => onOpenViewer(index)}
                      className="text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition"
                    >
                      {item.title}
                    </h3>

                    {/* Simple Notes / Cues Field */}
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
