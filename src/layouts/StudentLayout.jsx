import {
  LayoutDashboard,
  Search,
  CalendarDays,
  Coins,
  Star,
  User,
} from "lucide-react";
import PortalShell from "../Components/portal/PortalShell";

export default function StudentLayout() {
  const navItems = [
    { label: "Dashboard", to: "/student/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Find Tutors", to: "/student/tutors", icon: <Search className="h-4 w-4" />, end: false },
    { label: "My Bookings", to: "/student/bookings", icon: <CalendarDays className="h-4 w-4" /> },
    { label: "Coin Wallet", to: "/student/wallet", icon: <Coins className="h-4 w-4" /> },
    { label: "My Reviews", to: "/student/reviews", icon: <Star className="h-4 w-4" /> },
    { label: "Profile & Settings", to: "/student/profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      role="STUDENT"
      portalTitle="Student Learning Portal"
      roleBadgeText="Student"
      roleBadgeColor="badge-primary"
      navItems={navItems}
    />
  );
}
