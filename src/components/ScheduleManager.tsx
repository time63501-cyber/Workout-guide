import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  Plus,
  Dumbbell,
  Clock,
  Film,
  Image as ImageIcon,
  ChevronRight
} from 'lucide-react';
import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';

interface ScheduleManagerProps {
  mediaItems: WorkoutMediaItem[];
  onUpdateDays: (id: string, days: DayOfWeek[]) => void;
  onOpenUpload: (initialDay?: DayOfWeek) => void;
  onSelectDayForWorkout: (day: DayOfWeek) => void;
}

export const ScheduleManager: React.FC<ScheduleManagerProps> = ({
  mediaItems,
  onUpdateDays,
  onOpenUpload,
  onSelectDayForWorkout,
}) => {
  const [activeFilterDay, setActiveFilterDay] = useState<DayOfWeek | 'all'>('all');

  const handleToggleDay = (item: WorkoutMediaItem, dayKey: DayOfWeek) => {
    let newDays: DayOfWeek[];
    if (item.days.includes(dayKey)) {
      if (item.days.length === 1) return; // Don't allow 0 days
      newDays = item.days.filter((d) => d !== dayKey);
    } else {
      newDays = [...item.days, dayKey];
    }
    onUpdateDays(item.id, newDays);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-amber-500" />
            Weekly Workout Media Planner
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            Choose which workout drawings, guide charts, and videos appear on each day of the week.
          </p>
        </div>

        <button
          id="planner-add-media-btn"
          type="button"
          onClick={() => onOpenUpload(activeFilterDay === 'all' ? 'monday' : activeFilterDay)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Guide Media</span>
        </button>
      </div>

      {/* 7-Day Split Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DAYS_OF_WEEK.map((day) => {
          const dayItems = mediaItems.filter((m) => m.days.includes(day.key));

          return (
            <div
              key={day.key}
              id={`day-schedule-card-${day.key}`}
              className="rounded-2xl bg-white dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 flex flex-col justify-between overflow-hidden shadow-sm dark:shadow-md"
            >
              {/* Day Header */}
              <div className="px-4 py-3 bg-stone-50 dark:bg-stone-800/40 border-b border-stone-100 dark:border-stone-800/80 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 capitalize">
                    {day.fullLabel}
                  </h3>
                  <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                    {dayItems.length === 0
                      ? 'Rest Day / No media'
                      : `${dayItems.length} guide ${dayItems.length === 1 ? 'chart' : 'charts'}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDayForWorkout(day.key)}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-amber-600 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 dark:hover:text-amber-400 text-xs font-medium border border-stone-200 dark:border-stone-700 transition flex items-center gap-1"
                  title={`View ${day.fullLabel} in Workout Guide`}
                >
                  <span>View</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Day Items List */}
              <div className="p-3 space-y-2 flex-1 min-h-[140px]">
                {dayItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-6 text-center">
                    <p className="text-xs text-stone-400 dark:text-stone-500">No media scheduled</p>
                    <button
                      type="button"
                      onClick={() => onOpenUpload(day.key)}
                      className="mt-2 text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-medium"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add media for {day.shortLabel}</span>
                    </button>
                  </div>
                ) : (
                  dayItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700/50 hover:bg-stone-100 dark:hover:bg-stone-800 transition text-xs"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shrink-0 overflow-hidden flex items-center justify-center">
                          {item.type === 'video' ? (
                            <Film className="w-4 h-4 text-amber-500" />
                          ) : (
                            <img
                              src={item.mediaUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="truncate">
                          <p className="font-semibold text-stone-800 dark:text-stone-200 truncate">
                            {item.title}
                          </p>
                          {item.category && (
                            <p className="text-[10px] text-stone-500 dark:text-stone-400">
                              {item.category}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Remove day toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleDay(item, day.key)}
                        disabled={item.days.length <= 1}
                        className={`p-1 rounded text-stone-400 hover:text-rose-500 dark:text-stone-500 dark:hover:text-rose-400 transition ${
                          item.days.length <= 1 ? 'opacity-30 cursor-not-allowed' : ''
                        }`}
                        title={item.days.length <= 1 ? 'Must have at least 1 day' : `Remove from ${day.shortLabel}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Day Bottom Quick Add */}
              <div className="p-2 border-t border-stone-100 dark:border-stone-800/60 bg-stone-50/50 dark:bg-stone-900/40">
                <button
                  type="button"
                  onClick={() => onOpenUpload(day.key)}
                  className="w-full py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800/80 text-stone-500 hover:text-amber-600 dark:text-stone-400 dark:hover:text-amber-400 text-xs font-medium transition flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Schedule to {day.shortLabel}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comprehensive Schedule Matrix Table */}
      <div className="rounded-2xl bg-white dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm dark:shadow-lg mt-8">
        <div className="px-5 py-3.5 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/30">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Full Weekly Matrix &amp; Assignment Table
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Click any checkbox to immediately assign or remove that media from any day of the week.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-100/70 dark:bg-stone-900/80 text-stone-600 dark:text-stone-400 font-semibold">
                <th className="py-3 px-4 min-w-[200px]">Exercise Guide Media</th>
                <th className="py-3 px-2">Type</th>
                {DAYS_OF_WEEK.map((d) => (
                  <th key={d.key} className="py-3 px-2 text-center uppercase tracking-wider font-bold">
                    {d.shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
              {mediaItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-stone-50 dark:hover:bg-stone-800/30 transition text-stone-800 dark:text-stone-200"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shrink-0 overflow-hidden flex items-center justify-center">
                        {item.type === 'video' ? (
                          <Film className="w-4 h-4 text-amber-500" />
                        ) : (
                          <img
                            src={item.mediaUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100">{item.title}</p>
                        {item.category && (
                          <p className="text-[10px] text-stone-500 dark:text-stone-400">{item.category}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 text-stone-700 border border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700 capitalize">
                      {item.type}
                    </span>
                  </td>

                  {DAYS_OF_WEEK.map((d) => {
                    const isChecked = item.days.includes(d.key);
                    const isOnlyDay = isChecked && item.days.length === 1;

                    return (
                      <td key={d.key} className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleDay(item, d.key)}
                          disabled={isOnlyDay}
                          className={`w-7 h-7 mx-auto rounded-lg font-bold flex items-center justify-center transition ${
                            isChecked
                              ? 'bg-amber-500 text-stone-950 shadow-sm'
                              : 'bg-stone-100 hover:bg-stone-200 text-stone-400 hover:text-stone-700 dark:bg-stone-800/80 dark:hover:bg-stone-700 dark:text-stone-600 dark:hover:text-stone-300 border border-stone-200 dark:border-transparent'
                          } ${isOnlyDay ? 'cursor-not-allowed opacity-90' : ''}`}
                          title={
                            isOnlyDay
                              ? 'Must be assigned to at least 1 day'
                              : isChecked
                              ? `Click to unassign from ${d.fullLabel}`
                              : `Click to assign to ${d.fullLabel}`
                          }
                        >
                          {isChecked ? <Check className="w-4 h-4" /> : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
