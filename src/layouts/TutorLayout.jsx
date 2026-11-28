import {
  LayoutDashboard,
  CalendarDays,
  Coins,
  Star,
  User,
} from "lucide-react";
import PortalShell from "../Components/portal/PortalShell";

export default function TutorLayout() {
  const navItems = [
    { label: "Dashboard", to: "/tutor/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Session Bookings", to: "/tutor/bookings", icon: <CalendarDays className="h-4 w-4" /> },
    { label: "Coin Wallet", to: "/tutor/wallet", icon: <Coins className="h-4 w-4" /> },
    { label: "Student Reviews", to: "/tutor/reviews", icon: <Star className="h-4 w-4" /> },
    { label: "Tutor Profile", to: "/tutor/profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      role="TUTOR"
      portalTitle="Tutor Teaching Portal"
      roleBadgeText="Tutor"
      roleBadgeColor="badge-secondary"
      navItems={navItems}
    />
  );
}
