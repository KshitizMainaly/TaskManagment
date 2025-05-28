const Task = require("../models/Task");
const { handleControllerError } = require("../utils/helpers");
const logger = require("../utils/logger");

exports.getCompletionAnalytics = async (req, res) => {
  try {
    const { period = "week" } = req.query;
    const now = new Date();
    let startDate, groupFormat;

    switch (period) {
      case "day":
        startDate = new Date(now.setDate(now.getDate() - 1));
        groupFormat = "%Y-%m-%d %H";
        break;
      case "week":
        startDate = new Date(now.setDate(now.getDate() - 7));
        groupFormat = "%Y-%m-%d";
        break;
      case "month":
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        groupFormat = "%Y-%m-%d";
        break;
      default:
        return res.status(400).json({
          error: "Invalid period. Use day, week, or month",
        });
    }

    const completionData = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
          status: "done",
          updatedAt: { $gte: startDate, $lte: new Date() },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: groupFormat,
              date: "$updatedAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          date: "$_id",
          count: 1,
          _id: 0,
        },
      },
      { $sort: { date: 1 } },
    ]);

    res.json({
      period,
      startDate,
      endDate: new Date(),
      completionData,
    });
  } catch (err) {
    handleControllerError(res, err, "fetching completion analytics");
  }
};

exports.getStatusDistribution = async (req, res) => {
  try {
    const statusData = await Task.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ["$status", "done"] },
                    { $lt: ["$dueDate", new Date()] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          status: "$_id",
          count: 1,
          overdue: 1,
          _id: 0,
        },
      },
    ]);

    res.json(statusData);
  } catch (err) {
    handleControllerError(res, err, "fetching status distribution");
  }
};

exports.getCategoryDistribution = async (req, res) => {
  try {
    const categoryData = await Task.aggregate([
      { $match: { user: req.user._id } },
      { $unwind: "$categories" },
      {
        $group: {
          _id: "$categories",
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          category: "$category.name",
          total: 1,
          completed: 1,
          completionRate: {
            $round: [
              { $multiply: [{ $divide: ["$completed", "$total"] }, 100] },
              1,
            ],
          },
          _id: 0,
        },
      },
    ]);

    res.json(categoryData);
  } catch (err) {
    handleControllerError(res, err, "fetching category distribution");
  }
};
