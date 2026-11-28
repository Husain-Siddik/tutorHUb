import { useState, useEffect } from "react";
import { Link } from "react-router";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import DashboardWelcomeBanner from "../../Components/portal/DashboardWelcomeBanner";
import StudentStatGrid from "../../Components/student/StudentStatGrid";
import EscrowNoticeCard from "../../Components/student/EscrowNoticeCard";
import RecentBookingsTable from "../../Components/student/RecentBookingsTable";

export default function StudentDashboard() {
  const user = useAuthStore((state) => state.user);

  const [wallet, setWallet] = useState(null);
  const [bookings, setBookings] = useState([]);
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
        const [walletRes, bookingsRes] = await Promise.allSettled([
          api.get("/wallet/me"),
          api.get("/bookings/student", {
            params: { limit: 5, sortBy: "startsAt", sortOrder: "desc" },
          }),
        ]);

        if (!isMounted) return;

        if (walletRes.status === "fulfilled" && walletRes.value.data?.data) {
          setWallet(walletRes.value.data.data);
        } else if (walletRes.status === "rejected") {
          console.error("Wallet fetch failed:", walletRes.reason);
        }

        if (bookingsRes.status === "fulfilled" && bookingsRes.value.data?.data) {
          setBookings(bookingsRes.value.data.data);
        } else if (bookingsRes.status === "rejected") {
          console.error("Bookings fetch failed:", bookingsRes.reason);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load dashboard data");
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

  // Compute session stats from bookings
  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const acceptedCount = bookings.filter((b) => b.status === "ACCEPTED").length;
  const activeCount = pendingCount + acceptedCount;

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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-base-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-base-200" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-base-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error rounded-2xl shadow-sm">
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
      {/* 1. Welcome Banner */}
      <DashboardWelcomeBanner
        title={`Welcome back, ${user?.name || "Student"}!`}
        subtitle="Track your scheduled tutoring sessions, coin balances, and learning progress."
        badge="Student Portal"
        badgeColor="badge-primary"
        user={user}
        onRefresh={handleRefresh}
        refreshing={loading}
      >
        <Link
          to="/student/tutors"
          className="btn btn-primary btn-sm font-bold rounded-xl shadow-xs"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35"/></svg> Find Tutors
        </Link>
        <Link
          to="/student/wallet"
          className="btn btn-outline btn-sm font-semibold rounded-xl"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> My Wallet
        </Link>
      </DashboardWelcomeBanner>

      {/* 2. Key Metrics Grid */}
      <StudentStatGrid
        wallet={wallet}
        activeCount={activeCount}
        pendingCount={pendingCount}
        acceptedCount={acceptedCount}
        totalBookings={bookings.length}
      />

      {/* 3. Escrow Security Notice */}
      <EscrowNoticeCard />

      {/* 4. Recent Bookings Table */}
      <RecentBookingsTable
        bookings={bookings}
        formatDate={formatDate}
      />
    </div>
  );
}
