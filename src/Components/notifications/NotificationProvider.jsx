import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRealtimeClient } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { NotificationContext } from "../../context/NotificationContext";
import { useAuthStore } from "../../store/authStore";
import {
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  sealNotificationQueries,
} from "../../services/notificationService";
import {
  normalizeNotification,
  parseRealtimeUnreadCount,
} from "../../utils/notificationUtils";

const REALTIME_URL = import.meta.env.VITE_NEON_REALTIME_URL?.trim() || "";
const POLLING_INTERVAL_MS = 30000;
const RECENT_LIMIT = 15;

function RealtimeNotificationBridge({
  sealedNotifications,
  sealedUnreadCount,
  refreshNotificationsQuery,
  refreshUnreadCountQuery,
  onLiveNotifications,
  onLiveUnreadCount,
  onStatusChange,
}) {
  const notificationsLive = useLiveQuery(sealedNotifications, {
    refreshQuery: refreshNotificationsQuery,
  });

  const unreadCountLive = useLiveQuery(sealedUnreadCount, {
    refreshQuery: refreshUnreadCountQuery,
  });

  useEffect(() => {
    if (
      notificationsLive.status === "live" &&
      Array.isArray(notificationsLive.data)
    ) {
      const normalized = notificationsLive.data
        .map(normalizeNotification)
        .filter(Boolean);
      onLiveNotifications(normalized);
    }
  }, [notificationsLive.status, notificationsLive.data, onLiveNotifications]);

  useEffect(() => {
    if (
      unreadCountLive.status === "live" &&
      Array.isArray(unreadCountLive.data)
    ) {
      onLiveUnreadCount(parseRealtimeUnreadCount(unreadCountLive.data));
    }
  }, [unreadCountLive.status, unreadCountLive.data, onLiveUnreadCount]);

  useEffect(() => {
    if (
      notificationsLive.status === "error" ||
      unreadCountLive.status === "error"
    ) {
      onStatusChange("error");
      return;
    }

    if (
      notificationsLive.status === "live" &&
      unreadCountLive.status === "live"
    ) {
      onStatusChange("live");
      return;
    }

    onStatusChange("connecting");
  }, [notificationsLive.status, unreadCountLive.status, onStatusChange]);

  return null;
}

export default function NotificationProvider({ children }) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [realtimeClient, setRealtimeClient] = useState(null);
  const [sealedQueries, setSealedQueries] = useState({
    notifications: null,
    unreadCount: null,
  });
  const [realtimeStatus, setRealtimeStatus] = useState("idle");

  const sealPromiseRef = useRef(null);
  const isActiveUser = Boolean(isAuthenticated && user?.id && !isInitializing);

  const fetchRestState = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      const [listRes, count] = await Promise.all([
        getNotifications({ page: 1, limit: RECENT_LIMIT }),
        getUnreadCount(),
      ]);

      const normalized = (listRes.notifications || [])
        .map(normalizeNotification)
        .filter(Boolean);

      setNotifications(normalized);
      setUnreadCount(count);
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.message || "Unable to load notifications."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  // Single-flight seal fetcher shared between initial seal and SDK renewals
  const requestSealedCapabilities = useCallback(async () => {
    if (sealPromiseRef.current) {
      return sealPromiseRef.current;
    }

    const promise = sealNotificationQueries().finally(() => {
      sealPromiseRef.current = null;
    });

    sealPromiseRef.current = promise;
    return promise;
  }, []);

  const refreshNotificationsQuery = useCallback(async () => {
    const sealed = await requestSealedCapabilities();
    if (!sealed?.notifications) {
      throw new Error("Missing sealed notifications query");
    }
    return sealed.notifications;
  }, [requestSealedCapabilities]);

  const refreshUnreadCountQuery = useCallback(async () => {
    const sealed = await requestSealedCapabilities();
    if (!sealed?.unreadCount) {
      throw new Error("Missing sealed unread-count query");
    }
    return sealed.unreadCount;
  }, [requestSealedCapabilities]);

  // Initialize REST history + Neon Realtime client & sealed capabilities for authenticated user
  useEffect(() => {
    if (!isActiveUser) {
      return;
    }

    let cancelled = false;
    let clientInstance = null;

    const init = async () => {
      await fetchRestState({ silent: false });
      if (cancelled) return;

      if (!REALTIME_URL) {
        setRealtimeStatus("fallback");
        return;
      }

      try {
        setRealtimeStatus("connecting");

        const sealed = await requestSealedCapabilities();
        if (cancelled) return;

        if (!sealed?.notifications || !sealed?.unreadCount) {
          setRealtimeStatus("fallback");
          return;
        }

        clientInstance = createRealtimeClient({
          url: REALTIME_URL,
          logLevel: "error",
        });

        setRealtimeClient(clientInstance);
        setSealedQueries({
          notifications: sealed.notifications,
          unreadCount: sealed.unreadCount,
        });
      } catch {
        if (!cancelled) {
          setRealtimeStatus("fallback");
        }
      }
    };

    init();

    return () => {
      cancelled = true;
      sealPromiseRef.current = null;
      if (clientInstance) {
        clientInstance.close();
      }
      setRealtimeClient(null);
      setSealedQueries({ notifications: null, unreadCount: null });
      setRealtimeStatus("idle");
    };
  }, [isActiveUser, user?.id, fetchRestState, requestSealedCapabilities]);

  // Polling fallback when Realtime is unavailable or in error state
  useEffect(() => {
    if (!isActiveUser) return;
    if (realtimeStatus !== "fallback" && realtimeStatus !== "error") return;

    const intervalId = setInterval(() => {
      fetchRestState({ silent: true });
    }, POLLING_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [isActiveUser, realtimeStatus, fetchRestState]);

  const handleLiveNotifications = useCallback((rows) => {
    setNotifications(rows);
    setError(null);
    setLoading(false);
  }, []);

  const handleLiveUnreadCount = useCallback((count) => {
    setUnreadCount(count);
  }, []);

  const markAsRead = useCallback(
    async (notificationId) => {
      if (!notificationId) return;

      const target = notifications.find((item) => item.id === notificationId);
      const wasUnread = Boolean(target && !target.isRead);

      if (target) {
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notificationId
              ? { ...item, isRead: true, readAt: item.readAt || new Date().toISOString() }
              : item
          )
        );
      }
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      try {
        await markNotificationAsRead(notificationId);
        // Keep unread count authoritative via REST if Realtime is not live
        if (realtimeStatus !== "live") {
          const count = await getUnreadCount();
          setUnreadCount(count);
        }
      } catch (err) {
        // Revert optimistic update on failure
        if (target) {
          setNotifications((prev) =>
            prev.map((item) => (item.id === notificationId ? target : item))
          );
        }
        if (wasUnread) {
          setUnreadCount((prev) => prev + 1);
        }
        throw err;
      }
    },
    [notifications, realtimeStatus]
  );

  const markAllAsRead = useCallback(async () => {
    const previousNotifications = notifications;
    const previousUnreadCount = unreadCount;
    const nowIso = new Date().toISOString();

    setNotifications((prev) =>
      prev.map((item) =>
        item.isRead ? item : { ...item, isRead: true, readAt: item.readAt || nowIso }
      )
    );
    setUnreadCount(0);

    try {
      await markAllNotificationsAsRead();
      if (realtimeStatus !== "live") {
        await fetchRestState({ silent: true });
      }
    } catch (err) {
      setNotifications(previousNotifications);
      setUnreadCount(previousUnreadCount);
      throw err;
    }
  }, [notifications, unreadCount, realtimeStatus, fetchRestState]);

  const removeNotification = useCallback(
    async (notificationId) => {
      if (!notificationId) return;

      const previousNotifications = notifications;
      const target = notifications.find((item) => item.id === notificationId);
      const wasUnread = Boolean(target && !target.isRead);

      setNotifications((prev) =>
        prev.filter((item) => item.id !== notificationId)
      );
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      try {
        await deleteNotification(notificationId);
        if (realtimeStatus !== "live") {
          const count = await getUnreadCount();
          setUnreadCount(count);
        }
      } catch (err) {
        setNotifications(previousNotifications);
        if (wasUnread) {
          setUnreadCount((prev) => prev + 1);
        }
        throw err;
      }
    },
    [notifications, realtimeStatus]
  );

  const refreshNotifications = useCallback(
    () => fetchRestState({ silent: false }),
    [fetchRestState]
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      realtimeStatus,
      refreshNotifications,
      markAsRead,
      markAllAsRead,
      removeNotification,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      realtimeStatus,
      refreshNotifications,
      markAsRead,
      markAllAsRead,
      removeNotification,
    ]
  );

  const canSubscribeRealtime = Boolean(
    isActiveUser &&
      realtimeClient &&
      sealedQueries.notifications &&
      sealedQueries.unreadCount
  );

  return (
    <NotificationContext.Provider value={value}>
      {canSubscribeRealtime && (
        <RealtimeProvider client={realtimeClient}>
          <RealtimeNotificationBridge
            sealedNotifications={sealedQueries.notifications}
            sealedUnreadCount={sealedQueries.unreadCount}
            refreshNotificationsQuery={refreshNotificationsQuery}
            refreshUnreadCountQuery={refreshUnreadCountQuery}
            onLiveNotifications={handleLiveNotifications}
            onLiveUnreadCount={handleLiveUnreadCount}
            onStatusChange={setRealtimeStatus}
          />
        </RealtimeProvider>
      )}
      {children}
    </NotificationContext.Provider>
  );
}
