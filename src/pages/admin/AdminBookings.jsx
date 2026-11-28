import { useState, useEffect } from "react";
import { CalendarDays, X } from "lucide-react";
import api from "../../services/api";

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    status: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal States
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  // Admin Cancel Modal
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  // Admin Complete Modal
  const [completingBooking, setCompletingBooking] = useState(null);
  const [completeLoading, setCompleteLoading] = useState(false);
  const [completeError, setCompleteError] = useState(null);

  // Fetch Bookings List
  useEffect(() => {
    let isMounted = true;

    const fetchAdminBookings = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 10,
        };

        if (appliedFilters.search.trim()) {
          params.search = appliedFilters.search.trim();
        }
        if (appliedFilters.status) {
          params.status = appliedFilters.status;
        }

        const res = await api.get("/admin/bookings", { params });

        if (isMounted) {
          const list = res.data?.data || [];
          const pag = res.data?.pagination || {};
          setBookings(list);
          setPagination({
            page: pag.page || page,
            limit: pag.limit || 10,
            total: pag.total ?? list.length,
            totalPages: pag.totalPages || 1,
          });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load platform bookings. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchAdminBookings();

    return () => {
      isMounted = false;
    };
  }, [appliedFilters, page, refreshKey]);

  const handleOpenBookingDetails = async (bookingId) => {
    setSelectedBookingId(bookingId);
    setDetailsLoading(true);
    setDetailsError(null);
    setBookingDetails(null);

    try {
      const res = await api.get(`/admin/bookings/${bookingId}`);
      setBookingDetails(res.data?.data || null);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || "Failed to load booking details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters({ search, status });
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatus("");
    setLoading(true);
    setPage(1);
    setAppliedFilters({ search: "", status: "" });
  };

  // Admin Cancel Submit
  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancellingBooking) return;

    const reason = cancellationReason.trim();
    if (reason.length < 3 || reason.length > 500) {
      setCancelError("Cancellation reason must be between 3 and 500 characters.");
      return;
    }

    try {
      setCancelLoading(true);
      setCancelError(null);

      await api.patch(`/bookings/${cancellingBooking.id}/cancel`, {
        cancellationReason: reason,
      });

      setCancellingBooking(null);
      setCancellationReason("");
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCancelError(
        err.response?.data?.message || "Admin cancellation failed."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  // Admin Complete Confirm
  const handleCompleteConfirm = async () => {
    if (!completingBooking) return;

    try {
      setCompleteLoading(true);
      setCompleteError(null);

      await api.patch(`/bookings/${completingBooking.id}/complete`);

      setCompletingBooking(null);
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCompleteError(
        err.response?.data?.message ||
          "Failed to complete session. Session can only be completed after its scheduled end time."
      );
    } finally {
      setCompleteLoading(false);
    }
  };

  const getStatusBadge = (bStatus) => {
    switch (bStatus) {
      case "ACCEPTED":
        return <span className="badge badge-success badge-sm font-bold">ACCEPTED</span>;
      case "PENDING":
        return <span className="badge badge-warning badge-sm font-bold">PENDING</span>;
      case "COMPLETED":
        return <span className="badge badge-info badge-sm font-bold">COMPLETED</span>;
      case "REJECTED":
        return <span className="badge badge-error badge-sm font-bold">REJECTED</span>;
      case "CANCELLED":
        return <span className="badge badge-neutral badge-sm font-bold">CANCELLED</span>;
      case "EXPIRED":
        return <span className="badge badge-ghost badge-sm font-bold">EXPIRED</span>;
      default:
        return <span className="badge badge-sm">{bStatus}</span>;
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Platform Bookings Audit
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Inspect all tutoring sessions across the platform, verify escrow
            coin movements, and perform administrator interventions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRefreshKey((k) => k + 1);
          }}
          className="btn btn-outline btn-sm gap-1.5 self-start sm:self-auto"
          disabled={loading}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh
        </button>
      </div>

      {/* Filter Form */}
      <div className="rounded-xl border border-base-300 bg-base-100 p-4 shadow-sm">
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end"
        >
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Search Participant</span>
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Student or tutor name/email..."
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Status</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="select select-bordered select-sm w-full"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm flex-1 font-bold">
              Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-ghost btn-sm"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-error text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-ghost btn-xs underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table Section */}
      <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton h-10 w-10 rounded-full shrink-0" />
                <div className="skeleton h-5 flex-1" />
                <div className="skeleton h-5 w-24" />
                <div className="skeleton h-8 w-24" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-base-content/60">
            <CalendarDays className="h-10 w-10 text-base-content/30 mx-auto" strokeWidth={1.5} />
            <h3 className="mt-2 text-base font-bold text-base-content">
              No Bookings Found
            </h3>
            <p className="mt-1 text-xs">
              No platform bookings matched the current filter parameters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm sm:table-md">
              <thead>
                <tr className="border-b border-base-300 bg-base-200/50 text-xs font-bold uppercase text-base-content/60">
                  <th>Student</th>
                  <th>Tutor</th>
                  <th>Subject</th>
                  <th>Time Window</th>
                  <th>Coins</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const student = b.student || {};
                  const tutor = b.tutor || {};
                  const isAccepted = b.status === "ACCEPTED";
                  const isPending = b.status === "PENDING";
                  const now = new Date();
                  const canComplete =
                    isAccepted && now >= new Date(b.endsAt);
                  const canCancel = isPending || isAccepted;

                  return (
                    <tr
                      key={b.id}
                      className="border-b border-base-200 hover:bg-base-200/30 transition-colors"
                    >
                      {/* Student */}
                      <td>
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-base-content truncate">
                            {student.name || "Student"}
                          </p>
                          <p className="text-[11px] text-base-content/50 truncate">
                            {student.email || ""}
                          </p>
                        </div>
                      </td>

                      {/* Tutor */}
                      <td>
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-base-content truncate">
                            {tutor.name || "Tutor"}
                          </p>
                          <p className="text-[11px] text-base-content/50 truncate">
                            {tutor.email || ""}
                          </p>
                        </div>
                      </td>

                      {/* Subject */}
                      <td>
                        <span className="badge badge-ghost badge-sm text-xs font-medium">
                          {b.subject?.name || "Subject"}
                        </span>
                      </td>

                      {/* Time */}
                      <td className="text-xs text-base-content/80 whitespace-nowrap">
                        {formatDate(b.startsAt)}
                      </td>

                      {/* Total Coins */}
                      <td>
                        <span className="font-bold text-xs text-primary">
                          {b.totalCoins} coins
                        </span>
                      </td>

                      {/* Status */}
                      <td>{getStatusBadge(b.status)}</td>

                      {/* Actions */}
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenBookingDetails(b.id)}
                            className="btn btn-ghost btn-xs font-semibold"
                          >
                            Details
                          </button>

                          {canComplete && (
                            <button
                              type="button"
                              onClick={() => {
                                setCompletingBooking(b);
                                setCompleteError(null);
                              }}
                              className="btn btn-primary btn-xs font-semibold"
                            >
                              Complete
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingBooking(b);
                                setCancellationReason("");
                                setCancelError(null);
                              }}
                              className="btn btn-outline btn-error btn-xs"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-base-300 p-4">
            <span className="text-xs text-base-content/60">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="join">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
                disabled={pagination.page <= 1}
                className="btn btn-outline btn-xs join-item"
              >
                « Prev
              </button>
              <button
                type="button"
                className="btn btn-outline btn-xs join-item pointer-events-none"
              >
                {pagination.page}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.min(pagination.totalPages, p + 1));
                }}
                disabled={pagination.page >= pagination.totalPages}
                className="btn btn-outline btn-xs join-item"
              >
                Next »
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBookingId && (
        <div className="modal modal-open">
          <div className="modal-box max-w-lg">
            <div className="flex justify-between items-center border-b border-base-300 pb-3">
              <h3 className="font-bold text-base text-base-content">
                Admin Booking Audit Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBookingId(null)}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-8 space-y-3">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-20 w-full" />
              </div>
            ) : detailsError ? (
              <div className="alert alert-error text-xs my-4">
                <span>{detailsError}</span>
              </div>
            ) : bookingDetails ? (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Booking ID:</span>
                  <span className="font-mono text-[11px]">{bookingDetails.id}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Status:</span>
                  <span>{getStatusBadge(bookingDetails.status)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Student:</span>
                  <span className="font-bold">
                    {bookingDetails.student?.name} ({bookingDetails.student?.email})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Tutor:</span>
                  <span className="font-bold">
                    {bookingDetails.tutor?.name} ({bookingDetails.tutor?.email})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Subject:</span>
                  <span className="font-semibold">{bookingDetails.subject?.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Interval:</span>
                  <span className="text-right">
                    {formatDate(bookingDetails.startsAt)} -{" "}
                    {new Date(bookingDetails.endsAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Duration & Coins:</span>
                  <span className="font-bold text-primary">
                    {bookingDetails.durationMinutes} mins · {bookingDetails.totalCoins} Coins
                  </span>
                </div>

                {bookingDetails.meetingUrl && (
                  <div className="rounded bg-base-200/60 p-2.5">
                    <span className="font-bold text-base-content block">
                      Meeting Link:
                    </span>
                    <a
                      href={bookingDetails.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-mono text-[11px] break-all block mt-0.5"
                    >
                      {bookingDetails.meetingUrl}
                    </a>
                  </div>
                )}

                {bookingDetails.cancellationReason && (
                  <div className="rounded bg-error/10 p-2.5 text-error">
                    <span className="font-bold block">Cancellation Note:</span>
                    <p className="mt-0.5">{bookingDetails.cancellationReason}</p>
                    {bookingDetails.canceller && (
                      <p className="mt-1 text-[10px] text-base-content/60">
                        Cancelled by: {bookingDetails.canceller.name} (
                        {bookingDetails.canceller.role})
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : null}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setSelectedBookingId(null)}
                className="btn btn-sm"
              >
                Close
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setSelectedBookingId(null)}
          />
        </div>
      )}

      {/* Admin Cancel Modal */}
      {cancellingBooking && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-error">
              Administrative Session Cancellation
            </h3>
            <p className="py-2 text-xs text-base-content/80">
              As an Administrator, you are cancelling session #{cancellingBooking.id.slice(0, 8)}...
              All held escrow coins ({cancellingBooking.totalCoins} Coins) will be refunded
              to the student's wallet immediately.
            </p>

            <form onSubmit={handleCancelSubmit} className="mt-3 space-y-3">
              {cancelError && (
                <div className="rounded bg-error/10 p-2 text-xs text-error">
                  {cancelError}
                </div>
              )}

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Official Cancellation Reason <span className="text-error">*</span>
                  </span>
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Administrative reason for session cancellation..."
                  required
                  rows="3"
                  className="textarea textarea-bordered textarea-sm w-full"
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={() => setCancellingBooking(null)}
                  disabled={cancelLoading}
                  className="btn btn-sm btn-ghost"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={cancelLoading}
                  className="btn btn-sm btn-error font-bold"
                >
                  {cancelLoading ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Confirm Cancellation & Refund"
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !cancelLoading && setCancellingBooking(null)}
          />
        </div>
      )}

      {/* Admin Complete Confirmation Modal */}
      {completingBooking && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-primary">
              Mark Session Complete (Admin Override)
            </h3>
            <p className="py-2 text-xs text-base-content/80">
              Confirm completion of session #{completingBooking.id.slice(0, 8)}...
              This will capture the escrow coins ({completingBooking.totalCoins} Coins)
              and transfer them directly to the tutor's available wallet balance.
            </p>

            {completeError && (
              <div className="rounded bg-error/10 p-2 text-xs text-error my-2">
                {completeError}
              </div>
            )}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setCompletingBooking(null)}
                disabled={completeLoading}
                className="btn btn-sm btn-ghost"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleCompleteConfirm}
                disabled={completeLoading}
                className="btn btn-sm btn-primary font-bold"
              >
                {completeLoading ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Confirm Completion & Payout"
                )}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !completeLoading && setCompletingBooking(null)}
          />
        </div>
      )}
    </div>
  );
}
