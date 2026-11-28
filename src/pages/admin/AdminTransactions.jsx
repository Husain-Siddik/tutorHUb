import { useState, useEffect } from "react";
import { Coins, X } from "lucide-react";
import api from "../../services/api";

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    type: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Single Transaction Details Modal State
  const [selectedTxId, setSelectedTxId] = useState(null);
  const [txDetails, setTxDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAdminTransactions = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 10,
        };

        if (appliedFilters.search.trim()) {
          params.search = appliedFilters.search.trim();
        }
        if (appliedFilters.type) {
          params.type = appliedFilters.type;
        }

        const res = await api.get("/admin/transactions", { params });

        if (isMounted) {
          const list = res.data?.data || [];
          const pag = res.data?.pagination || {};
          setTransactions(list);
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
              "Failed to load platform transactions. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchAdminTransactions();

    return () => {
      isMounted = false;
    };
  }, [appliedFilters, page, refreshKey]);

  const handleOpenTxDetails = async (txId) => {
    setSelectedTxId(txId);
    setDetailsLoading(true);
    setDetailsError(null);
    setTxDetails(null);

    try {
      const res = await api.get(`/admin/transactions/${txId}`);
      setTxDetails(res.data?.data || null);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || "Failed to load transaction details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters({ search, type });
  };

  const handleResetFilters = () => {
    setSearch("");
    setType("");
    setLoading(true);
    setPage(1);
    setAppliedFilters({ search: "", type: "" });
  };

  const getTypeBadge = (txType) => {
    switch (txType) {
      case "BOOKING_HOLD":
        return <span className="badge badge-warning badge-sm font-semibold">BOOKING_HOLD</span>;
      case "BOOKING_RELEASE":
        return <span className="badge badge-success badge-sm font-semibold">BOOKING_RELEASE</span>;
      case "BOOKING_CAPTURE":
        return <span className="badge badge-info badge-sm font-semibold">BOOKING_CAPTURE</span>;
      case "TUTOR_EARNING":
        return <span className="badge badge-secondary badge-sm font-semibold">TUTOR_EARNING</span>;
      case "ADMIN_CREDIT":
        return <span className="badge badge-accent badge-sm font-semibold">ADMIN_CREDIT</span>;
      case "ADMIN_DEBIT":
        return <span className="badge badge-neutral badge-sm font-semibold">ADMIN_DEBIT</span>;
      default:
        return <span className="badge badge-sm">{txType}</span>;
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
            Platform Transactions Ledger
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Complete cryptographic audit trail of all coin movements, escrow holds,
            earning releases, and platform credits.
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
              <span className="label-text text-xs font-bold">Search Account</span>
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="User name or email address..."
              className="input input-bordered input-sm w-full"
            />
          </div>

          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Transaction Type</span>
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="select select-bordered select-sm w-full"
            >
              <option value="">All Ledger Types</option>
              <option value="BOOKING_HOLD">BOOKING_HOLD (Hold in escrow)</option>
              <option value="BOOKING_RELEASE">BOOKING_RELEASE (Refund to student)</option>
              <option value="BOOKING_CAPTURE">BOOKING_CAPTURE (Capture from escrow)</option>
              <option value="TUTOR_EARNING">TUTOR_EARNING (Credit to tutor)</option>
              <option value="ADMIN_CREDIT">ADMIN_CREDIT (Platform Credit)</option>
              <option value="ADMIN_DEBIT">ADMIN_DEBIT (Platform Debit)</option>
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

      {/* Transactions Table */}
      <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-4 w-40" />
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-4 w-16" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-base-content/60">
            <Coins className="h-10 w-10 text-base-content/30 mx-auto" strokeWidth={1.5} />
            <h3 className="mt-2 text-base font-bold text-base-content">
              No Ledger Records Found
            </h3>
            <p className="mt-1 text-xs">
              No wallet transactions match the specified filter parameters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm sm:table-md">
              <thead>
                <tr className="border-b border-base-300 bg-base-200/50 text-[11px] font-bold uppercase text-base-content/60">
                  <th>User / Account</th>
                  <th>Transaction Type</th>
                  <th>Available Delta</th>
                  <th>Held Delta</th>
                  <th>Note / Context</th>
                  <th>Created At</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const user = tx.user || {};
                  const availDelta = Number(tx.availableDelta || 0);
                  const heldDelta = Number(tx.heldDelta || 0);

                  return (
                    <tr
                      key={tx.id}
                      className="border-b border-base-200 hover:bg-base-200/30 text-xs transition-colors"
                    >
                      {/* User */}
                      <td>
                        <div className="min-w-0">
                          <p className="font-bold text-base-content truncate">
                            {user.name || "User"}
                          </p>
                          <p className="text-[11px] text-base-content/50 truncate">
                            {user.email || "—"}
                          </p>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td>{getTypeBadge(tx.type)}</td>

                      {/* Available Delta */}
                      <td>
                        <span
                          className={`font-bold ${
                            availDelta > 0
                              ? "text-success"
                              : availDelta < 0
                              ? "text-error"
                              : "text-base-content/50"
                          }`}
                        >
                          {availDelta > 0 ? `+${availDelta}` : availDelta}
                        </span>
                      </td>

                      {/* Held Delta */}
                      <td>
                        <span
                          className={`font-semibold ${
                            heldDelta > 0
                              ? "text-warning"
                              : heldDelta < 0
                              ? "text-success"
                              : "text-base-content/50"
                          }`}
                        >
                          {heldDelta > 0 ? `+${heldDelta}` : heldDelta}
                        </span>
                      </td>

                      {/* Note */}
                      <td>
                        <p className="text-xs text-base-content/80 max-w-xs truncate">
                          {tx.note || "—"}
                        </p>
                      </td>

                      {/* Created At */}
                      <td className="text-base-content/60 whitespace-nowrap">
                        {formatDate(tx.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenTxDetails(tx.id)}
                          className="btn btn-ghost btn-xs font-semibold"
                        >
                          Audit
                        </button>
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

      {/* Transaction Details Modal */}
      {selectedTxId && (
        <div className="modal modal-open">
          <div className="modal-box max-w-lg">
            <div className="flex justify-between items-center border-b border-base-300 pb-3">
              <h3 className="font-bold text-base text-base-content">
                Transaction Ledger Record
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTxId(null)}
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
            ) : txDetails ? (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Transaction ID:</span>
                  <span className="font-mono text-[11px]">{txDetails.id}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Type:</span>
                  <span>{getTypeBadge(txDetails.type)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Account Holder:</span>
                  <span className="font-bold">
                    {txDetails.user?.name} ({txDetails.user?.email})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Wallet ID:</span>
                  <span className="font-mono text-[11px]">{txDetails.walletId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Available Delta:</span>
                  <span className="font-bold text-sm">
                    {Number(txDetails.availableDelta) > 0 ? `+${txDetails.availableDelta}` : txDetails.availableDelta} Coins
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Held Escrow Delta:</span>
                  <span className="font-bold text-sm text-warning">
                    {Number(txDetails.heldDelta) > 0 ? `+${txDetails.heldDelta}` : txDetails.heldDelta} Coins
                  </span>
                </div>
                {txDetails.bookingId && (
                  <div className="flex justify-between py-1 border-b border-base-200">
                    <span className="text-base-content/60">Linked Booking:</span>
                    <span className="font-mono text-[11px]">{txDetails.bookingId}</span>
                  </div>
                )}
                {txDetails.idempotencyKey && (
                  <div className="flex justify-between py-1 border-b border-base-200">
                    <span className="text-base-content/60">Idempotency Key:</span>
                    <span className="font-mono text-[10px] truncate max-w-xs">{txDetails.idempotencyKey}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-base-200">
                  <span className="text-base-content/60">Created At:</span>
                  <span>{formatDate(txDetails.createdAt)}</span>
                </div>

                <div className="rounded bg-base-200/60 p-2.5">
                  <span className="font-bold text-base-content block">Audit Note:</span>
                  <p className="mt-0.5 text-base-content/80">{txDetails.note || "No note recorded."}</p>
                </div>
              </div>
            ) : null}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setSelectedTxId(null)}
                className="btn btn-sm"
              >
                Close
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setSelectedTxId(null)}
          />
        </div>
      )}
    </div>
  );
}
