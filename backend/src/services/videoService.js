const pool = require("../config/db");
const AppError = require("../utils/AppError");

class VideoService {
  /**
   * Create a new video record.
   */
  async createVideo({ title, description, category, filePath }) {
    const result = await pool.query(
      `INSERT INTO videos (title, description, category, file_path)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, description || null, category || null, filePath]
    );
    return result.rows[0];
  }

  /**
   * Get all videos ordered by newest first.
   */
  async getAllVideos() {
    const result = await pool.query(
      `SELECT v.*,
              (SELECT COUNT(*) FROM comments c WHERE c.video_id = v.id)::int AS comment_count
       FROM videos v
       ORDER BY v.created_at DESC`
    );
    return result.rows;
  }

  /**
   * Get a single video by ID.
   */
  async getVideoById(id) {
    const result = await pool.query("SELECT * FROM videos WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      throw new AppError("Video not found.", 404);
    }

    return result.rows[0];
  }
}

module.exports = new VideoService();
