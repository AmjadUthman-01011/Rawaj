const express = require("express");
const mongoose = require("mongoose");
const route = require("./routes/index.js");
const app = express();
const cors = require("cors");
const path = require("path");

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));


app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
}));

app.use("/api", route);

app.use("/uploads", express.static(
    path.join(__dirname, "../uploads")
));

app.get("/api/health", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, _req, res, _next) => {
  console.error("Request failed", err);
  res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
