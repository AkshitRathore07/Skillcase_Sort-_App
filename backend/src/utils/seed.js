/**
 * Seed script to insert the 3 provided videos into the database.
 * 
 * Usage:
 *   1. Place your video files in the /uploads folder
 *   2. Update the filenames below to match your actual files
 *   3. Run: node src/utils/seed.js
 */
require("dotenv").config();
const pool = require("../config/db");
const initializeDatabase = require("../config/initDb");

const videos = [
  {
    title: "Introduction To German in 60 Seconds",
    description: "A quick introduction to German for beginners.",
    category: "Language Learning",
    file_path: "https://res.cloudinary.com/dk0pfhfds/video/upload/v1772282275/video1_bsvzhx.mp4",
  },
  {
    title: "Learning German with Short Videos",
    description: "Understand the core concepts of German in under a minute.",
    category: "Language Learning",
    file_path: "https://res.cloudinary.com/dk0pfhfds/video/upload/v1772282275/video2_lsbwnx.mp4",
  },
  {
    title: "Storytelling In German",
    description: "Learn how to tell stories in German with simple techniques.",
    category: "Language Learning",
    file_path: "https://res.cloudinary.com/dk0pfhfds/video/upload/v1772282275/video3_vk8qkv.mp4",
  },
];

async function seed() {
  try {
    await initializeDatabase();

    // Delete all existing data (comments, likes, bookmarks cascade via FK)
    await pool.query("DELETE FROM comments");
    await pool.query("DELETE FROM likes");
    await pool.query("DELETE FROM bookmarks");
    await pool.query("DELETE FROM videos");
    console.log("Cleared existing videos and related data.");

    for (const video of videos) {
      await pool.query(
        `INSERT INTO videos (title, description, category, file_path)
         VALUES ($1, $2, $3, $4)`,
        [video.title, video.description, video.category, video.file_path]
      );
      console.log(`Seeded: ${video.title}`);
    }

    console.log("Seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
}

seed();
