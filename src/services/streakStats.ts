import { WorkoutMediaItem, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { getTodayDateString, formatDateToIso } from './storage';
import confetti from 'canvas-confetti';

export interface WeeklyDayStat {
  date: string; // YYYY-MM-DD
  dayKey: DayOfWeek;
  shortLabel: string;
  dayNumber: number; // Day of month
  completedCount: number;
  scheduledCount: number;
  isDone: boolean;
  isPartial: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  category: 'streak' | 'workouts' | 'dedication';
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedDate?: string;
  progressText: string;
  progressPct: number;
}

export interface DashboardStats {
  currentStreak: number;
  bestStreak: number;
  totalActiveDays: number;
  totalExercisesCompleted: number;
  completionRatePct: number;
  todayCompletedCount: number;
  todayScheduledCount: number;
  todayCompletedPct: number;
  isTodayDone: boolean;
  weeklyStats: WeeklyDayStat[];
  monthlyActivity: Record<string, number>; // YYYY-MM-DD -> completed count
  badges: AchievementBadge[];
  recentWorkouts: {
    date: string;
    formattedDate: string;
    completedCount: number;
    exerciseTitles: string[];
  }[];
}

/**
 * Triggers an Apple Fitness / Apple Watch style subtle multi-stage confetti burst
 */
export function triggerCompletionConfetti() {
  try {
    // Stage 1: Central crisp pop
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#f59e0b', '#10b981', '#06b6d4', '#ec4899', '#8b5cf6'],
      disableForReducedMotion: true,
    });

    // Stage 2: Left and right subtle shower
    setTimeout(() => {
      confetti({
        particleCount: 40,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.7 },
        colors: ['#f59e0b', '#10b981', '#38bdf8'],
      });
      confetti({
        particleCount: 40,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.7 },
        colors: ['#10b981', '#f59e0b', '#a855f7'],
      });
    }, 180);
  } catch (e) {
    console.warn('Could not fire confetti:', e);
  }
}

/**
 * Convert Day of Week index (0 = Sun, 1 = Mon...) to our DayOfWeek key
 */
export function getDayKeyFromDate(date: Date): DayOfWeek {
  const map: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return map[date.getDay()];
}

/**
 * Returns ISO YYYY-MM-DD for a given day of the current week (Monday-based)
 */
export function getDateForDayOfWeekInCurrentWeek(targetDay: DayOfWeek): string {
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0 = Sun, 1 = Mon ...
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const dayKeys: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const targetIndex = dayKeys.indexOf(targetDay);
  if (targetIndex === -1) return getTodayDateString();

  const targetDate = new Date(monday);
  targetDate.setDate(monday.getDate() + targetIndex);
  return formatDateToIso(targetDate);
}

/**
 * Computes rich streak, weekly status, and achievement metrics
 */
export function computeDashboardStats(
  allCompletions: Record<string, string[]>,
  workoutMedia: WorkoutMediaItem[]
): DashboardStats {
  const todayStr = getTodayDateString();
  const todayDate = new Date();
  const todayKey = getDayKeyFromDate(todayDate);

  // 1. Scheduled exercises for today
  const todayScheduledItems = workoutMedia.filter((item) => item.days.includes(todayKey));
  const todayScheduledCount = todayScheduledItems.length;
  const todayCompletedIds = allCompletions[todayStr] || [];
  const todayCompletedCount = todayCompletedIds.length;
  const todayCompletedPct =
    todayScheduledCount > 0
      ? Math.min(100, Math.round((todayCompletedCount / todayScheduledCount) * 100))
      : todayCompletedCount > 0
      ? 100
      : 0;
  const isTodayDone = todayScheduledCount > 0 ? todayCompletedCount >= todayScheduledCount : todayCompletedCount > 0;

  // 2. Active dates with at least 1 completed exercise
  const activeDateSet = new Set<string>();
  let totalExercisesCompleted = 0;

  for (const [dateStr, ids] of Object.entries(allCompletions)) {
    if (Array.isArray(ids) && ids.length > 0) {
      activeDateSet.add(dateStr);
      totalExercisesCompleted += ids.length;
    }
  }

  const totalActiveDays = activeDateSet.size;

  // 3. Current Streak Calculation
  // If today is active, streak includes today. If today not yet active, check if yesterday was active to keep streak alive.
  let currentStreak = 0;
  const checkDate = new Date(todayDate);

  if (activeDateSet.has(todayStr)) {
    // Today is active! Count consecutive days backwards
    currentStreak = 1;
    checkDate.setDate(checkDate.getDate() - 1);
    while (activeDateSet.has(formatDateToIso(checkDate))) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
  } else {
    // Today is not completed yet. Check if yesterday was active
    checkDate.setDate(checkDate.getDate() - 1);
    if (activeDateSet.has(formatDateToIso(checkDate))) {
      currentStreak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
      while (activeDateSet.has(formatDateToIso(checkDate))) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else {
      currentStreak = 0;
    }
  }

  // 4. Best Streak Calculation
  const sortedDates = Array.from(activeDateSet).sort();
  let bestStreak = currentStreak;
  let tempStreak = 0;
  let prevTimestamp: number | null = null;

  for (const dateStr of sortedDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dObj = new Date(y, m - 1, d);
    const ts = dObj.getTime();

    if (prevTimestamp === null) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((ts - prevTimestamp) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    prevTimestamp = ts;
    if (tempStreak > bestStreak) {
      bestStreak = tempStreak;
    }
  }

  // 5. Weekly Stats (Monday to Sunday of the current week)
  const currentDayOfWeekIndex = todayDate.getDay(); // 0 = Sun, 1 = Mon ...
  const distanceToMonday = (currentDayOfWeekIndex + 6) % 7; // Days since this week's Monday
  const mondayDate = new Date(todayDate);
  mondayDate.setDate(todayDate.getDate() - distanceToMonday);

  const weeklyStats: WeeklyDayStat[] = [];
  let totalScheduledWeek = 0;
  let totalCompletedWeek = 0;

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(mondayDate);
    dayDate.setDate(mondayDate.getDate() + i);
    const dayIso = formatDateToIso(dayDate);
    const dayKey = getDayKeyFromDate(dayDate);
    const dayInfo = DAYS_OF_WEEK.find((d) => d.key === dayKey);

    const scheduled = workoutMedia.filter((w) => w.days.includes(dayKey)).length;
    const completedIds = allCompletions[dayIso] || [];
    const completed = completedIds.length;

    const isDone = scheduled > 0 ? completed >= scheduled : completed > 0;
    const isPartial = completed > 0 && !isDone;
    const isToday = dayIso === todayStr;
    const isFuture = dayDate > todayDate && !isToday;

    if (!isFuture) {
      totalScheduledWeek += scheduled;
      totalCompletedWeek += completed;
    }

    weeklyStats.push({
      date: dayIso,
      dayKey,
      shortLabel: dayInfo?.shortLabel || 'Day',
      dayNumber: dayDate.getDate(),
      completedCount: completed,
      scheduledCount: scheduled,
      isDone,
      isPartial,
      isToday,
      isFuture,
    });
  }

  const completionRatePct =
    totalScheduledWeek > 0
      ? Math.min(100, Math.round((totalCompletedWeek / totalScheduledWeek) * 100))
      : totalActiveDays > 0
      ? 100
      : 0;

  // 6. Monthly Activity (Current Month)
  const monthlyActivity: Record<string, number> = {};
  for (const [dStr, ids] of Object.entries(allCompletions)) {
    if (Array.isArray(ids) && ids.length > 0) {
      monthlyActivity[dStr] = ids.length;
    }
  }

  // 7. Recent Workouts (Up to 7 recent active dates)
  const mediaMap = new Map<string, string>();
  workoutMedia.forEach((w) => mediaMap.set(w.id, w.title));

  const recentWorkouts = sortedDates
    .slice(-7)
    .reverse()
    .map((dateStr) => {
      const ids = allCompletions[dateStr] || [];
      const [year, month, day] = dateStr.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      const formattedDate = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      const exerciseTitles = ids.map((id) => mediaMap.get(id) || 'Exercise Routine');

      return {
        date: dateStr,
        formattedDate,
        completedCount: ids.length,
        exerciseTitles,
      };
    });

  // 8. Apple Fitness Style Achievement Badges
  const badges: AchievementBadge[] = [
    {
      id: 'first_workout',
      title: 'First Rep',
      category: 'workouts',
      description: 'Complete your first workout exercise routine',
      icon: 'zap',
      unlocked: totalExercisesCompleted >= 1,
      progressText: `${Math.min(totalExercisesCompleted, 1)} / 1`,
      progressPct: Math.min(100, totalExercisesCompleted * 100),
    },
    {
      id: 'streak_3',
      title: '3-Day Momentum',
      category: 'streak',
      description: 'Maintain a 3-day workout streak',
      icon: 'flame',
      unlocked: currentStreak >= 3 || bestStreak >= 3,
      progressText: `${Math.min(Math.max(currentStreak, bestStreak), 3)} / 3 days`,
      progressPct: Math.min(100, Math.round((Math.max(currentStreak, bestStreak) / 3) * 100)),
    },
    {
      id: 'streak_7',
      title: 'Iron 7 Streak',
      category: 'streak',
      description: 'Build an unbroken 7-day consistency streak',
      icon: 'trophy',
      unlocked: currentStreak >= 7 || bestStreak >= 7,
      progressText: `${Math.min(Math.max(currentStreak, bestStreak), 7)} / 7 days`,
      progressPct: Math.min(100, Math.round((Math.max(currentStreak, bestStreak) / 7) * 100)),
    },
    {
      id: 'perfect_week',
      title: 'Perfect Week',
      category: 'dedication',
      description: 'Hit workout goals across all 7 days of the week',
      icon: 'award',
      unlocked: weeklyStats.filter((w) => w.isDone).length >= 5,
      progressText: `${weeklyStats.filter((w) => w.isDone).length} / 5+ days`,
      progressPct: Math.min(100, Math.round((weeklyStats.filter((w) => w.isDone).length / 5) * 100)),
    },
    {
      id: 'century_25',
      title: 'Quarter Century',
      category: 'workouts',
      description: 'Complete 25 individual workout routines',
      icon: 'dumbbell',
      unlocked: totalExercisesCompleted >= 25,
      progressText: `${Math.min(totalExercisesCompleted, 25)} / 25 completed`,
      progressPct: Math.min(100, Math.round((totalExercisesCompleted / 25) * 100)),
    },
    {
      id: 'habit_builder',
      title: 'Habit Master',
      category: 'dedication',
      description: 'Log workouts on 10 different active days',
      icon: 'calendar',
      unlocked: totalActiveDays >= 10,
      progressText: `${Math.min(totalActiveDays, 10)} / 10 active days`,
      progressPct: Math.min(100, Math.round((totalActiveDays / 10) * 100)),
    },
  ];

  return {
    currentStreak,
    bestStreak,
    totalActiveDays,
    totalExercisesCompleted,
    completionRatePct,
    todayCompletedCount,
    todayScheduledCount,
    todayCompletedPct,
    isTodayDone,
    weeklyStats,
    monthlyActivity,
    badges,
    recentWorkouts,
  };
}
