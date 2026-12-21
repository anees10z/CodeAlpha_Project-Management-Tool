
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createTaskController,
  getProjectTasksController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/taskController.js";

const router = express.Router();

router.use(protect);

router
  .route("/projects/:projectId/tasks")
  .post(createTaskController)
  .get(getProjectTasksController);

router
  .route("/tasks/:taskId")
  .patch(updateTaskController)
  .delete(deleteTaskController);

export default router;
