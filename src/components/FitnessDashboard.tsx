import React, { useState } from 'react';
import {
  Flame,
  Trophy,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Dumbbell,
  Target,
  Award,
  Zap,
  RotateCcw,
  Check
} from 'lucide-react';
import { motion } from 'motion/react';
import { WorkoutMediaItem, DayOfWeek } from '../types';
import {
  computeDashboardStats,
  triggerCompletionConfetti,
  DashboardStats,
} from '../services/streakStats';

interface FitnessDashboardProps {
  allCompletions: Record<string, string[]>;
  workoutMedia: WorkoutMediaItem[];
  onNavigateToDay: (day: DayOfWeek) => void;
  onNavigateToToday: () => void;
  onResetCompletions?: () => void;
}

export const FitnessDashboard: React.FC<FitnessDashboardProps> = ({
  allCompletions,
  workoutMedia,
  onNavigateToDay,
  onNavigateToToday,
  onResetCompletions,
}) => {
  const [selectedBadge, setSelectedBadge] = useState<string | null>(null);

  const stats: DashboardStats = computeDashboardStats(allCompletions, workoutMedia);

  const handleCelebrate = () => {
    triggerCompletionConfetti();
  };

  // Activity Ring calculations
  // Ring 1 (Daily): todayCompletedPct
  // Ring 2 (Weekly): stats.completionRatePct
  // Ring 3 (Streak Habit): Math.min(100, Math.round((stats.currentStreak / 7) * 100))
  const ring1Pct = stats.todayCompletedPct;
  const ring2Pct = stats.completionRatePct;
  const ring3Pct = Math.min(100, Math.round((Math.max(stats.currentStreak, 1) / 7) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 pb-12"
    >
      {/* Hero Streak & Apple Activity Rings Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-950 to-stone-900 text-stone-100 border border-stone-800 shadow-2xl p-5 sm:p-8">
        {/* Subtle Ambient Glow Backgrounds */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
          {/* Left: Streak Title & Motivation */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold mb-3 shadow-inner">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apple-Style Activity & Habits</span>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-3">
              <motion.div
                whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30 text-stone-950 shrink-0"
              >
                <Flame className="w-8 h-8 sm:w-9 sm:h-9 fill-stone-950 text-stone-950" />
              </motion.div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-2">
                  {stats.currentStreak}
                  <span className="text-base sm:text-xl font-medium text-stone-300">
                    {stats.currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-stone-400 font-medium">
                  {stats.isTodayDone
                    ? '🔥 Today is complete! Streak extended.'
                    : stats.currentStreak > 0
                    ? '⚡ Streak is active! Check off today’s exercises to maintain it.'
                    : 'Start your streak today by completing your first workout routine.'}
                </p>
              </div>
            </div>

            {/* Quick Actions & Status */}
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={onNavigateToToday}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-bold shadow-lg shadow-amber-500/20 transition"
              >
                <Dumbbell className="w-4 h-4" />
                <span>Today's Routine ({stats.todayCompletedCount}/{stats.todayScheduledCount})</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleCelebrate}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-800/80 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-700 text-xs font-semibold transition"
                title="Celebrate Progress"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Celebrate</span>
              </motion.button>
            </div>
          </div>

          {/* Right: Triple Activity Rings (Apple Fitness Style) */}
          <div className="flex flex-col sm:flex-row items-center gap-6 bg-stone-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-stone-800/80 shadow-xl shrink-0">
            {/* Concentric SVG Rings */}
            <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center select-none">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                {/* Ring 1: Outer - Daily Progress (Amber/Orange) */}
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  strokeWidth="8"
                  className="stroke-stone-800"
                  fill="none"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="48"
                  strokeWidth="8"
                  strokeLinecap="round"
                  stroke="url(#gradient-amber)"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 48}
                  initial={{ strokeDashoffset: 2 * Math.PI * 48 }}
                  animate={{
                    strokeDashoffset:
                      2 * Math.PI * 48 * (1 - Math.min(ring1Pct, 100) / 100),
                  }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />

                {/* Ring 2: Middle - Weekly Consistency (Emerald Green) */}
                <circle
                  cx="60"
                  cy="60"
                  r="36"
                  strokeWidth="8"
                  className="stroke-stone-800"
                  fill="none"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="36"
                  strokeWidth="8"
                  strokeLinecap="round"
                  stroke="url(#gradient-emerald)"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 36}
                  initial={{ strokeDashoffset: 2 * Math.PI * 36 }}
                  animate={{
                    strokeDashoffset:
                      2 * Math.PI * 36 * (1 - Math.min(ring2Pct, 100) / 100),
                  }}
                  transition={{ duration: 1.2, delay: 0.15, ease: 'easeOut' }}
                />

                {/* Ring 3: Inner - 7-Day Habit Goal (Cyan/Blue) */}
                <circle
                  cx="60"
                  cy="60"
                  r="24"
                  strokeWidth="8"
                  className="stroke-stone-800"
                  fill="none"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="24"
                  strokeWidth="8"
                  strokeLinecap="round"
                  stroke="url(#gradient-cyan)"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 24}
                  initial={{ strokeDashoffset: 2 * Math.PI * 24 }}
                  animate={{
                    strokeDashoffset:
                      2 * Math.PI * 24 * (1 - Math.min(ring3Pct, 100) / 100),
                  }}
                  transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
                />

                {/* SVG Gradients */}
                <defs>
                  <linearGradient id="gradient-amber" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#f97316" />
                  </linearGradient>
                  <linearGradient id="gradient-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="gradient-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Center Ring Icon */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <Target className="w-5 h-5 text-amber-400" />
              </div>
            </div>

            {/* Ring Legend Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm" />
                <span className="text-stone-300 font-semibold">Today:</span>
                <span className="text-white font-bold">{ring1Pct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                <span className="text-stone-300 font-semibold">Weekly Split:</span>
                <span className="text-white font-bold">{ring2Pct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm" />
                <span className="text-stone-300 font-semibold">Streak Target:</span>
                <span className="text-white font-bold">{stats.currentStreak}/7d</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid: Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Current Streak */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Current Streak
            </span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              {stats.currentStreak} <span className="text-xs font-normal text-stone-500">days</span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              {stats.isTodayDone ? 'Checked for today' : 'Needs workout today'}
            </p>
          </div>
        </motion.div>

        {/* Metric 2: Best Record */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Best Record
            </span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              {stats.bestStreak} <span className="text-xs font-normal text-stone-500">days</span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              All-time highest streak
            </p>
          </div>
        </motion.div>

        {/* Metric 3: Exercises Finished */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Total Exercises
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              {stats.totalExercisesCompleted}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              Completed repetitions
            </p>
          </div>
        </motion.div>

        {/* Metric 4: Active Days */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Active Days
            </span>
            <Calendar className="w-4 h-4 text-cyan-500" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
              {stats.totalActiveDays}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
              Days worked out
            </p>
          </div>
        </motion.div>
      </div>

      {/* Weekly Split Activity Tracker (Mon - Sun, Apple Watch style) */}
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              <span>Current Week Activity (Mon – Sun)</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Tap any day to view its workout routine or check your completions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
              Weekly Completion: {stats.completionRatePct}%
            </span>
          </div>
        </div>

        {/* 7 Days Row */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {stats.weeklyStats.map((day) => {
            const hasExercises = day.scheduledCount > 0;

            return (
              <motion.button
                key={day.date}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => onNavigateToDay(day.dayKey)}
                className={`relative flex flex-col items-center justify-between p-2.5 sm:p-3.5 rounded-2xl transition border select-none ${
                  day.isToday
                    ? 'border-amber-500/80 bg-amber-500/10 dark:bg-amber-500/10 shadow-md shadow-amber-500/10'
                    : day.isDone
                    ? 'border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-500/10'
                    : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/40 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                {/* Day Label & Date */}
                <div className="text-center mb-2">
                  <span className="text-[11px] sm:text-xs font-bold text-stone-500 dark:text-stone-400 block uppercase">
                    {day.shortLabel}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100">
                    {day.dayNumber}
                  </span>
                </div>

                {/* Status Ring / Icon */}
                <div className="my-1 flex items-center justify-center">
                  {day.isDone ? (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 text-stone-950 flex items-center justify-center shadow-md shadow-emerald-500/20">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : day.isPartial ? (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border-2 border-amber-500 flex items-center justify-center text-[10px] font-black">
                      {day.completedCount}
                    </div>
                  ) : hasExercises ? (
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center ${
                        day.isToday
                          ? 'border-amber-500 text-amber-500 font-bold text-xs'
                          : 'border-stone-300 dark:border-stone-700 text-stone-400 text-xs'
                      }`}
                    >
                      {day.scheduledCount}
                    </div>
                  ) : (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-200/50 dark:bg-stone-800/50 flex items-center justify-center text-stone-400 dark:text-stone-500 text-[10px] font-medium">
                      Rest
                    </div>
                  )}
                </div>

                {/* Today Badge */}
                <div className="mt-1 text-[10px] font-semibold text-stone-500 dark:text-stone-400">
                  {day.isToday ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500 text-stone-950 font-bold text-[9px]">
                      TODAY
                    </span>
                  ) : day.isDone ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                      Done
                    </span>
                  ) : (
                    <span>{day.completedCount}/{day.scheduledCount}</span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Apple Watch Style Achievement Badges */}
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Milestone Badges & Awards</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Unlock consistency trophies as you build lifelong gym discipline.
            </p>
          </div>
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
            {stats.badges.filter((b) => b.unlocked).length} / {stats.badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {stats.badges.map((badge) => {
            const isSelected = selectedBadge === badge.id;

            return (
              <motion.div
                key={badge.id}
                whileHover={{ y: -3, scale: 1.02 }}
                onClick={() => setSelectedBadge(isSelected ? null : badge.id)}
                className={`cursor-pointer relative flex flex-col items-center text-center p-4 rounded-2xl border transition ${
                  badge.unlocked
                    ? 'bg-gradient-to-b from-amber-500/10 via-stone-50 to-white dark:from-amber-500/10 dark:via-stone-900 dark:to-stone-900 border-amber-500/40 shadow-sm'
                    : 'bg-stone-50 dark:bg-stone-950/40 border-stone-200 dark:border-stone-800 opacity-65 hover:opacity-85'
                }`}
              >
                {/* Medal Hex / Circle Icon */}
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2.5 shadow-md ${
                    badge.unlocked
                      ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 shadow-amber-500/20'
                      : 'bg-stone-200 dark:bg-stone-800 text-stone-400 dark:text-stone-600'
                  }`}
                >
                  {badge.icon === 'flame' && <Flame className="w-6 h-6 fill-current" />}
                  {badge.icon === 'trophy' && <Trophy className="w-6 h-6" />}
                  {badge.icon === 'zap' && <Zap className="w-6 h-6 fill-current" />}
                  {badge.icon === 'award' && <Award className="w-6 h-6" />}
                  {badge.icon === 'dumbbell' && <Dumbbell className="w-6 h-6" />}
                  {badge.icon === 'calendar' && <Calendar className="w-6 h-6" />}
                </div>

                <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {badge.title}
                </h4>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-2 leading-tight">
                  {badge.description}
                </p>

                {/* Progress bar or Unlocked pill */}
                <div className="mt-3 w-full">
                  {badge.unlocked ? (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-black border border-amber-500/30">
                      Unlocked ✓
                    </span>
                  ) : (
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${badge.progressPct}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-stone-400 font-semibold block">
                        {badge.progressText}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent Workout Activity Logs */}
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              <span>Recent Workout Logs</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Completed routines and training history stored safely offline on your device.
            </p>
          </div>
          {onResetCompletions && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all workout completions and streaks back to zero?')) {
                  onResetCompletions();
                }
              }}
              className="flex items-center gap-1 text-[11px] font-semibold text-stone-400 hover:text-rose-500 transition px-2 py-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Streaks</span>
            </button>
          )}
        </div>

        {stats.recentWorkouts.length === 0 ? (
          <div className="text-center py-8 text-stone-400 text-xs">
            No completed workouts logged yet. Check off your first exercise on Today's Workout tab!
          </div>
        ) : (
          <div className="space-y-3">
            {stats.recentWorkouts.map((entry, idx) => (
              <div
                key={entry.date}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-950/40 border border-stone-200/80 dark:border-stone-800/80"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs shrink-0">
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100">
                      {entry.formattedDate}
                    </h4>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1">
                      {entry.exerciseTitles.join(' • ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>{entry.completedCount} {entry.completedCount === 1 ? 'Exercise' : 'Exercises'}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
