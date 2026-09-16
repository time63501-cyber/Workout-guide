import React from 'react';
import { DAYS_OF_WEEK, DayOfWeek } from '../types';
import { WorkoutMediaItem } from '../types';

interface DaySelectorProps {
  selectedDay: DayOfWeek;
  onSelectDay: (day: DayOfWeek) => void;
  mediaItems: WorkoutMediaItem[];
  todayDayKey: DayOfWeek;
}

export const DaySelector: React.FC<DaySelectorProps> = ({
  selectedDay,
  onSelectDay,
  mediaItems,
  todayDayKey,
}) => {
  // Calculate item count per day
  const getCountForDay = (dayKey: DayOfWeek) => {
    return mediaItems.filter((item) => item.days.includes(dayKey)).length;
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-500">
          Weekly Schedule
        </h2>
        <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
          Today is <span className="text-amber-600 dark:text-amber-500 font-semibold capitalize">{todayDayKey}</span>
        </span>
      </div>

      <div
        id="weekly-days-carousel"
        className="grid grid-cols-7 gap-1.5 sm:gap-2 p-1.5 bg-white/90 border border-stone-200/90 dark:bg-stone-900/90 dark:border-stone-800 rounded-2xl shadow-sm dark:shadow-inner select-none transition-colors"
      >
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = selectedDay === day.key;
          const isToday = todayDayKey === day.key;
          const count = getCountForDay(day.key);

          return (
            <button
              key={day.key}
              id={`day-selector-btn-${day.key}`}
              type="button"
              onClick={() => onSelectDay(day.key)}
              className={`relative flex flex-col items-center justify-center py-2.5 px-1 sm:py-3 sm:px-2 rounded-xl transition-all duration-200 ${
                isSelected
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md shadow-amber-500/20 scale-[1.02]'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 dark:bg-stone-800/60 dark:hover:bg-stone-800 dark:text-stone-300 dark:hover:text-stone-100'
              }`}
            >
              {/* Today Marker */}
              {isToday && (
                <span
                  className={`absolute -top-1.5 px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                    isSelected
                      ? 'bg-stone-950 text-amber-400'
                      : 'bg-amber-500 text-stone-950 shadow-sm'
                  }`}
                >
                  TODAY
                </span>
              )}

              {/* Day Name */}
              <span className={`text-xs sm:text-sm font-bold tracking-tight ${isSelected ? 'text-stone-950' : 'text-stone-800 dark:text-stone-200'}`}>
                {day.shortLabel}
              </span>

              {/* Media Count Badge */}
              <div className="mt-1 flex items-center justify-center">
                {count > 0 ? (
                  <span
                    className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                      isSelected
                        ? 'bg-stone-950/20 text-stone-950'
                        : 'bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {count}
                  </span>
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-stone-950/40' : 'bg-stone-300 dark:bg-stone-700/60'
                    }`}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
