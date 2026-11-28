import api from "./api";

/**
 * Fetch paginated notifications for the authenticated user.
 */
export const getNotifications = async (params = {}) => {
  const response = await api.get("/notifications", { params });
  const payload = response.data?.data;

  const notifications = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.notifications)
      ? payload.notifications
      : Array.isArray(payload?.items)
        ? payload.items
        : [];

  const pagination = response.data?.pagination || payload?.pagination || null;

  return {
    notifications,
    pagination,
  };
};

/**
 * Fetch unread notification count for the authenticated user.
 */
export const getUnreadCount = async () => {
  const response = await api.get("/notifications/unread-count");
  const payload = response.data?.data;

  if (typeof payload === "number") {
    return payload;
  }
  if (typeof payload?.unreadCount === "number") {
    return payload.unreadCount;
  }
  if (typeof payload?.count === "number") {
    return payload.count;
  }

  const parsed = Number(payload?.unreadCount ?? payload?.count ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Mark a single notification as read.
 */
export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(`/notifications/${notificationId}/read`);
  return response.data?.data || null;
};

/**
 * Mark all notifications as read for the authenticated user.
 */
export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/notifications/read-all");
  return response.data?.data || null;
};

/**
 * Delete a notification owned by the authenticated user.
 */
export const deleteNotification = async (notificationId) => {
  const response = await api.delete(`/notifications/${notificationId}`);
  return response.data?.data || null;
};

/**
 * Request short-lived Neon Realtime sealed capabilities for the authenticated user.
 * Returns { notifications, unreadCount } sealed query objects.
 */
export const sealNotificationQueries = async () => {
  const response = await api.post("/notifications/realtime/seal");
  const payload = response.data?.data || {};

  return {
    notifications: payload.notifications || null,
    unreadCount: payload.unreadCount || null,
  };
};

export default {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  sealNotificationQueries,
};
