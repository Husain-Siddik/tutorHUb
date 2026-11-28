import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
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
import { useNotifications } from "../../hooks/useNotifications";
import {
  formatRelativeTime,
  getNotificationRoute,
  getNotificationsPagePath,
} from "../../utils/notificationUtils";

const MAX_DROPDOWN_ITEMS = 8;

export default function NotificationBell({ role }) {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    realtimeStatus,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const [open, setOpen] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const recentNotifications = notifications.slice(0, MAX_DROPDOWN_ITEMS);
  const notificationsPagePath = getNotificationsPagePath(role);
  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  const handleToggle = () => {
    setActionError(null);
    setOpen((prev) => !prev);
  };

  const handleItemClick = async (item) => {
    setActionError(null);
    if (!item.isRead) {
      try {
        await markAsRead(item.id);
      } catch (err) {
        setActionError(
          err.response?.data?.message || "Failed to mark notification as read."
        );
      }
    }

    const targetRoute = getNotificationRoute(item, role);
    setOpen(false);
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
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to delete notification."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setActionError(null);
    setMarkingAll(true);
    try {
      await markAllAsRead();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to mark all as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className="btn btn-ghost btn-square btn-sm relative"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="true"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="badge badge-primary badge-xs absolute -right-0.5 -top-0.5 min-w-[1.1rem] px-1 font-bold leading-none">
            {badgeText}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications panel"
          className="fixed inset-x-3 top-16 z-50 rounded-xl border border-base-300 bg-base-100 shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-base-content">
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="badge badge-neutral badge-xs font-semibold">
                  {unreadCount} new
                </span>
              )}
              {realtimeStatus === "live" && (
                <span
                  className="inline-block h-2 w-2 rounded-full bg-success"
                  title="Live updates connected"
                  aria-label="Live updates connected"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || markingAll}
              className="btn btn-ghost btn-xs gap-1 text-xs font-semibold"
              title="Mark all as read"
            >
              {markingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" />
              )}
              <span>Mark all read</span>
            </button>
          </div>

          {/* Action error banner */}
          {actionError && (
            <div className="flex items-center gap-2 border-b border-base-300 bg-error/10 px-4 py-2 text-xs text-error">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1">{actionError}</span>
            </div>
          )}

          {/* Body */}
          <div className="max-h-96 overflow-y-auto divide-y divide-base-200">
            {loading && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-base-content/60">
                <Loader2 className="h-5 w-5 animate-spin" />
                <p className="text-xs font-medium">Loading notifications...</p>
              </div>
            ) : error && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-4 py-8 text-center">
                <AlertCircle className="h-6 w-6 text-error" />
                <p className="text-xs text-base-content/75">{error}</p>
                <button
                  type="button"
                  onClick={refreshNotifications}
                  className="btn btn-outline btn-xs gap-1.5"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center text-base-content/60">
                <BellOff className="h-6 w-6 text-base-content/40" />
                <p className="text-sm font-semibold text-base-content/80">
                  No notifications yet
                </p>
                <p className="text-xs text-base-content/55">
                  Updates about your bookings, reviews, and wallet will appear here.
                </p>
              </div>
            ) : (
              recentNotifications.map((item) => {
                const isBusy = busyId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`group flex items-start gap-3 px-4 py-3 transition-colors ${
                      item.isRead
                        ? "bg-base-100 hover:bg-base-200/40"
                        : "bg-base-200/70 hover:bg-base-200"
                    }`}
                  >
                    {/* Unread dot */}
                    <div className="mt-1.5 shrink-0">
                      <span
                        className={`block h-2 w-2 rounded-full ${
                          item.isRead ? "bg-transparent" : "bg-primary"
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    {/* Clickable content */}
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className="min-w-0 flex-1 text-left focus:outline-none focus-visible:underline"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p
                          className={`truncate text-sm ${
                            item.isRead
                              ? "font-medium text-base-content/80"
                              : "font-semibold text-base-content"
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-base-content/50">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      {item.body && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-base-content/70">
                          {item.body}
                        </p>
                      )}
                    </button>

                    {/* Row actions */}
                    <div className="flex shrink-0 items-center gap-1">
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkOneRead(e, item.id)}
                          disabled={isBusy}
                          className="btn btn-ghost btn-square btn-xs text-base-content/60 hover:text-primary"
                          title="Mark as read"
                          aria-label={`Mark "${item.title}" as read`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, item.id)}
                        disabled={isBusy}
                        className="btn btn-ghost btn-square btn-xs text-base-content/50 hover:text-error"
                        title="Delete notification"
                        aria-label={`Delete "${item.title}"`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-base-300 px-4 py-2.5">
            <Link
              to={notificationsPagePath}
              onClick={() => setOpen(false)}
              className="btn btn-ghost btn-sm w-full text-xs font-semibold"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
