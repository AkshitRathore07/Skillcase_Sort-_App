const pool = require("../config/db");
const AppError = require("../utils/AppError");

class InteractionService {
  /**
   * Like a video. Uses transaction to atomically increment like_count.
   * Prevents duplicate likes via composite primary key.
   */
  async likeVideo(userId, videoId) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Check if video exists
      const video = await client.query("SELECT id FROM videos WHERE id = $1", [videoId]);
      if (video.rows.length === 0) {
        throw new AppError("Video not found.", 404);
      }

      // Check for existing like
      const existing = await client.query(
        "SELECT 1 FROM likes WHERE user_id = $1 AND video_id = $2",
        [userId, videoId]
      );

      if (existing.rows.length > 0) {
        // Unlike: remove like and decrement count
        await client.query(
          "DELETE FROM likes WHERE user_id = $1 AND video_id = $2",
          [userId, videoId]
        );
        await client.query(
          "UPDATE videos SET like_count = like_count - 1 WHERE id = $1",
          [videoId]
        );
        await client.query("COMMIT");
        return { liked: false, message: "Video unliked." };
      }

      // Like: insert and increment count
      await client.query(
        "INSERT INTO likes (user_id, video_id) VALUES ($1, $2)",
        [userId, videoId]
      );
      await client.query(
        "UPDATE videos SET like_count = like_count + 1 WHERE id = $1",
        [videoId]
      );

      await client.query("COMMIT");
      return { liked: true, message: "Video liked." };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Add a comment to a video.
   */
  async addComment(userId, videoId, content) {
    // Check if video exists
    const video = await pool.query("SELECT id FROM videos WHERE id = $1", [videoId]);
    if (video.rows.length === 0) {
      throw new AppError("Video not found.", 404);
    }

    const result = await pool.query(
      `INSERT INTO comments (user_id, video_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, videoId, content]
    );

    return result.rows[0];
  }

  /**
   * Get all comments for a video.
   */
  async getComments(videoId) {
    const result = await pool.query(
      `SELECT c.id, c.content, c.created_at, c.user_id,
              u.username
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.video_id = $1
       ORDER BY c.created_at DESC`,
      [videoId]
    );
    return result.rows;
  }

  /**
   * Bookmark a video. Toggle behavior - bookmark or un-bookmark.
   */
  async bookmarkVideo(userId, videoId) {
    // Check if video exists
    const video = await pool.query("SELECT id FROM videos WHERE id = $1", [videoId]);
    if (video.rows.length === 0) {
      throw new AppError("Video not found.", 404);
    }

    const existing = await pool.query(
      "SELECT 1 FROM bookmarks WHERE user_id = $1 AND video_id = $2",
      [userId, videoId]
    );

    if (existing.rows.length > 0) {
      await pool.query(
        "DELETE FROM bookmarks WHERE user_id = $1 AND video_id = $2",
        [userId, videoId]
      );
      return { bookmarked: false, message: "Bookmark removed." };
    }

    await pool.query(
      "INSERT INTO bookmarks (user_id, video_id) VALUES ($1, $2)",
      [userId, videoId]
    );
    return { bookmarked: true, message: "Video bookmarked." };
  }

  /**
   * Get like/bookmark status for a user on a video.
   */
  async getInteractionStatus(userId, videoId) {
    const [likeResult, bookmarkResult] = await Promise.all([
      pool.query("SELECT 1 FROM likes WHERE user_id = $1 AND video_id = $2", [userId, videoId]),
      pool.query("SELECT 1 FROM bookmarks WHERE user_id = $1 AND video_id = $2", [userId, videoId]),
    ]);

    return {
      liked: likeResult.rows.length > 0,
      bookmarked: bookmarkResult.rows.length > 0,
    };
  }
}

module.exports = new InteractionService();
