// server.js — Express entry point (CP2).
// Order of operations:
//   1. Load env vars
//   2. Connect to MongoDB
//   3. Configure middleware (cors, express.json)
//   4. Mount routers under /api/*
//   5. 404 + global error handlers
//   6. Start listening only after the DB connection succeeds

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const eventRoutes = require("./routes/eventRoutes");
const studentRoutes = require("./routes/studentRoutes");
const registrationRoutes = require("./routes/registrationRoutes");

const app = express();

// ---- Middleware ----
// cors: the Vite frontend (http://localhost:5173) runs on a different origin
// than this API (http://localhost:5000), so browsers block cross-origin
// requests unless we allow them.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  })
);

// express.json: parses JSON request bodies into req.body. Without it,
// req.body would be undefined on POST requests.
app.use(express.json());

// ---- Health check ----
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "FestFlow API is running" });
});

// ---- API routers ----
app.use("/api/events", eventRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/registrations", registrationRoutes);

// ---- 404 handler: anything that fell through all routers ----
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ---- Global error handler: catches unexpected errors (4 args = Express
// recognizes it as an error handler) ----
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  if (res.headersSent) return next(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ---- Start server after DB is reachable ----
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`FestFlow API listening on http://localhost:${PORT}`);
    });
  })
  .catch(() => process.exit(1));
