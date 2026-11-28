import { useState, useEffect } from "react";
import { Link } from "react-router";
import { RotateCcw, CalendarDays } from "lucide-react";
import api from "../../services/api";
import BookingStatusBadge from "../../Components/portal/BookingStatusBadge";
import Pagination from "../../Components/portal/Pagination";
import BookingCancelModal from "../../Components/student/BookingCancelModal";
import BookingDetailsModal from "../../Components/student/BookingDetailsModal";

export default function StudentBookings() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal states
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchBookings = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 10,
          sortBy: "startsAt",
          sortOrder: "desc",
        };
        if (statusFilter) {
          params.status = statusFilter;
        }

        const res = await api.get("/bookings/student", { params });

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
              "Failed to load bookings. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      isMounted = false;
    };
  }, [statusFilter, page, refreshKey]);

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancellingBooking) return;

    if (
      !cancellationReason.trim() ||
      cancellationReason.trim().length < 3 ||
      cancellationReason.trim().length > 500
    ) {
      setCancelError("Reason must be between 3 and 500 characters.");
      return;
    }

    try {
      setCancelSubmitting(true);
      setCancelError(null);

      await api.patch(`/bookings/${cancellingBooking.id}/cancel`, {
        cancellationReason: cancellationReason.trim(),
      });

      // Close modal and refresh list
      setCancellingBooking(null);
      setCancellationReason("");
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCancelError(
        err.response?.data?.message || "Failed to cancel booking."
      );
    } finally {
      setCancelSubmitting(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                My Booking Requests
              </h1>
              <span className="badge badge-primary badge-sm font-semibold">
                Sessions
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-base-content/70">
              Track session statuses, access meeting rooms, or manage reservations.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              to="/student/tutors"
              className="btn btn-primary btn-sm font-bold rounded-xl shadow-xs"
            >
              + Book New Session
            </Link>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setRefreshKey((k) => k + 1);
              }}
              className="btn btn-outline btn-sm font-semibold rounded-xl gap-1.5"
              disabled={loading}
            >
              <RotateCcw className="h-4 w-4" /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-base-200 pb-3">
        {[
          { label: "All Bookings", val: "" },
          { label: "Pending", val: "PENDING" },
          { label: "Accepted", val: "ACCEPTED" },
          { label: "Completed", val: "COMPLETED" },
          { label: "Cancelled", val: "CANCELLED" },
          { label: "Rejected", val: "REJECTED" },
          { label: "Expired", val: "EXPIRED" },
        ].map((tab) => (
          <button
            key={tab.val}
            type="button"
            onClick={() => {
              setLoading(true);
              setPage(1);
              setStatusFilter(tab.val);
            }}
            className={`btn btn-xs sm:btn-sm font-semibold rounded-xl transition ${
              statusFilter === tab.val
                ? "btn-primary shadow-xs"
                : "btn-ghost text-base-content/75 hover:bg-base-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error alert */}
      {error && (
        <div className="alert alert-error rounded-2xl shadow-xs text-xs sm:text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-xs btn-outline font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Bookings Table Card */}
      <div className="rounded-2xl border border-base-300 bg-base-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton h-10 w-10 rounded-full shrink-0" />
                <div className="skeleton h-5 flex-1" />
                <div className="skeleton h-5 w-24" />
                <div className="skeleton h-8 w-20" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-base-200 text-base-content/40">
              <CalendarDays className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 text-base font-bold text-base-content">
              No Bookings Found
            </h3>
            <p className="mt-1 text-xs text-base-content/60">
              {statusFilter
                ? `You have no ${statusFilter.toLowerCase()} bookings.`
                : "You have not made any booking requests yet."}
            </p>
            <div className="mt-4">
              <Link to="/student/tutors" className="btn btn-primary btn-sm font-bold rounded-xl">
                Explore Available Tutors
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="table table-sm sm:table-md w-full">
                <thead>
                  <tr className="border-b border-base-200 bg-base-200/40 text-[11px] font-bold uppercase text-base-content/60 tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Tutor</th>
                    <th className="py-3.5 px-4">Subject</th>
                    <th className="py-3.5 px-4">Scheduled Time</th>
                    <th className="py-3.5 px-4">Duration</th>
                    <th className="py-3.5 px-4">Coins</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200 text-sm">
                  {bookings.map((booking) => {
                    const tutor = booking.tutor || {};
                    const isAccepted = booking.status === "ACCEPTED";
                    const canCancel =
                      booking.status === "PENDING" || booking.status === "ACCEPTED";

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-base-200/30 transition-colors"
                      >
                        {/* Tutor */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            {tutor.profileImage ? (
                              <img
                                src={tutor.profileImage}
                                alt={tutor.name}
                                className="h-8 w-8 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="avatar placeholder shrink-0">
                                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-xs">
                                  {tutor.name ? tutor.name[0].toUpperCase() : "T"}
                                </div>
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-xs text-base-content truncate">
                                {tutor.name || "Instructor"}
                              </p>
                              <p className="text-[11px] text-base-content/60 truncate">
                                {tutor.email || ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Subject */}
                        <td className="py-3.5 px-4 font-semibold text-xs text-base-content">
                          {booking.subject?.name || "General"}
                        </td>

                        {/* Scheduled Time */}
                        <td className="py-3.5 px-4 text-xs text-base-content/75 whitespace-nowrap">
                          {formatDate(booking.startsAt)}
                        </td>

                        {/* Duration */}
                        <td className="py-3.5 px-4 text-xs text-base-content/70 whitespace-nowrap">
                          {booking.durationMinutes} mins
                        </td>

                        {/* Total Coins */}
                        <td className="py-3.5 px-4 font-bold text-primary text-xs whitespace-nowrap">
                          {booking.totalCoins} coins
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <BookingStatusBadge status={booking.status} />
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {isAccepted && booking.meetingUrl && (
                              <a
                                href={booking.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-xs btn-primary font-bold rounded-lg gap-1"
                              >
                                Join <span>↗</span>
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedBooking(booking)}
                              className="btn btn-xs btn-ghost rounded-lg font-semibold"
                            >
                              Details
                            </button>

                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCancellingBooking(booking);
                                  setCancellationReason("");
                                  setCancelError(null);
                                }}
                                className="btn btn-xs btn-error btn-outline rounded-lg font-semibold"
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

            {/* Pagination Component */}
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(p) => setPage(p)}
              label="bookings"
            />
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      <BookingCancelModal
        booking={cancellingBooking}
        cancellationReason={cancellationReason}
        setCancellationReason={setCancellationReason}
        onSubmit={handleCancelSubmit}
        onClose={() => setCancellingBooking(null)}
        submitting={cancelSubmitting}
        error={cancelError}
      />

      {/* Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        formatDate={formatDate}
      />
    </div>
  );
}
