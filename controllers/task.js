const Task = require("../models/Task");
const Category = require("../models/Category");
const User = require("../models/User");
const {
  sendStatusChangeEmail,
  sendDueDateReminder,
} = require("../services/email");
const { handleControllerError, paginateResults } = require("../utils/helpers");
const logger = require("../utils/logger");

exports.createTask = async (req, res) => {
  try {
    const { title, description, dueDate, categories, status } = req.body;

    // Validate categories
    if (categories && categories.length > 0) {
      const validCategories = await Category.countDocuments({
        _id: { $in: categories },
        user: req.user.id,
      });
      if (validCategories !== categories.length) {
        return res.status(400).json({
          error: "Invalid category IDs",
        });
      }
    }

    // Create new task
    const task = new Task({
      title,
      description,
      dueDate,
      status: status || "pending",
      user: req.user.id,
      categories,
    });

    await task.save();

    // Send due date reminder if due within 24 hours
    if (dueDate && new Date(dueDate) - new Date() < 86400000) {
      const user = await User.findById(req.user.id);
      await sendDueDateReminder(user.email, task.title, dueDate);
    }

    res.status(201).json(task);
  } catch (err) {
    handleControllerError(res, err, "creating task");
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { status, category, search, dueSoon, page, limit } = req.query;
    const filter = { user: req.user.id };

    // Apply filters
    if (status) filter.status = status;
    if (category) filter.categories = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (dueSoon === "true") {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      filter.dueDate = { $gte: now, $lte: tomorrow };
      filter.status = { $ne: "done" };
    }

    // Get paginated results
    const result = await paginateResults(Task, filter, {
      page,
      limit,
      populate: "categories",
      sort: "-createdAt",
    });

    res.json(result);
  } catch (err) {
    handleControllerError(res, err, "fetching tasks");
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("categories");

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    res.json(task);
  } catch (err) {
    handleControllerError(res, err, "fetching task");
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    const updates = Object.keys(req.body);
    const allowedUpdates = [
      "title",
      "description",
      "status",
      "dueDate",
      "categories",
    ];
    const isValidOperation = updates.every((update) =>
      allowedUpdates.includes(update)
    );

    if (!isValidOperation) {
      return res.status(400).json({
        error: "Invalid updates",
      });
    }

    // Handle status change notification
    if (req.body.status && req.body.status !== task.status) {
      const user = await User.findById(req.user.id);
      await sendStatusChangeEmail(
        user.email,
        task.title,
        task.status,
        req.body.status
      );
    }

    // Handle due date reminder
    if (
      req.body.dueDate &&
      new Date(req.body.dueDate) - new Date() < 86400000
    ) {
      const user = await User.findById(req.user.id);
      await sendDueDateReminder(user.email, task.title, req.body.dueDate);
    }

    // Validate categories if being updated
    if (req.body.categories) {
      const validCategories = await Category.countDocuments({
        _id: { $in: req.body.categories },
        user: req.user.id,
      });
      if (validCategories !== req.body.categories.length) {
        return res.status(400).json({
          error: "Invalid category IDs",
        });
      }
    }

    // Apply updates
    updates.forEach((update) => (task[update] = req.body[update]));
    await task.save();

    res.json(task);
  } catch (err) {
    handleControllerError(res, err, "updating task");
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    res.json({
      message: "Task deleted successfully",
    });
  } catch (err) {
    handleControllerError(res, err, "deleting task");
  }
};

exports.uploadAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    task.attachments.push({
      url: process.env.NODE_ENV === 'test' ? 'memory://file' : req.file.path,
      fileType: req.file.mimetype,
      publicId: process.env.NODE_ENV === 'test' ? 'memory-file' : req.file.filename,
    });

    await task.save();
    res.status(201).json(task);
  } catch (err) {
    handleControllerError(res, err, "uploading attachment");
  }
};

exports.deleteAttachment = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    const attachment = task.attachments.id(req.params.attachmentId);
    if (!attachment) {
      return res.status(404).json({
        error: "Attachment not found",
      });
    }

    // Delete from Cloudinary
    if (process.env.NODE_ENV !== 'test') {
      const cloudinary = require("cloudinary").v2;
      await cloudinary.uploader.destroy(attachment.publicId);
    }

    // Remove attachment
    task.attachments.pull(req.params.attachmentId);
    await task.save();

    res.json({
      message: "Attachment deleted successfully",
    });
  } catch (err) {
    handleControllerError(res, err, "deleting attachment");
  }
};
