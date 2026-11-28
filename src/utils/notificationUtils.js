const safeJsonParse = (value) => {
  if (typeof value !== "string") return value ?? null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

/**
 * Normalize a notification row from either REST JSON or Neon Realtime SQL rows.
 */
export const normalizeNotification = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const readAt = raw.readAt ?? raw.read_at ?? null;
  const isRead =
    typeof raw.isRead === "boolean"
      ? raw.isRead
      : typeof raw.is_read === "boolean"
        ? raw.is_read
        : Boolean(readAt);

  return {
    id: raw.id,
    type: raw.type || "GENERAL",
    title: raw.title || "Notification",
    body: raw.body ?? raw.message ?? "",
    data: safeJsonParse(raw.data),
    isRead,
    readAt,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
  };
};

/**
 * Parse unread count from Neon Realtime SQL row(s).
 */
export const parseRealtimeUnreadCount = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return 0;
  const first = rows[0];
  const rawCount =
    first?.unreadCount ?? first?.unread_count ?? first?.count ?? 0;
  const parsed = Number(rawCount);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

/**
 * Format an ISO timestamp or Date into a concise relative string.
 */
export const formatRelativeTime = (value) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
};

/**
 * Resolve a safe in-app route for a notification based on type, data, and user role.
 * Returns null when no dedicated destination applies.
 */
export const getNotificationRoute = (notification, role) => {
  const type = notification?.type;
  const normalizedRole = typeof role === "string" ? role.toUpperCase() : "";

  if (!type) return null;

  switch (type) {
    case "BOOKING_REQUESTED":
      if (normalizedRole === "TUTOR") return "/tutor/bookings";
      if (normalizedRole === "ADMIN") return "/admin/bookings";
      if (normalizedRole === "STUDENT") return "/student/bookings";
      return null;

    case "BOOKING_ACCEPTED":
    case "BOOKING_REJECTED":
    case "BOOKING_CANCELLED":
    case "BOOKING_COMPLETED":
      if (normalizedRole === "STUDENT") return "/student/bookings";
      if (normalizedRole === "TUTOR") return "/tutor/bookings";
      if (normalizedRole === "ADMIN") return "/admin/bookings";
      return null;

    case "REVIEW_RECEIVED":
    case "REVIEW_CREATED":
    case "REVIEW_POSTED":
      if (normalizedRole === "TUTOR") return "/tutor/reviews";
      if (normalizedRole === "STUDENT") return "/student/reviews";
      if (normalizedRole === "ADMIN") return "/admin/dashboard";
      return null;

    case "WALLET_CREDITED":
    case "WALLET_DEBITED":
    case "WALLET_TOPUP":
    case "WALLET_WITHDRAWAL":
      if (normalizedRole === "STUDENT") return "/student/wallet";
      if (normalizedRole === "TUTOR") return "/tutor/wallet";
      if (normalizedRole === "ADMIN") return "/admin/transactions";
      return null;

    default:
      return null;
  }
};

/**
 * Return the dedicated notifications page path for the given role.
 */
export const getNotificationsPagePath = (role) => {
  const normalizedRole = typeof role === "string" ? role.toUpperCase() : "";
  if (normalizedRole === "TUTOR") return "/tutor/notifications";
  if (normalizedRole === "ADMIN") return "/admin/notifications";
  return "/student/notifications";
};
