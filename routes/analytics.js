const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/analytics");

router.get("/completion", analyticsController.getCompletionAnalytics);
router.get("/status", analyticsController.getStatusDistribution);
router.get("/categories", analyticsController.getCategoryDistribution);

module.exports = router;
