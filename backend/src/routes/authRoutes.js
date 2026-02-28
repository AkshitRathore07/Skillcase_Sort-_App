const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateFields = require("../middlewares/validateFields");

// POST /auth/register
router.post(
  "/register",
  validateFields(["username", "email", "password"]),
  authController.register
);

// POST /auth/login
router.post(
  "/login",
  validateFields(["email", "password"]),
  authController.login
);

// GET /auth/me (protected)
router.get("/me", authMiddleware, authController.getMe);

module.exports = router;
