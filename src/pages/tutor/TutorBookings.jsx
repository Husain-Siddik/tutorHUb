import { useState, useEffect } from "react";
import { RotateCcw, Inbox, ClipboardList, X } from "lucide-react";
import api from "../../services/api";
import BookingStatusBadge from "../../Components/portal/BookingStatusBadge";
import Pagination from "../../Components/portal/Pagination";
import TutorAcceptModal from "../../Components/tutor/TutorAcceptModal";
import TutorActionModal from "../../Components/tutor/TutorActionModal";

export default function TutorBookings() {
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

  // Modals state
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Accept Modal
  const [acceptingBooking, setAcceptingBooking] = useState(null);
  const [meetingUrlInput, setMeetingUrlInput] = useState("");
  const [acceptSubmitting, setAcceptSubmitting] = useState(false);
  const [acceptError, setAcceptError] = useState(null);

  // Action Modal (Reject / Complete / Cancel)
  const [actionBooking, setActionBooking] = useState(null);
  const [actionType, setActionType] = useState(null); // "REJECT" | "COMPLETE" | "CANCEL"
  const [cancellationReason, setCancellationReason] = useState("");
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchTutorBookings = async () => {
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

        const res = await api.get("/bookings/tutor", { params });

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
              "Failed to load tutor bookings. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchTutorBookings();

    return () => {
      isMounted = false;
    };
  }, [statusFilter, page, refreshKey]);

  // Handle Accept Booking
  const handleAcceptSubmit = async (e) => {
    e.preventDefault();
    if (!acceptingBooking) return;

    try {
      setAcceptSubmitting(true);
      setAcceptError(null);

      const payload = {};
      if (meetingUrlInput.trim()) {
        payload.meetingUrl = meetingUrlInput.trim();
      }

      await api.patch(`/bookings/${acceptingBooking.id}/accept`, payload);

      setAcceptingBooking(null);
      setMeetingUrlInput("");
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setAcceptError(
        err.response?.data?.message || "Failed to accept booking."
      );
    } finally {
      setAcceptSubmitting(false);
    }
  };

  // Handle Action Submit (Reject / Complete / Cancel)
  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!actionBooking || !actionType) return;

    try {
      setActionSubmitting(true);
      setActionError(null);

      if (actionType === "REJECT") {
        await api.patch(`/bookings/${actionBooking.id}/reject`);
      } else if (actionType === "COMPLETE") {
        await api.patch(`/bookings/${actionBooking.id}/complete`);
      } else if (actionType === "CANCEL") {
        if (!cancellationReason.trim()) {
          setActionError("Please provide a cancellation reason.");
          setActionSubmitting(false);
          return;
        }
        await api.patch(`/bookings/${actionBooking.id}/cancel`, {
          cancellationReason: cancellationReason.trim(),
        });
      }

      setActionBooking(null);
      setActionType(null);
      setCancellationReason("");
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setActionError(
        err.response?.data?.message || `Failed to ${actionType.toLowerCase()} booking.`
      );
    } finally {
      setActionSubmitting(false);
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
      {/* Top Header */}
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                Session Bookings
              </h1>
              <span className="badge badge-secondary badge-sm font-semibold">
                Instructor
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-base-content/70">
              Manage student requests, deliver 1-on-1 sessions, and collect earnings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-outline btn-sm font-semibold rounded-xl self-start sm:self-auto gap-1.5"
            disabled={loading}
          >
            <RotateCcw className="h-4 w-4" /> Refresh List
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-base-200 pb-3">
        {[
          { label: "All Requests", val: "" },
          { label: "Pending Response", val: "PENDING" },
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
                ? "btn-secondary shadow-xs"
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
                <div className="skeleton h-8 w-24" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-base-200 text-base-content/40">
              <Inbox className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 text-base font-bold text-base-content">
              No Bookings Found
            </h3>
            <p className="mt-1 text-xs text-base-content/60">
              {statusFilter
                ? `You have no ${statusFilter.toLowerCase()} booking requests.`
                : "No student booking requests have been received yet."}
            </p>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="table table-sm sm:table-md w-full">
                <thead>
                  <tr className="border-b border-base-200 bg-base-200/40 text-[11px] font-bold uppercase text-base-content/60 tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Student</th>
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
                    const student = booking.student || {};
                    const isPending = booking.status === "PENDING";
                    const isAccepted = booking.status === "ACCEPTED";
                    const canComplete = isAccepted;

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-base-200/30 transition-colors"
                      >
                        {/* Student */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            {student.profileImage ? (
                              <img
                                src={student.profileImage}
                                alt={student.name}
                                className="h-8 w-8 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="avatar placeholder shrink-0">
                                <div className="h-8 w-8 rounded-full bg-secondary/10 text-secondary font-bold text-xs">
                                  {student.name ? student.name[0].toUpperCase() : "S"}
                                </div>
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-xs text-base-content truncate">
                                {student.name || "Student"}
                              </p>
                              <p className="text-[11px] text-base-content/60 truncate">
                                {student.email || ""}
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

                        {/* Coins */}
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
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAcceptingBooking(booking);
                                    setMeetingUrlInput(booking.meetingUrl || "");
                                    setAcceptError(null);
                                  }}
                                  className="btn btn-xs btn-success rounded-lg font-bold text-success-content"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActionBooking(booking);
                                    setActionType("REJECT");
                                    setActionError(null);
                                  }}
                                  className="btn btn-xs btn-error btn-outline rounded-lg font-semibold"
                                >
                                  Decline
                                </button>
                              </>
                            )}

                            {isAccepted && booking.meetingUrl && (
                              <a
                                href={booking.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-xs btn-primary font-bold rounded-lg gap-1"
                              >
                                Room <span>↗</span>
                              </a>
                            )}

                            {canComplete && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActionBooking(booking);
                                  setActionType("COMPLETE");
                                  setActionError(null);
                                }}
                                className="btn btn-xs btn-info rounded-lg font-bold text-info-content"
                              >
                                Complete
                              </button>
                            )}

                            {isAccepted && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActionBooking(booking);
                                  setActionType("CANCEL");
                                  setCancellationReason("");
                                  setActionError(null);
                                }}
                                className="btn btn-xs btn-ghost text-error rounded-lg font-semibold"
                              >
                                Cancel
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedBooking(booking)}
                              className="btn btn-xs btn-ghost rounded-lg font-semibold"
                            >
                              Details
                            </button>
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
              label="requests"
            />
          </div>
        )}
      </div>

      {/* Accept Modal */}
      <TutorAcceptModal
        booking={acceptingBooking}
        meetingUrlInput={meetingUrlInput}
        setMeetingUrlInput={setMeetingUrlInput}
        onSubmit={handleAcceptSubmit}
        onClose={() => setAcceptingBooking(null)}
        submitting={acceptSubmitting}
        error={acceptError}
      />

      {/* Action Modal (Reject / Complete / Cancel) */}
      <TutorActionModal
        booking={actionBooking}
        actionType={actionType}
        cancellationReason={cancellationReason}
        setCancellationReason={setCancellationReason}
        onSubmit={handleActionSubmit}
        onClose={() => {
          setActionBooking(null);
          setActionType(null);
        }}
        submitting={actionSubmitting}
        error={actionError}
      />

      {/* Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-base-200 pb-3">
              <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" /> Session Request Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="btn btn-ghost btn-sm btn-circle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-base-200/50">
                <div>
                  <span className="text-[11px] font-semibold text-base-content/60 uppercase">
                    Status
                  </span>
                  <div className="mt-1">
                    <BookingStatusBadge status={selectedBooking.status} />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-base-content/60 uppercase">
                    Coins
                  </span>
                  <p className="text-base font-extrabold text-primary mt-0.5">
                    {selectedBooking.totalCoins} coins
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-base-200">
                  <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                    Student
                  </span>
                  <p className="font-bold text-base-content mt-0.5 truncate">
                    {selectedBooking.student?.name || "Student"}
                  </p>
                  <p className="text-[11px] text-base-content/60 truncate">
                    {selectedBooking.student?.email || ""}
                  </p>
                </div>
                <div className="p-3 rounded-xl border border-base-200">
                  <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                    Subject
                  </span>
                  <p className="font-bold text-base-content mt-0.5">
                    {selectedBooking.subject?.name || "General"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-base-200">
                  <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                    Scheduled Start
                  </span>
                  <p className="font-semibold text-base-content mt-0.5">
                    {formatDate(selectedBooking.startsAt)}
                  </p>
                </div>
                <div className="p-3 rounded-xl border border-base-200">
                  <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                    Duration
                  </span>
                  <p className="font-semibold text-base-content mt-0.5">
                    {selectedBooking.durationMinutes} Minutes
                  </p>
                </div>
              </div>

              {selectedBooking.meetingUrl && (
                <div className="p-3.5 rounded-xl border border-success/30 bg-success/5">
                  <span className="text-[11px] text-success font-bold uppercase">
                    Meeting Room
                  </span>
                  <p className="mt-1 font-mono text-xs text-base-content/80 break-all">
                    {selectedBooking.meetingUrl}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end pt-3 border-t border-base-200">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="btn btn-sm btn-ghost rounded-xl font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
