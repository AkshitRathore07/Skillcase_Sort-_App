require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const videoRoutes = require("./routes/videoRoutes");
const errorHandler = require("./middlewares/errorHandler");
const initializeDatabase = require("./config/initDb");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(s => s.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded videos as static files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ── Routes ─────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Skillcase Shorts API is running." });
});

app.use("/auth", authRoutes);
app.use("/videos", videoRoutes);

// ── 404 Handler ────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// ── Centralized Error Handler ──────────────────
app.use(errorHandler);

// ── Start Server ───────────────────────────────
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
