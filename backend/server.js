
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");

const app = express();

app.disable("x-powered-by");
app.use(helmet());

const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  "http://localhost:5173,http://localhost:5174,http://localhost:5175"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: false
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get("/", (_req, res) => res.json({
  name: "EduIndustry API",
  status: "running"
}));

app.get("/api/health", (_req, res) => res.json({
  ok: true,
  database: mongoose.connection.readyState === 1
    ? "connected"
    : "disconnected"
}));

// Authentication and platform routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/students", require("./routes/students"));
app.use("/api/company", require("./routes/company"));
app.use("/api/companies", require("./routes/companies"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/recommendations", require("./routes/recommendations"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/progress", require("./routes/progress"));

// Faculty Management API
app.use("/api/faculty", require("./routes/faculty"));

// Saved Teams management API
app.use("/api/teams", require("./routes/teams"));

// Existing AI endpoints (keep this after Teams)
app.use("/api", require("./routes/legacyAi"));

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    message: "API route not found"
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") err.status = 400;

  if (
    err.name === "CastError" ||
    err.name === "ValidationError"
  ) {
    err.status = 400;
  }

  if (err.code === 11000) {
    err.status = 409;
    err.message = "A record with this value already exists";
  }

  if (!err.status || err.status >= 500) {
    console.error(err);
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal server error"
  });
});

async function start() {
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      "JWT_SECRET must be set to a random string of at least 32 characters."
    );
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const port = Number(process.env.PORT || 5000);

  app.listen(port, () => {
    console.log(
      `EduIndustry API listening at http://localhost:${port}`
    );
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error("Startup failed:", err.message);
    process.exit(1);
  });
}

module.exports = app;
