const authService = require("../services/authService");
const catchAsync = require("../utils/catchAsync");

exports.register = catchAsync(async (req, res) => {
  const { username, email, password } = req.body;
  const { user, token } = await authService.register({ username, email, password });

  res.status(201).json({
    success: true,
    message: "User registered successfully.",
    data: { user, token },
  });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.login({ email, password });

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: { user, token },
  });
});

exports.getMe = catchAsync(async (req, res) => {
  const user = await authService.getMe(req.user.id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});
