import {
  ShieldCheck,
  Users,
  BookOpen,
  CalendarDays,
  Coins,
} from "lucide-react";
import PortalShell from "../Components/portal/PortalShell";

export default function AdminLayout() {
  const navItems = [
    { label: "Overview", to: "/admin/dashboard", icon: <ShieldCheck className="h-4 w-4" /> },
    { label: "User Governance", to: "/admin/users", icon: <Users className="h-4 w-4" /> },
    { label: "Subjects Catalog", to: "/admin/subjects", icon: <BookOpen className="h-4 w-4" /> },
    { label: "Bookings Audit", to: "/admin/bookings", icon: <CalendarDays className="h-4 w-4" /> },
    { label: "Transactions Ledger", to: "/admin/transactions", icon: <Coins className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      role="ADMIN"
      portalTitle="Admin Governance Portal"
      roleBadgeText="Admin"
      roleBadgeColor="badge-accent"
      navItems={navItems}
    />
  );
}
