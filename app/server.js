
const express = require("express");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Serve main web application
app.use(express.static(path.join(__dirname, "public")));

// Serve food ordering demo
app.use(
  "/demo",
  express.static(path.join(__dirname, "../demo"))
);

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "Drishti AI server is running"
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Drishti AI running on port ${PORT}`);
});
