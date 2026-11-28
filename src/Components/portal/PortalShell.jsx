import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { X } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { logout } from "../../services/authService";
import NotificationProvider from "../notifications/NotificationProvider";
import NotificationBell from "../notifications/NotificationBell";

export default function PortalShell({
  role,
  portalTitle,
  roleBadgeText,
  roleBadgeColor = "badge-primary",
  navItems = [],
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-primary text-primary-content shadow-sm"
        : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand & Portal Label */}
        <div className="flex items-center justify-between border-b border-base-300 pb-4">
          <Link to="/" className="text-xl font-bold tracking-tight text-primary">
            Tutor<span className="text-base-content">Hub</span>
          </Link>
          <span className={`badge ${roleBadgeColor} badge-sm font-semibold uppercase`}>
            {roleBadgeText || role}
          </span>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 rounded-lg border border-base-300 bg-base-200/50 p-3">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name || "User"}
              className="h-10 w-10 rounded-full object-cover shrink-0 ring-1 ring-base-300"
            />
          ) : (
            <div className="avatar placeholder shrink-0">
              <div className="h-10 w-10 rounded-full bg-primary/20 text-primary font-bold">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-base-content">
              {user?.name || "Authenticated User"}
            </p>
            <p className="truncate text-xs text-base-content/60">
              {user?.email || ""}
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          <p className="px-3 text-xs font-bold uppercase tracking-wider text-base-content/40">
            Navigation
          </p>
          <div className="mt-2 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end !== false}
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                {item.icon && <span className="text-base">{item.icon}</span>}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>

      {/* Footer / Logout */}
      <div className="border-t border-base-300 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline btn-error btn-sm w-full gap-2 font-semibold"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <NotificationProvider key={user?.id || "portal-guest"}>
      <div className="min-h-screen bg-base-100 text-base-content">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur-sm">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              className="btn btn-ghost btn-square btn-sm lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <h1 className="text-base font-bold sm:text-xl truncate max-w-[200px] sm:max-w-none">
              {portalTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <NotificationBell role={role} />

            {/* Theme Toggle */}
            <label className="swap swap-rotate btn btn-ghost btn-square btn-sm shrink-0">
              <input
                type="checkbox"
                className="theme-controller"
                value="dark"
                aria-label="Toggle dark mode"
              />
              <svg
                className="swap-off h-5 w-5 fill-current"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <path d="M12 2a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V3a1 1 0 0 1 1-1Zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm9 4h-1a1 1 0 0 0 0 2h1a1 1 0 0 0 0-2ZM4 11H3a1 1 0 0 0 0 2h1a1 1 0 0 0 0-2Zm12.95-5.36-.7.7a1 1 0 0 0 1.41 1.42l.71-.71a1 1 0 0 0-1.42-1.41ZM6.34 16.24l-.71.71a1 1 0 0 0 1.41 1.41l.71-.7a1 1 0 0 0-1.41-1.42Zm11.32 0a1 1 0 0 0-1.41 1.42l.7.7a1 1 0 0 0 1.42-1.41ZM6.34 5.64a1 1 0 0 0-1.41 1.41l.7.71a1 1 0 0 0 1.42-1.41ZM12 19a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1Z" />
              </svg>
              <svg
                className="swap-on h-5 w-5 fill-current"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <path d="M21.64 13a1 1 0 0 0-1.05-.14 8.05 8.05 0 0 1-3.37.73A8.15 8.15 0 0 1 9.08 5.49a8.59 8.59 0 0 1 .25-2A1 1 0 0 0 8 2.36 10.14 10.14 0 1 0 22 14.05a1 1 0 0 0-.36-1.05Z" />
              </svg>
            </label>

            {/* Quick Public Home Link (hidden on extra small screens to prevent overflow) */}
            <Link to="/" className="btn btn-ghost btn-sm text-xs font-semibold hidden sm:inline-flex">
              Public Home ↗
            </Link>

            {/* Profile Avatar Link */}
            <Link
              to={role === "TUTOR" ? "/tutor/profile" : role === "STUDENT" ? "/student/profile" : "/admin/dashboard"}
              className="btn btn-ghost btn-circle btn-sm overflow-hidden"
              title="My Profile & Settings"
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name || "User"}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="avatar placeholder">
                  <div className="h-7 w-7 rounded-full bg-primary/20 text-primary text-xs font-bold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                </div>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar */}
      <div className="flex">
        {/* Desktop Permanent Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-base-300 lg:block min-h-[calc(100vh-64px)]">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="fixed inset-0 bg-black/50 transition-opacity"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative flex h-full w-72 flex-col bg-base-100 shadow-xl">
              <div className="absolute right-2 top-2">
                <button
                  type="button"
                  className="btn btn-ghost btn-circle btn-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent}
            </div>
          </div>
        )}

        {/* Main Content View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
    </NotificationProvider>
  );
}
