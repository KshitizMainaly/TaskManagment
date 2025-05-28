const express = require("express");
const router = express.Router();
const taskController = require("../controllers/task");
const { upload } = require("../middlewares/upload");

router.get("/", taskController.getTasks);
router.post("/", taskController.createTask);
router.get("/:id", taskController.getTask);
router.put("/:id", taskController.updateTask);
router.delete("/:id", taskController.deleteTask);
router.post(
  "/:id/attachments",
  upload.single("file"),
  taskController.uploadAttachment
);
router.delete(
  "/:id/attachments/:attachmentId",
  taskController.deleteAttachment
);

module.exports = router;
