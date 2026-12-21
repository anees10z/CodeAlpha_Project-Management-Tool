import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createTaskController,
  getProjectTasksController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/taskController.js";

import {
  getTaskCommentsController,
  getTaskCommentCountController,
  createCommentController,
  deleteCommentController,
} from "../controllers/commentController.js";

const router = express.Router();

router.use(protect);

// Task comments
router.get(
  "/tasks/:taskId/comments/count",
  getTaskCommentCountController
);

router
  .route("/tasks/:taskId/comments")
  .get(getTaskCommentsController)
  .post(createCommentController);

router.delete(
  "/comments/:commentId",
  deleteCommentController
);

// Existing task routes
router
  .route("/projects/:projectId/tasks")
  .post(createTaskController)
  .get(getProjectTasksController);

router
  .route("/tasks/:taskId")
  .patch(updateTaskController)
  .delete(deleteTaskController);

export default router;