import { useState, useEffect } from "react";
import { Coins } from "lucide-react";
import api from "../../services/api";
import DashboardStatCard from "../portal/DashboardStatCard";
import Pagination from "../portal/Pagination";

export default function WalletView({ role }) {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchWalletData = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 10,
        };
        if (typeFilter) {
          params.type = typeFilter;
        }

        const [walletRes, txRes] = await Promise.all([
          api.get("/wallet/me"),
          api.get("/wallet/transactions", { params }),
        ]);

        if (isMounted) {
          if (walletRes.data?.data) {
            setWallet(walletRes.data.data);
          }
          const txList = txRes.data?.data || [];
          const txPag = txRes.data?.pagination || {};
          setTransactions(txList);
          setPagination({
            page: txPag.page || page,
            limit: txPag.limit || 10,
            total: txPag.totalCount ?? txPag.total ?? txList.length,
            totalPages: txPag.totalPages || 1,
          });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load wallet data. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchWalletData();

    return () => {
      isMounted = false;
    };
  }, [typeFilter, page, refreshKey]);

  const availableCoins = wallet ? Number(wallet.availableCoins) : 0;
  const heldCoins = wallet ? Number(wallet.heldCoins) : 0;
  const totalCoins = wallet
    ? wallet.totalCoins !== undefined
      ? Number(wallet.totalCoins)
      : availableCoins + heldCoins
    : 0;

  const getTypeBadge = (type) => {
    switch (type) {
      case "BOOKING_HOLD":
        return <span className="badge badge-warning badge-sm font-semibold">HOLD</span>;
      case "BOOKING_RELEASE":
        return <span className="badge badge-success badge-sm font-semibold">RELEASE</span>;
      case "BOOKING_CAPTURE":
        return <span className="badge badge-info badge-sm font-semibold">CAPTURE</span>;
      case "TUTOR_EARNING":
        return <span className="badge badge-secondary badge-sm font-semibold">EARNING</span>;
      case "ADMIN_CREDIT":
        return <span className="badge badge-accent badge-sm font-semibold">CREDIT</span>;
      case "ADMIN_DEBIT":
        return <span className="badge badge-neutral badge-sm font-semibold">DEBIT</span>;
      default:
        return <span className="badge badge-ghost badge-sm font-semibold">{type}</span>;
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
                Coin Wallet & Escrow Ledger
              </h1>
              <span className="badge badge-primary badge-sm font-semibold">
                {role === "TUTOR" ? "Instructor Wallet" : "Student Wallet"}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-base-content/70">
              Review current balances, track escrow holds, and inspect complete transaction history.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-outline btn-sm font-semibold rounded-xl self-start sm:self-auto"
            disabled={loading}
          >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg> Refresh Ledger
          </button>
        </div>
      </div>

      {/* Error state */}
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

      {/* Balance Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardStatCard
          title="Available Coins"
          value={`${availableCoins} coins`}
          subtitle={role === "TUTOR" ? "Available for withdrawal or transfer" : "Available to book tutoring sessions"}
          variant="primary"
        />

        <DashboardStatCard
          title="Held in Escrow"
          value={`${heldCoins} coins`}
          subtitle="Locked during active pending/accepted sessions"
          variant="warning"
        />

        <DashboardStatCard
          title="Total Balance"
          value={`${totalCoins} coins`}
          subtitle="Combined available and escrowed coins"
          variant="info"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-base-200 pb-3">
        {[
          { label: "All Transactions", val: "" },
          { label: "Escrow Holds", val: "BOOKING_HOLD" },
          { label: "Escrow Releases", val: "BOOKING_RELEASE" },
          { label: "Captures", val: "BOOKING_CAPTURE" },
          { label: "Tutor Earnings", val: "TUTOR_EARNING" },
          { label: "Credits", val: "ADMIN_CREDIT" },
          { label: "Debits", val: "ADMIN_DEBIT" },
        ].map((tab) => (
          <button
            key={tab.val}
            type="button"
            onClick={() => {
              setLoading(true);
              setPage(1);
              setTypeFilter(tab.val);
            }}
            className={`btn btn-xs sm:btn-sm font-semibold rounded-xl transition ${
              typeFilter === tab.val
                ? "btn-primary shadow-xs"
                : "btn-ghost text-base-content/75 hover:bg-base-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transactions Table Card */}
      <div className="rounded-2xl border border-base-300 bg-base-100 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-base-200 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
            Transaction Ledger
          </h2>
          <span className="text-xs text-base-content/60">
            {pagination.total} Total Record{pagination.total === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton h-8 w-20" />
                <div className="skeleton h-5 flex-1" />
                <div className="skeleton h-5 w-24" />
                <div className="skeleton h-5 w-32" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-base-200 text-base-content/40">
              <Coins className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 text-base font-bold text-base-content">
              No Transactions Recorded
            </h3>
            <p className="mt-1 text-xs text-base-content/60">
              {typeFilter
                ? `No transactions found matching filter "${typeFilter}".`
                : "Your wallet activity will appear here when session bookings or payments occur."}
            </p>
          </div>
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="table table-sm sm:table-md w-full">
                <thead>
                  <tr className="border-b border-base-200 bg-base-200/40 text-[11px] font-bold uppercase text-base-content/60 tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Type</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200 text-sm">
                  {transactions.map((tx) => {
                    // Extract numeric values from availableDelta or heldDelta
                    const availDeltaNum = Number(tx.availableDelta || 0);
                    const heldDeltaNum = Number(tx.heldDelta || 0);
                    const rawAmount = tx.amount !== undefined ? Number(tx.amount) : null;

                    const displayAmount = rawAmount !== null && !isNaN(rawAmount) && rawAmount !== 0
                      ? Math.abs(rawAmount)
                      : availDeltaNum !== 0
                      ? Math.abs(availDeltaNum)
                      : heldDeltaNum !== 0
                      ? Math.abs(heldDeltaNum)
                      : 0;

                    const isCredit =
                      availDeltaNum > 0 ||
                      ["BOOKING_RELEASE", "TUTOR_EARNING", "ADMIN_CREDIT"].includes(tx.type);

                    const description =
                      tx.note || tx.description || tx.reference || "Transaction";

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-base-200/30 transition-colors"
                      >
                        <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                          {getTypeBadge(tx.type)}
                        </td>
                        <td className="py-3.5 px-4 font-extrabold whitespace-nowrap text-xs">
                          <span className={isCredit ? "text-success" : "text-base-content"}>
                            {isCredit ? "+" : "-"}{displayAmount} coins
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-base-content/80 max-w-sm truncate">
                          {description}
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right text-xs text-base-content/60 whitespace-nowrap">
                          {formatDate(tx.createdAt)}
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
              label="transactions"
            />
          </div>
        )}
      </div>
    </div>
  );
}
