import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  AlertCircle,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useNotifications } from "../../hooks/useNotifications";
import { getNotifications } from "../../services/notificationService";
import {
  formatRelativeTime,
  getNotificationRoute,
  normalizeNotification,
} from "../../utils/notificationUtils";
import Pagination from "../../Components/portal/Pagination";

const PAGE_LIMIT = 15;

export default function NotificationsPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role || "STUDENT";
  const navigate = useNavigate();

  const {
    unreadCount,
    realtimeStatus,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const [filter, setFilter] = useState("all"); // "all" | "unread"
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const [refreshTick, setRefreshTick] = useState(0);

  const fetchNotificationsPage = useCallback(async ({ silent = false } = {}) => {
    try {
      const params = {
        page,
        limit: PAGE_LIMIT,
      };
      if (filter === "unread") {
        params.read = false;
      }

      const res = await getNotifications(params);
      const normalized = (res.notifications || [])
        .map(normalizeNotification)
        .filter(Boolean);

      const pag = res.pagination || {};
      setItems(normalized);
      setPagination({
        page: pag.page || page,
        limit: pag.limit || PAGE_LIMIT,
        total: pag.total ?? normalized.length,
        totalPages: pag.totalPages || 1,
      });
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.message ||
            "Failed to load notifications. Please try again."
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [page, filter]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (cancelled) return;
      await fetchNotificationsPage({ silent: false });
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [fetchNotificationsPage, refreshTick]);

  // Refresh page 1 automatically when unreadCount changes via Realtime
  useEffect(() => {
    if (page !== 1 || realtimeStatus !== "live") return;
    let cancelled = false;
    const syncLatest = async () => {
      if (cancelled) return;
      await fetchNotificationsPage({ silent: true });
    };
    syncLatest();
    return () => {
      cancelled = true;
    };
  }, [unreadCount, page, realtimeStatus, fetchNotificationsPage]);

  const handleManualRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  };

  const handleFilterChange = (nextFilter) => {
    setLoading(true);
    setError(null);
    setFilter(nextFilter);
    setPage(1);
  };

  const handleItemClick = async (item) => {
    setActionError(null);
    if (!item.isRead) {
      try {
        await markAsRead(item.id);
        setItems((prev) =>
          filter === "unread"
            ? prev.filter((n) => n.id !== item.id)
            : prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
      } catch (err) {
        setActionError(
          err.response?.data?.message || "Failed to mark notification as read."
        );
      }
    }

    const targetRoute = getNotificationRoute(item, role);
    if (targetRoute) {
      navigate(targetRoute, {
        state: item.data ? { notificationData: item.data } : undefined,
      });
    }
  };

  const handleMarkOneRead = async (event, itemId) => {
    event.stopPropagation();
    setActionError(null);
    setBusyId(itemId);
    try {
      await markAsRead(itemId);
      setItems((prev) =>
        filter === "unread"
          ? prev.filter((n) => n.id !== itemId)
          : prev.map((n) => (n.id === itemId ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to mark notification as read."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (event, itemId) => {
    event.stopPropagation();
    setActionError(null);
    setBusyId(itemId);
    try {
      await removeNotification(itemId);
      setItems((prev) => prev.filter((n) => n.id !== itemId));
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to delete notification."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAll = async () => {
    if (unreadCount === 0 || markingAll) return;
    setActionError(null);
    setMarkingAll(true);
    try {
      await markAllAsRead();
      if (filter === "unread") {
        setItems([]);
      } else {
        setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to mark all as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-base-content">
            <Bell className="h-6 w-6 text-primary" />
            <span>Notifications</span>
          </h1>
          <p className="mt-1 text-sm text-base-content/65">
            Stay up to date with your bookings, reviews, and wallet activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="btn btn-outline btn-sm gap-1.5"
          >
            <RotateCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleMarkAll}
            disabled={unreadCount === 0 || markingAll}
            className="btn btn-primary btn-sm gap-1.5"
          >
            {markingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4" />
            )}
            <span>Mark all as read</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-base-300 pb-3">
        <div role="tablist" className="tabs tabs-boxed bg-base-200 p-1">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => handleFilterChange("all")}
            className={`tab tab-sm font-semibold ${
              filter === "all" ? "tab-active" : ""
            }`}
          >
            All
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unread"}
            onClick={() => handleFilterChange("unread")}
            className={`tab tab-sm font-semibold ${
              filter === "unread" ? "tab-active" : ""
            }`}
          >
            Unread {unreadCount > 0 ? `(${unreadCount})` : ""}
          </button>
        </div>

        <span className="text-xs text-base-content/55">
          {realtimeStatus === "live" ? "Live updates active" : "Auto-syncing"}
        </span>
      </div>

      {/* Action error */}
      {actionError && (
        <div role="alert" className="alert alert-error text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Card */}
      <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-base-content/60">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="text-sm font-medium">Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-error" />
            <p className="text-sm text-base-content/80">{error}</p>
            <button
              type="button"
              onClick={handleManualRefresh}
              className="btn btn-outline btn-sm gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center text-base-content/60">
            <BellOff className="h-8 w-8 text-base-content/40" />
            <p className="text-base font-semibold text-base-content/80">
              {filter === "unread"
                ? "You have no unread notifications"
                : "No notifications yet"}
            </p>
            <p className="text-sm text-base-content/55">
              {filter === "unread"
                ? "Switch to All to view your previous notifications."
                : "New activity will appear here automatically."}
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-base-200">
              {items.map((item) => {
                const isBusy = busyId === item.id;
                return (
                  <li
                    key={item.id}
                    className={`flex items-start gap-3 px-4 py-4 sm:px-6 transition-colors ${
                      item.isRead
                        ? "bg-base-100 hover:bg-base-200/40"
                        : "bg-base-200/60 hover:bg-base-200"
                    }`}
                  >
                    <div className="mt-2 shrink-0">
                      <span
                        className={`block h-2.5 w-2.5 rounded-full ${
                          item.isRead ? "bg-transparent" : "bg-primary"
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className="min-w-0 flex-1 text-left focus:outline-none focus-visible:underline"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p
                          className={`text-sm sm:text-base ${
                            item.isRead
                              ? "font-medium text-base-content/80"
                              : "font-semibold text-base-content"
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="text-xs text-base-content/50">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      {item.body && (
                        <p className="mt-1 text-xs sm:text-sm text-base-content/70">
                          {item.body}
                        </p>
                      )}
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkOneRead(e, item.id)}
                          disabled={isBusy}
                          className="btn btn-ghost btn-square btn-xs sm:btn-sm text-base-content/60 hover:text-primary"
                          title="Mark as read"
                          aria-label={`Mark "${item.title}" as read`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, item.id)}
                        disabled={isBusy}
                        className="btn btn-ghost btn-square btn-xs sm:btn-sm text-base-content/50 hover:text-error"
                        title="Delete notification"
                        aria-label={`Delete "${item.title}"`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={handlePageChange}
              label="notifications"
            />
          </>
        )}
      </div>
    </div>
  );
}
