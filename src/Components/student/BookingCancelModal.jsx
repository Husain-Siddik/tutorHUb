import { AlertTriangle, X } from "lucide-react";

export default function BookingCancelModal({
  booking,
  cancellationReason,
  setCancellationReason,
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
            <AlertTriangle className="h-5 w-5 text-warning" /> Cancel Session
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
          Cancelling will immediately release held escrow coins back to your available balance.
        </p>

        {error && (
          <div className="mt-3 alert alert-error text-xs rounded-xl">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="form-control">
            <label className="label py-1" htmlFor="cancel-reason">
              <span className="label-text text-xs font-semibold text-base-content">
                Reason for cancellation <span className="text-error">*</span>
              </span>
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              placeholder="Please provide a clear reason (3–500 characters)..."
              className="textarea textarea-bordered w-full rounded-xl text-xs leading-relaxed"
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-base-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn btn-ghost btn-sm rounded-xl font-semibold"
            >
              Keep Session
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-error btn-sm rounded-xl font-bold"
            >
              {submitting ? "Cancelling..." : "Confirm Cancellation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
