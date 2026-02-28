import { useEffect, useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchVideos,
  optimisticLike,
  optimisticBookmark,
  revertLike,
  revertBookmark,
} from "../redux/videoSlice";
import { logout } from "../redux/authSlice";
import { interactionAPI } from "../api";
import VideoCard from "../components/VideoCard";
import CommentSheet from "../components/CommentSheet";
import Loader from "../components/Loader";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  LogIn,
  LogOut,
  User,
  RefreshCw,
  ChevronDown,
  Film,
} from "lucide-react";

const CATEGORIES = ["All", "Programming", "Web Dev", "DevOps", "Design", "Data Science", "Mobile"];

export default function FeedPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: videos, loading, error } = useSelector((s) => s.videos);
  const { isAuthenticated, user } = useSelector((s) => s.auth);

  const [commentVideoId, setCommentVideoId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showScrollHint, setShowScrollHint] = useState(true);

  useEffect(() => {
    dispatch(fetchVideos());
  }, [dispatch]);

  // Hide scroll hint after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowScrollHint(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const filteredVideos = useMemo(() => {
    if (activeCategory === "All") return videos;
    return videos.filter(
      (v) =>
        v.category?.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [videos, activeCategory]);

  const handleLike = useCallback(
    async (videoId) => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }
      dispatch(optimisticLike(videoId));
      try {
        await interactionAPI.likeVideo(videoId);
      } catch {
        dispatch(revertLike(videoId));
      }
    },
    [isAuthenticated, dispatch, navigate]
  );

  const handleBookmark = useCallback(
    async (videoId) => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }
      dispatch(optimisticBookmark(videoId));
      try {
        await interactionAPI.bookmarkVideo(videoId);
      } catch {
        dispatch(revertBookmark(videoId));
      }
    },
    [isAuthenticated, dispatch, navigate]
  );

  const handleComment = useCallback(
    (videoId) => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }
      setCommentVideoId(videoId);
    },
    [isAuthenticated, navigate]
  );

  const handleLogout = () => {
    dispatch(logout());
  };

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0a0a1a] to-black text-white gap-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 flex items-center justify-center mb-4">
            <RefreshCw size={32} className="text-red-400" />
          </div>
          <p className="text-lg font-semibold mb-1">Something went wrong</p>
          <p className="text-white/30 text-sm mb-6 max-w-xs">{error}</p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(fetchVideos())}
            className="px-6 py-2.5 bg-primary rounded-xl font-medium text-sm shadow-lg shadow-primary/25 flex items-center gap-2 mx-auto"
          >
            <RefreshCw size={16} />
            Try Again
          </motion.button>
        </motion.div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#0a0a1a] to-black text-white gap-5">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-4">
            <Film size={32} className="text-white/20" />
          </div>
          <p className="text-xl font-semibold mb-1">No videos yet</p>
          <p className="text-white/30 text-sm">
            Check back later for new content!
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {/* Floating Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="fixed top-0 left-0 right-0 z-30 px-4 pt-3 pb-2"
      >
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <Play size={14} className="text-white ml-0.5" fill="white" />
            </div>
            <span className="font-bold text-white text-shadow text-sm">
              Skillcase
            </span>
          </div>

          {/* Auth button */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="icon-pill rounded-full px-3 py-1.5 flex items-center gap-2">
                <User size={14} className="text-primary-light" />
                <span className="text-xs text-white/70 font-medium max-w-[80px] truncate">
                  {user?.username}
                </span>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleLogout}
                className="icon-pill rounded-full p-2"
              >
                <LogOut size={16} className="text-white/50" />
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/login")}
              className="icon-pill rounded-full px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-medium text-white/70"
            >
              <LogIn size={14} />
              Sign In
            </motion.button>
          )}
        </div>

        {/* Category filter pills */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? "bg-white text-black shadow-lg category-active"
                  : "icon-pill text-white/60 hover:text-white/80"
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>
      </motion.header>

      {/* Video Feed */}
      <div className="snap-container">
        {filteredVideos.length > 0 ? (
          filteredVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onLike={handleLike}
              onBookmark={handleBookmark}
              onComment={handleComment}
            />
          ))
        ) : (
          <div className="snap-item flex items-center justify-center">
            <div className="text-center">
              <Film size={40} className="text-white/15 mx-auto mb-3" />
              <p className="text-white/30 text-sm">
                No videos in "{activeCategory}"
              </p>
              <button
                onClick={() => setActiveCategory("All")}
                className="text-primary text-xs mt-2 hover:underline"
              >
                Show all videos
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scroll hint on first load */}
      <AnimatePresence>
        {showScrollHint && filteredVideos.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1"
          >
            <span className="text-[10px] text-white/30 font-medium tracking-wider uppercase">
              Swipe up
            </span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ChevronDown size={16} className="text-white/30" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comment Bottom Sheet */}
      <CommentSheet
        videoId={commentVideoId}
        isOpen={!!commentVideoId}
        onClose={() => setCommentVideoId(null)}
      />
    </>
  );
}
