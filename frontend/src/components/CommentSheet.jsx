import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, MessageCircle } from "lucide-react";
import { interactionAPI } from "../api";

const AVATAR_COLORS = [
  "from-purple-500 to-indigo-500",
  "from-pink-500 to-rose-500",
  "from-blue-500 to-cyan-500",
  "from-green-500 to-emerald-500",
  "from-orange-500 to-amber-500",
  "from-teal-500 to-green-500",
];

function getAvatarColor(name) {
  const idx =
    name
      .split("")
      .reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export default function CommentSheet({ videoId, isOpen, onClose }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (isOpen && videoId) {
      fetchComments();
    }
  }, [isOpen, videoId]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await interactionAPI.getComments(videoId);
      setComments(res.data.data.comments);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || posting) return;

    setPosting(true);
    try {
      const res = await interactionAPI.addComment(videoId, newComment.trim());
      setComments((prev) => [res.data.data.comment, ...prev]);
      setNewComment("");
      // Scroll to top to show new comment
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // silently fail
    } finally {
      setPosting(false);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bottom-sheet-overlay"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-surface rounded-t-3xl max-h-[75vh] flex flex-col border-t border-white/5"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <MessageCircle size={18} className="text-primary-light" />
                <h3 className="font-semibold text-white text-sm">
                  Comments{" "}
                  {comments.length > 0 && (
                    <span className="text-white/40 font-normal">
                      ({comments.length})
                    </span>
                  )}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
              >
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {/* Comments list */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
            >
              {loading ? (
                <div className="space-y-4 py-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full shimmer flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-20 rounded shimmer" />
                        <div className="h-3 w-full rounded shimmer" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                    <MessageCircle
                      size={28}
                      className="text-white/20"
                    />
                  </div>
                  <p className="text-white/30 text-sm font-medium">
                    No comments yet
                  </p>
                  <p className="text-white/15 text-xs">
                    Be the first to share your thoughts!
                  </p>
                </div>
              ) : (
                comments.map((comment, idx) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex gap-3 group"
                  >
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarColor(
                        comment.username || "U"
                      )} flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-lg`}
                    >
                      {(comment.username || "U")[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white/90">
                          {comment.username || "User"}
                        </span>
                        <span className="text-[10px] text-white/25">
                          {formatTime(comment.created_at)}
                        </span>
                      </div>
                      <p className="text-[13px] text-white/60 mt-0.5 break-words leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="px-4 py-3 border-t border-white/5 flex gap-2 bg-surface-light/50"
            >
              <input
                ref={inputRef}
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-white/5 border border-white/8 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-primary/40 focus:bg-white/8 transition-all"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="submit"
                disabled={!newComment.trim() || posting}
                className="p-2.5 rounded-full bg-primary text-white disabled:opacity-30 transition-all hover:bg-primary-light disabled:hover:bg-primary"
              >
                {posting ? (
                  <div className="w-[18px] h-[18px] border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </motion.button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
