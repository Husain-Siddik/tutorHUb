import { ClipboardList, X } from "lucide-react";
import BookingStatusBadge from "../portal/BookingStatusBadge";

export default function BookingDetailsModal({ booking, onClose, formatDate }) {
  if (!booking) return null;

  const tutor = booking.tutor || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-200 pb-3">
          <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" /> Session Booking Details
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs sm:text-sm">
          {/* Header Info */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-base-200/50">
            <div>
              <span className="text-[11px] font-semibold text-base-content/60 uppercase">
                Status
              </span>
              <div className="mt-1">
                <BookingStatusBadge status={booking.status} />
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-semibold text-base-content/60 uppercase">
                Escrow Total
              </span>
              <p className="text-base font-extrabold text-primary mt-0.5">
                {booking.totalCoins} coins
              </p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-base-200">
              <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                Subject
              </span>
              <p className="font-bold text-base-content mt-0.5">
                {booking.subject?.name || "General"}
              </p>
            </div>
            <div className="p-3 rounded-xl border border-base-200">
              <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                Instructor
              </span>
              <p className="font-bold text-base-content mt-0.5 truncate">
                {tutor.name || "Instructor"}
              </p>
              <p className="text-[11px] text-base-content/60 truncate">
                {tutor.email || ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-base-200">
              <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                Scheduled Start
              </span>
              <p className="font-semibold text-base-content mt-0.5">
                {formatDate(booking.startsAt)}
              </p>
            </div>
            <div className="p-3 rounded-xl border border-base-200">
              <span className="text-[11px] text-base-content/60 uppercase font-semibold">
                Duration
              </span>
              <p className="font-semibold text-base-content mt-0.5">
                {booking.durationMinutes} Minutes
              </p>
            </div>
          </div>

          {/* Meeting Link (if accepted) */}
          {booking.status === "ACCEPTED" && booking.meetingUrl && (
            <div className="p-4 rounded-xl border border-success/30 bg-success/5">
              <span className="text-[11px] text-success font-bold uppercase">
                Confirmed Meeting Room
              </span>
              <div className="mt-1 flex items-center justify-between gap-3">
                <span className="text-xs truncate font-mono text-base-content/80">
                  {booking.meetingUrl}
                </span>
                <a
                  href={booking.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-xs btn-primary font-bold rounded-lg shrink-0 gap-1"
                >
                  Join <span>↗</span>
                </a>
              </div>
            </div>
          )}

          {/* Cancellation or rejection notes */}
          {booking.cancellationReason && (
            <div className="p-3.5 rounded-xl border border-error/20 bg-error/5 text-xs text-error">
              <span className="font-bold block">Cancellation Note:</span>
              <p className="mt-1">{booking.cancellationReason}</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end pt-3 border-t border-base-200">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-ghost rounded-xl font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
