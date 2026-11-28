export default function BookingStatusBadge({ status }) {
  switch (status) {
    case "ACCEPTED":
      return (
        <span className="badge badge-success badge-sm font-semibold gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-success-content" />
          Accepted
        </span>
      );
    case "PENDING":
      return (
        <span className="badge badge-warning badge-sm font-semibold gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-warning-content animate-pulse" />
          Pending
        </span>
      );
    case "COMPLETED":
      return (
        <span className="badge badge-info badge-sm font-semibold gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-info-content" />
          Completed
        </span>
      );
    case "CANCELLED":
      return (
        <span className="badge badge-error badge-sm font-semibold gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-error-content" />
          Cancelled
        </span>
      );
    case "REJECTED":
      return (
        <span className="badge badge-ghost badge-sm font-semibold text-base-content/60">
          Rejected
        </span>
      );
    case "EXPIRED":
      return (
        <span className="badge badge-neutral badge-sm font-semibold text-neutral-content/70">
          Expired
        </span>
      );
    default:
      return (
        <span className="badge badge-ghost badge-sm font-semibold">
          {status || "Unknown"}
        </span>
      );
  }
}
