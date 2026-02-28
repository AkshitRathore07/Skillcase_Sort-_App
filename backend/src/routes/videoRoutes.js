const express = require("express");
const router = express.Router();
const videoController = require("../controllers/videoController");
const interactionController = require("../controllers/interactionController");
const authMiddleware = require("../middlewares/authMiddleware");
const optionalAuth = require("../middlewares/optionalAuth");
const upload = require("../config/multer");

// POST /videos (protected — upload video)
router.post("/", authMiddleware, upload.single("video"), videoController.createVideo);

// GET /videos (public, but optionally enriched with auth)
router.get("/", optionalAuth, videoController.getAllVideos);

// GET /videos/:id
router.get("/:id", optionalAuth, videoController.getVideoById);

// POST /videos/:id/like (protected)
router.post("/:id/like", authMiddleware, interactionController.likeVideo);

// POST /videos/:id/comment (protected)
router.post("/:id/comment", authMiddleware, interactionController.addComment);

// GET /videos/:id/comments (public)
router.get("/:id/comments", interactionController.getComments);

// POST /videos/:id/bookmark (protected)
router.post("/:id/bookmark", authMiddleware, interactionController.bookmarkVideo);

module.exports = router;
