import { Tag, Inbox, CalendarDays, Coins } from "lucide-react";
import DashboardStatCard from "../portal/DashboardStatCard";

export default function TutorStatGrid({
  profile,
  pendingCount,
  acceptedCount,
  wallet,
  completedCount,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Hourly Coin Rate */}
      <DashboardStatCard
        title="Hourly Rate"
        value={profile?.hourlyRateCoins ? `${profile.hourlyRateCoins} coins` : "Not set"}
        icon={<Tag className="h-4 w-4" />}
        subtitle="Coins charged per 60-min session"
        variant="primary"
        linkTo="/tutor/profile"
        linkText="Edit Rate"
      />

      {/* 2. Pending Requests */}
      <DashboardStatCard
        title="Pending Requests"
        value={pendingCount}
        icon={<Inbox className="h-4 w-4" />}
        subtitle="Sessions awaiting your acceptance"
        variant="warning"
        linkTo="/tutor/bookings"
        linkText="Respond Now"
      />

      {/* 3. Accepted Sessions */}
      <DashboardStatCard
        title="Accepted Sessions"
        value={acceptedCount}
        icon={<CalendarDays className="h-4 w-4" />}
        subtitle="Upcoming confirmed sessions"
        variant="success"
        linkTo="/tutor/bookings"
        linkText="View Schedule"
      />

      {/* 4. Earnings / Available Coins */}
      <DashboardStatCard
        title="Available Coins"
        value={wallet?.availableCoins ?? 0}
        icon={<Coins className="h-4 w-4" />}
        subtitle={`${completedCount} completed session${completedCount === 1 ? "" : "s"}`}
        variant="info"
        linkTo="/tutor/wallet"
        linkText="Earnings Wallet"
      />
    </div>
  );
}
