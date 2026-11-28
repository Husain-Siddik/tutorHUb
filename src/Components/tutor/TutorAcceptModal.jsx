import { CheckCircle2, X } from "lucide-react";

export default function TutorAcceptModal({
  booking,
  meetingUrlInput,
  setMeetingUrlInput,
  onSubmit,
  onClose,
  submitting = false,
  error,
}) {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-200 pb-3">
          <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success" /> Accept Session Request
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn btn-ghost btn-sm btn-circle"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs sm:text-sm text-base-content/70 leading-relaxed">
          Accepting confirms this booking with <span className="font-bold text-base-content">{booking.student?.name || "Student"}</span>. Please provide a meeting URL (e.g. Google Meet, Zoom) for the session.
        </p>

        {error && (
          <div className="mt-3 alert alert-error text-xs rounded-xl">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="form-control">
            <label className="label py-1" htmlFor="meeting-url">
              <span className="label-text text-xs font-semibold text-base-content">
                Meeting URL (optional, can be updated later)
              </span>
            </label>
            <input
              id="meeting-url"
              type="url"
              placeholder="https://meet.google.com/xyz-abcd-efg"
              className="input input-bordered input-sm w-full rounded-xl"
              value={meetingUrlInput}
              onChange={(e) => setMeetingUrlInput(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-base-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn btn-ghost btn-sm rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-success btn-sm rounded-xl font-bold text-success-content"
            >
              {submitting ? "Accepting..." : "Confirm Acceptance"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
