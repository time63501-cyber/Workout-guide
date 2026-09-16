import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sun,
  Moon,
  Repeat,
  Gauge,
  Maximize,
  Minimize,
  Timer,
  FileText
} from 'lucide-react';
import { WorkoutMediaItem } from '../types';

interface MediaViewerModalProps {
  mediaList: WorkoutMediaItem[];
  currentIndex: number;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  onStartRestTimer?: (seconds: number) => void;
}

export const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  mediaList,
  currentIndex,
  onClose,
  onSelectIndex,
  onStartRestTimer,
}) => {
  const currentItem = mediaList[currentIndex];

  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [isVideoLooping, setIsVideoLooping] = useState<boolean>(true);
  const [videoSpeed, setVideoSpeed] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showNotes, setShowNotes] = useState<boolean>(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset zoom when item changes
  useEffect(() => {
    setZoomLevel(1);
  }, [currentIndex]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex < mediaList.length - 1) {
        onSelectIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onSelectIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, mediaList.length, onClose, onSelectIndex]);

  // Adjust video playback speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = videoSpeed;
    }
  }, [videoSpeed, currentIndex]);

  if (!currentItem) return null;

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.35, 3.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.35, 0.7));
  const handleResetZoom = () => setZoomLevel(1);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const cycleSpeed = () => {
    const speeds = [0.5, 0.75, 1.0, 1.25];
    const nextIdx = (speeds.indexOf(videoSpeed) + 1) % speeds.length;
    setVideoSpeed(speeds[nextIdx]);
  };

  return (
    <div
      ref={containerRef}
      id="media-viewer-modal"
      className="fixed inset-0 z-50 flex flex-col bg-stone-950/98 text-stone-100 select-none overflow-hidden"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-stone-900/90 border-b border-stone-800 shrink-0 z-20 backdrop-blur-md">
        <div className="flex items-center gap-3 overflow-hidden">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            {currentIndex + 1} / {mediaList.length}
          </span>
          <div className="truncate">
            <h2 className="text-sm sm:text-base font-bold text-stone-100 truncate">
              {currentItem.title}
            </h2>
            {currentItem.category && (
              <span className="text-xs text-stone-400 font-medium">
                {currentItem.category}
              </span>
            )}
          </div>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Rest Timer shortcut */}
          {onStartRestTimer && (
            <button
              id="viewer-quick-rest-btn"
              type="button"
              onClick={() => onStartRestTimer(60)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-medium border border-stone-700 transition"
              title="Start 60s Rest Timer"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>+60s Rest</span>
            </button>
          )}

          {/* Toggle Fullscreen */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>

          {/* Close button */}
          <button
            id="viewer-close-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden p-2 sm:p-4">
        {/* Navigation Arrow Left */}
        {currentIndex > 0 && (
          <button
            id="viewer-prev-btn"
            type="button"
            onClick={() => onSelectIndex(currentIndex - 1)}
            className="absolute left-3 sm:left-6 z-20 p-3 rounded-full bg-stone-900/80 hover:bg-amber-500 hover:text-stone-950 text-stone-200 border border-stone-800 shadow-xl backdrop-blur-sm transition active:scale-95"
            title="Previous Exercise Guide (Left Arrow)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Navigation Arrow Right */}
        {currentIndex < mediaList.length - 1 && (
          <button
            id="viewer-next-btn"
            type="button"
            onClick={() => onSelectIndex(currentIndex + 1)}
            className="absolute right-3 sm:right-6 z-20 p-3 rounded-full bg-stone-900/80 hover:bg-amber-500 hover:text-stone-950 text-stone-200 border border-stone-800 shadow-xl backdrop-blur-sm transition active:scale-95"
            title="Next Exercise Guide (Right Arrow)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        {/* Media Render Container */}
        <div
          className={`w-full h-full flex items-center justify-center transition-transform duration-200 ${
            highContrast ? 'invert contrast-125' : ''
          }`}
        >
          {currentItem.type === 'video' ? (
            <div className="relative max-w-full max-h-full flex items-center justify-center">
              <video
                key={currentItem.id}
                ref={videoRef}
                src={currentItem.mediaUrl}
                controls
                playsInline
                preload="auto"
                loop={isVideoLooping}
                className="max-h-[75vh] max-w-full rounded-xl object-contain shadow-2xl bg-black"
              />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center overflow-auto">
              <img
                src={currentItem.mediaUrl}
                alt={currentItem.title}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.15s ease-out',
                }}
                className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl pointer-events-auto"
              />
            </div>
          )}
        </div>

        {/* Image / Video Floating Controls Dock */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 sm:gap-2 px-3 py-1.5 rounded-full bg-stone-900/90 border border-stone-800 shadow-2xl backdrop-blur-md">
          {currentItem.type === 'image' ? (
            <>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 rounded-full hover:bg-stone-800 text-stone-300 transition"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 py-0.5 rounded text-xs font-mono font-medium hover:bg-stone-800 text-amber-400 transition"
                title="Reset Zoom"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 rounded-full hover:bg-stone-800 text-stone-300 transition"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-stone-800 mx-0.5" />
              <button
                type="button"
                onClick={() => setHighContrast(!highContrast)}
                className={`p-1.5 rounded-full transition ${highContrast ? 'text-amber-400 bg-stone-800' : 'text-stone-400 hover:bg-stone-800'}`}
                title="High Contrast Gym Mode"
              >
                {highContrast ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsVideoLooping(!isVideoLooping)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${
                  isVideoLooping ? 'bg-amber-500/20 text-amber-400' : 'text-stone-400 hover:bg-stone-800'
                }`}
                title="Loop Video Continuously"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Loop</span>
              </button>
              <div className="w-px h-4 bg-stone-800 mx-0.5" />
              <button
                type="button"
                onClick={cycleSpeed}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-medium text-stone-300 hover:bg-stone-800 transition"
                title="Playback Speed"
              >
                <Gauge className="w-3.5 h-3.5 text-stone-400" />
                <span>{videoSpeed}x</span>
              </button>
            </>
          )}

          {currentItem.notes && (
            <>
              <div className="w-px h-4 bg-stone-800 mx-0.5" />
              <button
                type="button"
                onClick={() => setShowNotes(!showNotes)}
                className={`p-1.5 rounded-full transition ${showNotes ? 'text-amber-400 bg-stone-800' : 'text-stone-400 hover:bg-stone-800'}`}
                title="Toggle Form Notes"
              >
                <FileText className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Form Cues / Notes Drawer at Bottom */}
      {showNotes && currentItem.notes && (
        <div className="px-4 py-2.5 bg-stone-900/95 border-t border-stone-800 shrink-0 text-center max-w-2xl mx-auto w-full">
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-medium">
            <span className="text-amber-400 font-bold mr-1.5">Form Cue:</span>
            {currentItem.notes}
          </p>
        </div>
      )}
    </div>
  );
};
