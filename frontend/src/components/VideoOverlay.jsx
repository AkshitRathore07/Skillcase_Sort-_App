import { motion } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Bookmark,
  Volume2,
  VolumeX,
  Share2,
} from "lucide-react";

const iconBtn =
  "flex flex-col items-center gap-1 icon-pill rounded-full p-2.5 transition-all duration-200";

export default function VideoOverlay({
  video,
  muted,
  onToggleMute,
  onLike,
  onBookmark,
  onComment,
}) {
  const handleShare = async () => {
    try {
      await navigator.share?.({
        title: video.title,
        text: video.description,
        url: window.location.href,
      });
    } catch {
      // fallback: copy to clipboard
      navigator.clipboard?.writeText(window.location.href);
    }
  };

  return (
    <div className="absolute right-3 bottom-32 flex flex-col items-center gap-4 z-10">
      {/* Like */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        onClick={() => onLike(video.id)}
        className={iconBtn}
      >
        <motion.div
          animate={
            video.liked ? { scale: [1, 1.3, 1] } : { scale: 1 }
          }
          transition={{ duration: 0.3 }}
        >
          <Heart
            size={26}
            className={`drop-shadow-lg transition-colors duration-200 ${
              video.liked
                ? "fill-red-500 text-red-500"
                : "text-white"
            }`}
          />
        </motion.div>
        <span className="text-[11px] font-medium text-white/90 text-shadow-sm">
          {video.like_count || 0}
        </span>
      </motion.button>

      {/* Comment */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        onClick={() => onComment(video.id)}
        className={iconBtn}
      >
        <MessageCircle size={26} className="text-white drop-shadow-lg" />
        <span className="text-[11px] font-medium text-white/90 text-shadow-sm">
          {video.comment_count || 0}
        </span>
      </motion.button>

      {/* Bookmark */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        onClick={() => onBookmark(video.id)}
        className={iconBtn}
      >
        <motion.div
          animate={
            video.bookmarked ? { scale: [1, 1.3, 1] } : { scale: 1 }
          }
          transition={{ duration: 0.3 }}
        >
          <Bookmark
            size={26}
            className={`drop-shadow-lg transition-colors duration-200 ${
              video.bookmarked
                ? "fill-yellow-400 text-yellow-400"
                : "text-white"
            }`}
          />
        </motion.div>
      </motion.button>

      {/* Share */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        onClick={handleShare}
        className={iconBtn}
      >
        <Share2 size={24} className="text-white drop-shadow-lg" />
      </motion.button>

      {/* Mute toggle */}
      <motion.button
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        onClick={onToggleMute}
        className={iconBtn}
      >
        {muted ? (
          <VolumeX size={24} className="text-white/70 drop-shadow-lg" />
        ) : (
          <Volume2 size={24} className="text-white drop-shadow-lg" />
        )}
      </motion.button>
    </div>
  );
}
