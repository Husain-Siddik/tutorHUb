import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Users, BookOpen, Coins, Star } from "lucide-react";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";

export default function AdminDashboard() {
  const user = useAuthStore((state) => state.user);

  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setError(null);
      try {
        const [statsRes, bookingsRes, txRes] = await Promise.allSettled([
          api.get("/admin/dashboard/stats"),
          api.get("/admin/bookings", { params: { limit: 5 } }),
          api.get("/admin/transactions", { params: { limit: 5 } }),
        ]);

        if (!isMounted) return;

        if (statsRes.status === "fulfilled" && statsRes.value.data?.data) {
          setStats(statsRes.value.data.data);
        } else if (statsRes.status === "rejected") {
          console.error("Stats fetch failed:", statsRes.reason);
        }

        if (bookingsRes.status === "fulfilled" && bookingsRes.value.data?.data) {
          setRecentBookings(bookingsRes.value.data.data);
        }

        if (txRes.status === "fulfilled" && txRes.value.data?.data) {
          setRecentTransactions(txRes.value.data.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load admin statistics");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const formatDate = (isoString) => {
    if (!isoString) return "N/A";
    try {
      return new Date(isoString).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "ACCEPTED":
        return <span className="badge badge-success badge-sm font-semibold">Accepted</span>;
      case "PENDING":
        return <span className="badge badge-warning badge-sm font-semibold">Pending</span>;
      case "COMPLETED":
        return <span className="badge badge-info badge-sm font-semibold">Completed</span>;
      case "CANCELLED":
        return <span className="badge badge-error badge-sm font-semibold">Cancelled</span>;
      case "REJECTED":
        return <span className="badge badge-ghost badge-sm font-semibold">Rejected</span>;
      case "EXPIRED":
        return <span className="badge badge-neutral badge-sm font-semibold">Expired</span>;
      default:
        return <span className="badge badge-ghost badge-sm font-semibold">{status}</span>;
    }
  };

  const getTxTypeBadge = (type) => {
    switch (type) {
      case "BOOKING_HOLD":
        return <span className="badge badge-warning badge-sm">Hold</span>;
      case "BOOKING_RELEASE":
        return <span className="badge badge-info badge-sm">Release</span>;
      case "BOOKING_CAPTURE":
        return <span className="badge badge-primary badge-sm">Capture</span>;
      case "TUTOR_EARNING":
        return <span className="badge badge-success badge-sm">Earning</span>;
      case "ADMIN_CREDIT":
        return <span className="badge badge-accent badge-sm">Credit</span>;
      case "ADMIN_DEBIT":
        return <span className="badge badge-error badge-sm">Debit</span>;
      default:
        return <span className="badge badge-ghost badge-sm">{type}</span>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-xl bg-base-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-base-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-xl bg-base-200" />
          <div className="h-72 animate-pulse rounded-xl bg-base-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
        <button
          type="button"
          onClick={handleRefresh}
          className="btn btn-outline btn-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome & Overview Header */}
      <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Platform Governance
              </h2>
              <span className="badge badge-accent badge-sm font-bold uppercase">
                Admin
              </span>
            </div>
            <p className="mt-1 text-sm text-base-content/65">
              Welcome back, {user?.name || "Administrator"}. Monitor system health, user distribution, and transactions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/users" className="btn btn-accent btn-sm font-bold">
              User Accounts
            </Link>
            <Link to="/admin/subjects" className="btn btn-outline btn-sm font-semibold">
              Subjects
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              className="btn btn-ghost btn-sm font-semibold"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      {/* Main KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Users */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
              Total Users
            </p>
            <Users className="h-5 w-5 text-primary" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-primary">
            {stats?.users?.total ?? 0}
          </p>
          <p className="mt-1 text-xs text-base-content/60">
            {stats?.users?.students ?? 0} Students · {stats?.users?.tutors ?? 0} Tutors
          </p>
        </div>

        {/* Total Bookings */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
              Platform Sessions
            </p>
            <BookOpen className="h-5 w-5 text-info" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-info">
            {stats?.bookings?.total ?? 0}
          </p>
          <p className="mt-1 text-xs text-base-content/60">
            {stats?.bookings?.completed ?? 0} Completed · {stats?.bookings?.pending ?? 0} Pending
          </p>
        </div>

        {/* System Coins Available */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
              Circulating Coins
            </p>
            <Coins className="h-5 w-5 text-success" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-success">
            {stats?.wallets?.totalAvailableCoins ?? 0}
          </p>
          <p className="mt-1 text-xs text-base-content/60">
            {stats?.wallets?.totalHeldCoins ?? 0} in active escrow
          </p>
        </div>

        {/* Reviews Submitted */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
              Platform Reviews
            </p>
            <Star className="h-5 w-5 text-warning" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-warning">
            {stats?.reviews?.total ?? 0}
          </p>
          <p className="mt-1 text-xs text-base-content/60">
            Student ratings submitted
          </p>
        </div>
      </div>

      {/* Distribution Breakdown Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bookings Status Breakdown */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h3 className="text-base font-bold">Booking Status Distribution</h3>
          <p className="text-xs text-base-content/60">Breakdown of all sessions across the platform</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-success badge-sm font-semibold">Accepted</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.accepted ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-info badge-sm font-semibold">Completed</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.completed ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-warning badge-sm font-semibold">Pending</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.pending ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-error badge-sm font-semibold">Cancelled</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.cancelled ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-ghost badge-sm font-semibold">Rejected</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.rejected ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-neutral badge-sm font-semibold">Expired</span>
              <p className="mt-2 text-2xl font-bold">{stats?.bookings?.expired ?? 0}</p>
            </div>
          </div>
        </div>

        {/* User Account Breakdown */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <h3 className="text-base font-bold">User Distribution & Security</h3>
          <p className="text-xs text-base-content/60">Registered platform roles and account health</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-primary badge-sm font-semibold">Students</span>
              <p className="mt-2 text-2xl font-bold">{stats?.users?.students ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-secondary badge-sm font-semibold">Tutors</span>
              <p className="mt-2 text-2xl font-bold">{stats?.users?.tutors ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-accent badge-sm font-semibold">Admins</span>
              <p className="mt-2 text-2xl font-bold">{stats?.users?.admins ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-success badge-sm font-semibold">Active</span>
              <p className="mt-2 text-2xl font-bold text-success">{stats?.users?.active ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-error badge-sm font-semibold">Suspended</span>
              <p className="mt-2 text-2xl font-bold text-error">{stats?.users?.inactive ?? 0}</p>
            </div>
            <div className="rounded-lg border border-base-300 p-3 text-center">
              <span className="badge badge-ghost badge-sm font-semibold">Wallets</span>
              <p className="mt-2 text-2xl font-bold">{stats?.wallets?.totalWallets ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity: Platform Bookings Preview */}
      <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Recent Platform Bookings</h3>
            <p className="text-xs text-base-content/60">Audited sessions across all platform members</p>
          </div>
          <Link
            to="/admin/bookings"
            className="text-xs font-bold text-accent hover:underline"
          >
            View All Bookings →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-base-content/60">No platform bookings recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="border-b border-base-300 text-xs font-bold text-base-content/60 uppercase">
                  <th>Subject</th>
                  <th>Student</th>
                  <th>Tutor</th>
                  <th>Scheduled Time</th>
                  <th>Coins</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-base-300 text-sm">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-base-200/50">
                    <td className="font-bold">{b.subject?.name || "General"}</td>
                    <td>{b.student?.name || "Student"}</td>
                    <td>{b.tutor?.name || "Tutor"}</td>
                    <td className="text-xs">{formatDate(b.startsAt)}</td>
                    <td className="font-bold text-primary">{b.totalCoins} coins</td>
                    <td>{getStatusBadge(b.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Activity: Platform Transactions Preview */}
      <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Recent Coin Transactions</h3>
            <p className="text-xs text-base-content/60">Live financial ledger audit trail</p>
          </div>
          <Link
            to="/admin/transactions"
            className="text-xs font-bold text-accent hover:underline"
          >
            View Full Ledger →
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-base-content/60">No financial transactions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="border-b border-base-300 text-xs font-bold text-base-content/60 uppercase">
                  <th>Type</th>
                  <th>User / Wallet</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-base-300 text-sm">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-base-200/50">
                    <td>{getTxTypeBadge(tx.type)}</td>
                    <td className="text-xs font-mono">{tx.wallet?.user?.name || tx.walletId}</td>
                    <td className="font-bold text-primary">{tx.amount ?? tx.availableDelta ?? 0} coins</td>
                    <td className="text-xs">{formatDate(tx.createdAt)}</td>
                    <td className="text-xs text-base-content/70">{tx.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
