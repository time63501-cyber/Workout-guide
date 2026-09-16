import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { playCountdownTick, playTimerCompleteTone } from '../utils/audioChime';

interface GymRestTimerProps {
  defaultDuration?: number;
  isOpen?: boolean;
  onToggleOpen?: () => void;
}

export const GymRestTimer: React.FC<GymRestTimerProps> = ({
  defaultDuration = 60,
  isOpen = false,
  onToggleOpen,
}) => {
  const [targetSeconds, setTargetSeconds] = useState<number>(defaultDuration);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(defaultDuration);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [customInput, setCustomInput] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(isOpen);

  const prevRemainingRef = useRef<number>(remainingSeconds);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (soundEnabled) {
              playTimerCompleteTone();
            }
            return 0;
          }
          if (soundEnabled && prev <= 4 && prev > 1) {
            playCountdownTick();
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, soundEnabled]);

  const startTimer = (seconds: number) => {
    setTargetSeconds(seconds);
    setRemainingSeconds(seconds);
    setIsRunning(true);
    setIsExpanded(true);
  };

  const toggleRunning = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(targetSeconds);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setRemainingSeconds(targetSeconds);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = targetSeconds > 0 ? ((targetSeconds - remainingSeconds) / targetSeconds) * 100 : 0;

  const presets = [30, 45, 60, 90, 120, 180];

  return (
    <div
      id="gym-rest-timer"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 max-w-[340px] w-full"
    >
      <div className="bg-stone-900/95 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden transition-all duration-300">
        {/* Header Bar */}
        <div
          onClick={() => {
            setIsExpanded(!isExpanded);
            onToggleOpen?.();
          }}
          className="flex items-center justify-between px-3.5 py-2.5 cursor-pointer hover:bg-stone-800/60 transition select-none"
        >
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg ${isRunning ? 'bg-amber-500/20 text-amber-400' : 'bg-stone-800 text-stone-400'}`}>
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 block leading-none">
                Rest Timer
              </span>
              <span className="text-base font-mono font-bold text-stone-100 leading-tight">
                {formatTime(remainingSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isRunning && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleRunning();
              }}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition"
              title={isRunning ? 'Pause' : 'Start'}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              type="button"
              className="text-stone-400 hover:text-stone-200"
              aria-label="Toggle timer expansion"
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Progress Line */}
        <div className="w-full bg-stone-800 h-1">
          <div
            className="bg-amber-500 h-1 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Expanded Controls */}
        {isExpanded && (
          <div className="p-3.5 space-y-3 bg-stone-900/60 border-t border-stone-800/80">
            {/* Quick Presets */}
            <div>
              <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block mb-1.5">
                Select Rest Interval
              </span>
              <div className="grid grid-cols-6 gap-1">
                {presets.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => startTimer(sec)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                      targetSeconds === sec && remainingSeconds > 0
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                    }`}
                  >
                    {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Time & Secondary Actions */}
            <div className="flex items-center justify-between pt-1 gap-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="5"
                  max="600"
                  placeholder="Sec"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg bg-stone-800 border border-stone-700 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-500 text-center"
                />
                <button
                  type="button"
                  onClick={() => {
                    const sec = parseInt(customInput, 10);
                    if (sec && sec > 0) {
                      startTimer(sec);
                      setCustomInput('');
                    }
                  }}
                  className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs text-stone-300 font-medium transition"
                >
                  Set
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-1.5 rounded-lg text-xs transition ${
                    soundEnabled ? 'text-amber-400 hover:bg-stone-800' : 'text-stone-500 hover:bg-stone-800'
                  }`}
                  title={soundEnabled ? 'Beep enabled' : 'Muted'}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
