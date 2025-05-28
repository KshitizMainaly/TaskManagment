const express = require("express");
const router = express.Router();
const passport = require("passport");

// Import route files
const authRoutes = require("./auth");
const taskRoutes = require("./task");
const categoryRoutes = require("./category");
const analyticsRoutes = require("./analytics");

// Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toLocaleDateString(),
  });
});

// API routes
router.use("/auth", authRoutes);
router.use(
  "/tasks",
  passport.authenticate("jwt", { session: false }),
  taskRoutes
);


router.use(
  "/categories",
  passport.authenticate("jwt", { session: false }),
  categoryRoutes
);
router.use(
  "/analytics",
  passport.authenticate("jwt", { session: false }),
  analyticsRoutes
);

// 404 handler for undefined routes
router.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
  });
});

module.exports = router;
