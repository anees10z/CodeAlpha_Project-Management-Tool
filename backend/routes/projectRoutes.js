
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
} from "../controllers/projectController.js";

const router = express.Router();

// Protect all project routes
router.use(protect);

router
  .route("/")
  .post(createProject)
  .get(getMyProjects);

router
  .route("/:projectId")
  .get(getProjectById)
  .patch(updateProject)
  .delete(deleteProject);

router
  .route("/:projectId/members")
  .get(getProjectMembers)
  .post(addProjectMember);

router.delete(
  "/:projectId/members/:memberId",
  removeProjectMember
);

export default router;
