
import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import { getIO } from "../sockets/socketServer.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateObjectId = (id, fieldName) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(`Invalid ${fieldName}.`);
  }
};

// Create a notification and send it to the recipient in real time.
export const createNotification = async ({
  recipient,
  sender = null,
  project = null,
  task = null,
  type,
  message,
}) => {
  if (!recipient || !mongoose.Types.ObjectId.isValid(recipient)) {
    throw createError("A valid notification recipient is required.");
  }

  if (sender && sender.toString() === recipient.toString()) {
    return null;
  }

  const allowedTypes = [
    "task_assigned",
    "task_updated",
    "new_comment",
  ];

  if (!allowedTypes.includes(type)) {
    throw createError("Invalid notification type.");
  }

  if (typeof message !== "string" || !message.trim()) {
    throw createError("Notification message is required.");
  }

  const notification = await Notification.create({
    recipient,
    sender,
    project,
    task,
    type,
    message: message.trim(),
  });

  // Populate the same fields used by the notification frontend.
  const populatedNotification = await Notification.findById(
    notification._id
  )
    .populate("sender", "name email avatar")
    .populate("project", "name")
    .populate("task", "title");

  // Socket failure must never undo a saved notification.
  try {
    getIO()
      .to(`user:${recipient.toString()}`)
      .emit("notification:new", populatedNotification);
  } catch (error) {
    console.error(
      "Real-time notification delivery error:",
      error.message
    );
  }

  return populatedNotification;
};

// Get notifications for logged-in user.
export const getNotifications = async (userId, page = 1) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const limit = 20;
  const skip = (parsedPage - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find({ recipient: userId })
      .populate("sender", "name email avatar")
      .populate("project", "name")
      .populate("task", "title")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments({ recipient: userId }),
  ]);

  return {
    notifications,
    pagination: {
      page: parsedPage,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get unread notification count.
export const getUnreadNotificationCount = async (userId) => {
  return Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};

// Mark one notification as read.
export const markNotificationAsRead = async (
  notificationId,
  userId
) => {
  validateObjectId(notificationId, "notification ID");

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: userId,
  });

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return notification;
};

// Mark all notifications as read.
export const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
    },
    {
      $set: { isRead: true },
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};
