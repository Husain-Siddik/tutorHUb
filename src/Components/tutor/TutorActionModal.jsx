import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export default function TutorActionModal({
  booking,
  actionType, // "REJECT" | "COMPLETE" | "CANCEL"
  cancellationReason,
  setCancellationReason,
  onSubmit,
  onClose,
  submitting = false,
  error,
}) {
  if (!booking || !actionType) return null;

  const isReject = actionType === "REJECT";
  const isComplete = actionType === "COMPLETE";
  const isCancel = actionType === "CANCEL";

  const getTitle = () => {
    if (isReject) return "Decline Session Request";
    if (isComplete) return "Mark Session Completed";
    return "Cancel Confirmed Session";
  };

  const getButtonText = () => {
    if (isReject) return submitting ? "Declining..." : "Confirm Decline";
    if (isComplete) return submitting ? "Completing..." : "Confirm Completion";
    return submitting ? "Cancelling..." : "Confirm Cancellation";
  };

  const getButtonClass = () => {
    if (isReject) return "btn-error";
    if (isComplete) return "btn-info text-info-content";
    return "btn-error";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-base-200 pb-3">
          <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
            {isComplete ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-warning" />
            )}{" "}
            {getTitle()}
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

        <p className="mt-3 text-xs sm:text-sm text-base-content/75 leading-relaxed">
          {isReject &&
            `Are you sure you want to decline this booking request from ${booking.student?.name || "Student"}? All held coins will be released back to the student.`}
          {isComplete &&
            `Marking this session completed will immediately release ${booking.totalCoins} coins from escrow directly into your available earnings.`}
          {isCancel &&
            `Cancelling this confirmed session will return held coins to ${booking.student?.name || "the student"}. Please provide a reason.`}
        </p>

        {error && (
          <div className="mt-3 alert alert-error text-xs rounded-xl">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          {isCancel && (
            <div className="form-control">
              <label className="label py-1" htmlFor="tutor-cancel-reason">
                <span className="label-text text-xs font-semibold text-base-content">
                  Cancellation Reason <span className="text-error">*</span>
                </span>
              </label>
              <textarea
                id="tutor-cancel-reason"
                rows={3}
                placeholder="Reason for cancellation (3–500 chars)..."
                className="textarea textarea-bordered w-full rounded-xl text-xs leading-relaxed"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                required
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-base-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn btn-ghost btn-sm rounded-xl font-semibold"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`btn btn-sm rounded-xl font-bold ${getButtonClass()}`}
            >
              {getButtonText()}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
