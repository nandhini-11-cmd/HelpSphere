
import asyncHandler from "../utils/asyncHandler.js";

import {
  getMyNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from "../services/notificationService.js";

// Get notifications for the logged-in user.
const getMyNotificationsController = asyncHandler(
  async (req, res) => {
    const notifications = await getMyNotifications(req.user.id);

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully.",
      data: notifications
    });
  }
);

// Get unread notification count.
const getUnreadCountController = asyncHandler(
  async (req, res) => {
    const count = await getUnreadCount(req.user.id);

    res.status(200).json({
      success: true,
      message: "Unread notification count retrieved successfully.",
      data: {
        count
      }
    });
  }
);

// Mark a specific notification as read.
const markNotificationAsReadController = asyncHandler(
  async (req, res) => {
    const notification = await markNotificationAsRead(
      req.params.notificationId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: notification
    });
  }
);

// Mark all notifications as read.
const markAllNotificationsAsReadController = asyncHandler(
  async (req, res) => {
    const modifiedCount = await markAllNotificationsAsRead(
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: {
        modifiedCount
      }
    });
  }
);

export {
  getMyNotificationsController,
  getUnreadCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController
};
