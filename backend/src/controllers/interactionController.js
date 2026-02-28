const interactionService = require("../services/interactionService");
const catchAsync = require("../utils/catchAsync");

exports.likeVideo = catchAsync(async (req, res) => {
  const result = await interactionService.likeVideo(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: result,
  });
});

exports.addComment = catchAsync(async (req, res) => {
  const { content } = req.body;

  if (!content || content.trim() === "") {
    return res.status(400).json({ success: false, message: "Comment content is required." });
  }

  const comment = await interactionService.addComment(req.user.id, req.params.id, content);

  res.status(201).json({
    success: true,
    message: "Comment added.",
    data: { comment },
  });
});

exports.getComments = catchAsync(async (req, res) => {
  const comments = await interactionService.getComments(req.params.id);

  res.status(200).json({
    success: true,
    data: { comments },
  });
});

exports.bookmarkVideo = catchAsync(async (req, res) => {
  const result = await interactionService.bookmarkVideo(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
