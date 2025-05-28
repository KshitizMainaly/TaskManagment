const Task = require("../models/Task");
const Category = require("../models/Category");
const { sendStatusChangeEmail, sendDueDateReminder } = require("./email");
const { handleControllerError } = require("../utils/helpers");
const logger = require("../utils/logger");

exports.createTask = async (userId, taskData) => {
  try {
    // Validate categories
    if (taskData.categories && taskData.categories.length > 0) {
      const validCategories = await Category.countDocuments({
        _id: { $in: taskData.categories },
        user: userId,
      });
      if (validCategories !== taskData.categories.length) {
        throw new Error("Invalid category IDs");
      }
    }

    // Create new task
    const task = new Task({
      ...taskData,
      user: userId,
    });

    await task.save();

    // Send due date reminder if due within 24 hours
    if (task.dueDate && new Date(task.dueDate) - new Date() < 86400000) {
      const user = await User.findById(userId);
      await sendDueDateReminder(user.email, task.title, task.dueDate);
    }

    return task;
  } catch (err) {
    logger.error("Task creation failed:", err);
    throw err;
  }
};

exports.updateTaskStatus = async (userId, taskId, newStatus) => {
  try {
    const task = await Task.findOne({
      _id: taskId,
      user: userId,
    });
    if (!task) throw new Error("Task not found");

    const oldStatus = task.status;
    task.status = newStatus;
    await task.save();

    // Send notification if status changed
    if (oldStatus !== newStatus) {
      const user = await User.findById(userId);
      await sendStatusChangeEmail(user.email, task.title, oldStatus, newStatus);
    }

    return task;
  } catch (err) {
    logger.error("Task status update failed:", err);
    throw err;
  }
};

exports.getTasks = async (userId, filters = {}) => {
  try {
    const { status, category, search, dueSoon } = filters;
    const query = { user: userId };

    // Apply filters
    if (status) query.status = status;
    if (category) query.categories = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (dueSoon) {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      query.dueDate = { $gte: now, $lte: tomorrow };
      query.status = { $ne: "done" };
    }

    // Apply sorting
    const sort = filters.sort || "-createdAt";
    return await Task.find(query).populate("categories", "name").sort(sort);
  } catch (err) {
    logger.error("Failed to fetch tasks:", err);
    throw err;
  }
};

exports.handleFileUpload = async (userId, taskId, file) => {
  try {
    if (!file) throw new Error("No file provided");

    const task = await Task.findOne({
      _id: taskId,
      user: userId,
    });
    if (!task) throw new Error("Task not found");

    task.attachments.push({
      url: file.path,
      fileType: file.mimetype,
      publicId: file.filename,
    });

    await task.save();
    return task;
  } catch (err) {
    logger.error("File upload failed:", err);
    throw err;
  }
};
