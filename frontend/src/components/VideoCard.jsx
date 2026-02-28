import { useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useVideoInView } from "../hooks/useVideoInView";
import VideoOverlay from "./VideoOverlay";
import { Heart, Play, Pause } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Supports both full URLs (Supabase Storage) and relative paths (/uploads/...)
function getVideoSrc(filePath) {
  if (filePath.startsWith("http")) return filePath;
  return `${API_BASE}${filePath}`;
}

export default function VideoCard({ video, onLike, onBookmark, onComment }) {
  const { videoRef, isInView } = useVideoInView(0.75);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showPlayPause, setShowPlayPause] = useState(null); // "play" | "pause" | null
  const [showDoubleTapHeart, setShowDoubleTapHeart] = useState(false);
  const lastTapRef = useRef(0);
  const playPauseTimerRef = useRef(null);
  const heartTimerRef = useRef(null);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const pct =
        (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(pct);
    }
  };

  const toggleMute = () => setMuted((m) => !m);

  const showPlayPauseIcon = (type) => {
    if (playPauseTimerRef.current) clearTimeout(playPauseTimerRef.current);
    setShowPlayPause(type);
    playPauseTimerRef.current = setTimeout(() => setShowPlayPause(null), 800);
  };

  const handleTap = useCallback(
    (e) => {
      const now = Date.now();
      const DOUBLE_TAP_DELAY = 300;

      if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        // Double tap → like
        if (!video.liked) {
          onLike(video.id);
        }
        // Show heart burst
        if (heartTimerRef.current) clearTimeout(heartTimerRef.current);
        setShowDoubleTapHeart(true);
        heartTimerRef.current = setTimeout(
          () => setShowDoubleTapHeart(false),
          800
        );
        lastTapRef.current = 0;
      } else {
        // Single tap → play/pause (delayed to check for double tap)
        lastTapRef.current = now;
        setTimeout(() => {
          if (lastTapRef.current === now && videoRef.current) {
            if (videoRef.current.paused) {
              videoRef.current.play().catch(() => {});
              showPlayPauseIcon("play");
            } else {
              videoRef.current.pause();
              showPlayPauseIcon("pause");
            }
          }
        }, DOUBLE_TAP_DELAY);
      }
    },
    [video.id, video.liked, onLike]
  );

  return (
    <div className="snap-item relative bg-black flex items-center justify-center overflow-hidden">
      {/* Video */}
      <video
        ref={videoRef}
        src={getVideoSrc(video.file_path)}
        className="h-full w-full object-cover"
        loop
        muted={muted}
        playsInline
        onClick={handleTap}
        onTimeUpdate={handleTimeUpdate}
      />

      {/* Top gradient for header visibility */}
      <div className="absolute top-0 left-0 right-0 h-28 video-gradient-top pointer-events-none z-[5]" />

      {/* Bottom gradient for text readability */}
      <div className="absolute bottom-0 left-0 right-0 h-72 video-gradient-bottom pointer-events-none z-[5]" />

      {/* Play/Pause feedback icon */}
      <AnimatePresence>
        {showPlayPause && (
          <motion.div
            key={showPlayPause}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.9 }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
          >
            <div className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
              {showPlayPause === "play" ? (
                <Play size={36} className="text-white ml-1" fill="white" />
              ) : (
                <Pause size={36} className="text-white" fill="white" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Double-tap heart burst */}
      <AnimatePresence>
        {showDoubleTapHeart && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
          >
            <Heart
              size={100}
              className="text-red-500 drop-shadow-2xl"
              fill="#ef4444"
              strokeWidth={0}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay controls (right side icons) */}
      <VideoOverlay
        video={video}
        muted={muted}
        onToggleMute={toggleMute}
        onLike={onLike}
        onBookmark={onBookmark}
        onComment={onComment}
      />

      {/* Video info - positioned above bottom gradient */}
      <div className="absolute bottom-12 left-4 right-20 z-10">
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-bold text-lg text-white text-shadow leading-tight"
        >
          {video.title}
        </motion.h3>
        {video.description && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm text-gray-200 mt-1.5 line-clamp-2 text-shadow-sm leading-relaxed"
          >
            {video.description}
          </motion.p>
        )}
        {video.category && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center mt-2.5 px-3 py-1 bg-primary/25 backdrop-blur-md rounded-full text-xs font-medium text-primary-light border border-primary/20"
          >
            #{video.category}
          </motion.span>
        )}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10 z-20">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-secondary progress-glow rounded-full"
          style={{ width: `${progress}%` }}
          transition={{ ease: "linear" }}
        />
      </div>
    </div>
  );
}
