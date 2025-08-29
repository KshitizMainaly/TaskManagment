const Category = require("../models/Category");
const Task = require("../models/Task");
const { handleControllerError } = require("../utils/helpers");
const logger = require("../utils/logger");

exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    const category = new Category({
      name,
      user: req.user.id,
    });

    await category.save();
    res.status(201).json(category);
  } catch (err) {
    handleControllerError(res, err, "creating category");
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      $or: [
        { user: req.user.id },
        { user: { $exists: false } }, // Global categories
      ],
    });

    res.json(categories);
  } catch (err) {
    handleControllerError(res, err, "fetching categories");
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    // Check if category is used in any tasks
    const tasksWithCategory = await Task.countDocuments({
      categories: req.params.id,
      user: req.user.id,
    });

    if (tasksWithCategory > 0) {
      return res.status(400).json({
        error: "Category is in use and cannot be deleted",
      });
    }

    const category = await Category.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!category) {
      return res.status(404).json({
        error: "Category not found",
      });
    }

    res.json({
      message: "Category deleted successfully",
    });
  } catch (err) {
    handleControllerError(res, err, "deleting category");
  }
};
