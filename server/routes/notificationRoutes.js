
import express from "express";

import protect from "../middleware/authMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";

import {
  getMyNotificationsController,
  getUnreadCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController
} from "../controllers/notificationController.js";

const router = express.Router();

// All notification routes require authentication.
router.use(protect, forcePasswordChange);

// Get logged-in user's notifications.
router.get("/", getMyNotificationsController);

// Get unread notification count.
router.get("/unread-count", getUnreadCountController);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsReadController);

// Mark an individual notification as read.
router.patch(
  "/:notificationId/read",
  markNotificationAsReadController
);

export default router;
