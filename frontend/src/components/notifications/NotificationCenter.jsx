
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  MessageCircle,
  UserPlus,
  X,
} from "lucide-react";

import api from "../../lib/api";

const getNotificationIcon = (type) => {
  switch (type) {
    case "task_assigned":
      return UserPlus;
    case "task_updated":
      return ClipboardList;
    case "new_comment":
      return MessageCircle;
    default:
      return Bell;
  }
};

const formatTime = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function NotificationCenter({ user, socket }) {
  const containerRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications/unread-count");

      setUnreadCount(
        response.data.unreadCount ??
          response.data.count ??
          0
      );
    } catch (err) {
      console.error(
        "Unable to load unread notification count:",
        err
      );
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      const data = response.data;
      const items = Array.isArray(data)
        ? data
        : data.notifications || [];

      setNotifications(items);

      if (data.unreadCount !== undefined) {
        setUnreadCount(data.unreadCount);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset notification state when the user logs out.
  useEffect(() => {
    if (!user) {
      setIsOpen(false);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchUnreadCount();

    const interval = window.setInterval(
      fetchUnreadCount,
      30000
    );

    return () => window.clearInterval(interval);
  }, [user, fetchUnreadCount]);

  // Fetch notification list when dropdown opens.
  useEffect(() => {
    if (isOpen && user) {
      fetchNotifications();
    }
  }, [isOpen, user, fetchNotifications]);

  // Listen for notifications delivered by Socket.IO.
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setUnreadCount((previous) => previous + 1);

      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        );

        if (alreadyExists) return previous;

        return [notification, ...previous].slice(0, 20);
      });
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket, user]);

  // Close dropdown when clicking outside.
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [isOpen]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      setUpdatingId(notificationId);

      await api.patch(
        `/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (err) {
      console.error(
        "Unable to mark notification as read:",
        err
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);

      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update notifications."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  if (!user) return null;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-[100] flex flex-col items-end"
    >
      {/* Notification dropdown */}
      {isOpen && (
        <div className="mb-3 flex w-[min(24rem,calc(100vw-2.5rem))] max-h-[min(70vh,34rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <h3 className="font-bold text-slate-900">
                Notifications
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={markingAll}
                  title="Mark all as read"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                >
                  <CheckCheck size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            ) : error ? (
              <div className="p-6 text-center">
                <p className="text-sm text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div className="mb-3 rounded-full bg-slate-100 p-4">
                  <Bell
                    size={25}
                    className="text-slate-400"
                  />
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  You're all caught up!
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  New notifications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = getNotificationIcon(
                  notification.type
                );

                const projectId =
                  notification.project?._id ||
                  notification.project;

                const content = (
                  <div
                    className={`flex gap-3 px-4 py-4 transition hover:bg-slate-50 ${
                      !notification.isRead
                        ? "bg-indigo-50/50"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm leading-5 text-slate-800">
                          {notification.message}
                        </p>

                        {!notification.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      {notification.sender?.name && (
                        <p className="mt-1 text-xs text-slate-500">
                          By {notification.sender.name}
                        </p>
                      )}

                      <p className="mt-2 text-[11px] text-slate-400">
                        {formatTime(notification.createdAt)}
                      </p>
                    </div>

                    {!notification.isRead && (
                      <button
                        type="button"
                        title="Mark as read"
                        disabled={updatingId === notification._id}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          handleMarkAsRead(notification._id);
                        }}
                        className="shrink-0 self-center rounded-lg p-2 text-slate-400 hover:bg-indigo-100 hover:text-indigo-600 disabled:opacity-50"
                      >
                        <Check size={16} />
                      </button>
                    )}
                  </div>
                );

                return projectId ? (
                  <Link
                    key={notification._id}
                    to={`/projects/${projectId}`}
                    onClick={() => {
                      if (!notification.isRead) {
                        handleMarkAsRead(notification._id);
                      }

                      setIsOpen(false);
                    }}
                    className="block border-b border-slate-100 last:border-b-0"
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    key={notification._id}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    {content}
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center">
            <p className="text-xs text-slate-500">
              Showing your latest notifications
            </p>
          </div>
        </div>
      )}

      {/* Floating notification button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Toggle notifications"
        aria-expanded={isOpen}
        className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
      >
        {isOpen ? <X size={21} /> : <Bell size={21} />}

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default NotificationCenter;
