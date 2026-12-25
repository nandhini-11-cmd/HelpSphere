
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

// Create a notification for a user.
const createNotification = async (notificationData) => {
  return Notification.create(notificationData);
};

// Create notifications for multiple users.
// Avoid duplicate recipients and exclude the actor.
const createNotifications = async ({
  recipientIds = [],
  actor,
  ticket,
  type,
  title,
  message
}) => {
  const uniqueRecipients = [
    ...new Set(
      recipientIds
        .filter(Boolean)
        .map((id) => id.toString())
    )
  ].filter((id) => id !== actor?.toString());

  if (uniqueRecipients.length === 0) {
    return [];
  }

  const notifications = uniqueRecipients.map((recipient) => ({
    recipient,
    actor,
    ticket,
    type,
    title,
    message
  }));

  return Notification.insertMany(notifications);
};

// Notify all active admins.
const notifyAdmins = async ({
  actor,
  ticket,
  type,
  title,
  message
}) => {
  const admins = await User.find({
    role: "admin",
    status: "active"
  }).select("_id");

  return createNotifications({
    recipientIds: admins.map((admin) => admin._id),
    actor,
    ticket,
    type,
    title,
    message
  });
};

// Get notifications belonging to the logged-in user.
const getMyNotifications = async (userId) => {
  return Notification.find({ recipient: userId })
    .populate("actor", "fullName role")
    .populate("ticket", "ticketNumber title status")
    .sort({ createdAt: -1 })
    .limit(50);
};

// Get unread notification count.
const getUnreadCount = async (userId) => {
  return Notification.countDocuments({
    recipient: userId,
    isRead: false
  });
};

// Mark one notification as read.
const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: userId
  });

  if (!notification) {
    throw new ApiError(404, "Notification not found.");
  }

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();

    await notification.save();
  }

  return notification;
};

// Mark all notifications as read.
const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );

  return result.modifiedCount;
};

export {
  createNotification,
  createNotifications,
  notifyAdmins,
  getMyNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
