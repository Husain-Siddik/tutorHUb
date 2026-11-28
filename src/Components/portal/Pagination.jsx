export default function Pagination({
  page = 1,
  totalPages = 1,
  total,
  onPageChange,
  label = "items",
}) {
  if (totalPages <= 1 && (total === undefined || total === 0)) {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-base-200 px-4 py-3 sm:px-6">
      <div className="text-xs text-base-content/60">
        Page <span className="font-bold text-base-content">{page}</span> of{" "}
        <span className="font-bold text-base-content">{totalPages}</span>
        {total !== undefined && (
          <span>
            {" "}
            • <span className="font-semibold">{total}</span> total {label}
          </span>
        )}
      </div>

      <div className="join">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="btn btn-sm join-item font-semibold"
          aria-label="Previous page"
        >
          « Prev
        </button>

        <button
          type="button"
          className="btn btn-sm join-item btn-ghost pointer-events-none font-bold"
        >
          {page}
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="btn btn-sm join-item font-semibold"
          aria-label="Next page"
        >
          Next »
        </button>
      </div>
    </div>
  );
}
