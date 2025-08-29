const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Task = require("../models/Task");
const { handleControllerError } = require("../utils/helpers");
const logger = require("../utils/logger");

exports.authenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ error: "Invalid token - user not found" });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    console.error("Authentication error:", err.message);

    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token" });
    }
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }

    res.status(500).json({ error: "Authentication failed" });
  }
};

exports.checkTaskOwnership = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found or unauthorized",
      });
    }

    req.task = task;
    next();
  } catch (err) {
    handleControllerError(res, err, "checking task ownership");
  }
};
