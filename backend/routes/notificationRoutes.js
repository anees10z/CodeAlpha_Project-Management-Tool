import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getNotificationsController,
  getUnreadCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
} from "../controllers/notificationController.js";

const router = express.Router();

router.use(protect);

router.get("/", getNotificationsController);

router.get(
  "/unread-count",
  getUnreadCountController
);

router.patch(
  "/read-all",
  markAllNotificationsAsReadController
);

router.patch(
  "/:notificationId/read",
  markNotificationAsReadController
);

export default router;