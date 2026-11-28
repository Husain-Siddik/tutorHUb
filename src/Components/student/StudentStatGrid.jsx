import { Coins, ShieldCheck, Clock, BookOpen } from "lucide-react";
import DashboardStatCard from "../portal/DashboardStatCard";

export default function StudentStatGrid({
  wallet,
  activeCount,
  pendingCount,
  acceptedCount,
  totalBookings,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Available Coins */}
      <DashboardStatCard
        title="Available Coins"
        value={wallet?.availableCoins ?? 0}
        icon={<Coins className="h-4 w-4" />}
        subtitle="Ready to spend on booking sessions"
        variant="primary"
        linkTo="/student/wallet"
        linkText="Manage Wallet"
      />

      {/* 2. Escrow Held Coins */}
      <DashboardStatCard
        title="Coins in Escrow"
        value={wallet?.heldCoins ?? 0}
        icon={<ShieldCheck className="h-4 w-4" />}
        subtitle="Safely held during active sessions"
        variant="warning"
        linkTo="/student/wallet"
        linkText="View Ledger"
      />

      {/* 3. Active Sessions */}
      <DashboardStatCard
        title="Active Sessions"
        value={activeCount}
        icon={<Clock className="h-4 w-4" />}
        subtitle={`${pendingCount} Pending · ${acceptedCount} Confirmed`}
        variant="info"
        linkTo="/student/bookings"
        linkText="View Sessions"
      />

      {/* 4. Total Sessions */}
      <DashboardStatCard
        title="Total Sessions"
        value={totalBookings}
        icon={<BookOpen className="h-4 w-4" />}
        subtitle="All-time session booking requests"
        variant="neutral"
        linkTo="/student/bookings"
        linkText="Booking History"
      />
    </div>
  );
}
