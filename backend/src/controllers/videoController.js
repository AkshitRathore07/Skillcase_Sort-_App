const videoService = require("../services/videoService");
const interactionService = require("../services/interactionService");
const catchAsync = require("../utils/catchAsync");

exports.createVideo = catchAsync(async (req, res) => {
  const { title, description, category } = req.body;

  // file_path comes from multer
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!filePath) {
    return res.status(400).json({ success: false, message: "Video file is required." });
  }

  const video = await videoService.createVideo({
    title,
    description,
    category,
    filePath,
  });

  res.status(201).json({
    success: true,
    message: "Video uploaded successfully.",
    data: { video },
  });
});

exports.getAllVideos = catchAsync(async (req, res) => {
  const videos = await videoService.getAllVideos();

  // If user is authenticated, attach interaction status
  if (req.user) {
    const videosWithStatus = await Promise.all(
      videos.map(async (video) => {
        const status = await interactionService.getInteractionStatus(req.user.id, video.id);
        return { ...video, ...status };
      })
    );
    return res.status(200).json({ success: true, data: { videos: videosWithStatus } });
  }

  res.status(200).json({ success: true, data: { videos } });
});

exports.getVideoById = catchAsync(async (req, res) => {
  const video = await videoService.getVideoById(req.params.id);

  if (req.user) {
    const status = await interactionService.getInteractionStatus(req.user.id, video.id);
    return res.status(200).json({ success: true, data: { video: { ...video, ...status } } });
  }

  res.status(200).json({ success: true, data: { video } });
});
