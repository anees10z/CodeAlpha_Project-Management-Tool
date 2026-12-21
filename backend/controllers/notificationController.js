import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService.js";

export const getNotificationsController = async (req, res) => {
  try {
    const result = await getNotifications(
      req.user._id,
      req.query.page
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch notifications.",
    });
  }
};

export const getUnreadCountController = async (req, res) => {
  try {
    const count = await getUnreadNotificationCount(req.user._id);

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch unread count.",
    });
  }
};

export const markNotificationAsReadController = async (
  req,
  res
) => {
  try {
    const notification = await markNotificationAsRead(
      req.params.notificationId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update notification.",
    });
  }
};

export const markAllNotificationsAsReadController = async (
  req,
  res
) => {
  try {
    const result = await markAllNotificationsAsRead(req.user._id);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      ...result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to update notifications.",
    });
  }
};