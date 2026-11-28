export default function DashboardWelcomeBanner({
  title,
  subtitle,
  badge,
  badgeColor = "badge-primary",
  user,
  children,
  onRefresh,
  refreshing = false,
}) {
  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-7 shadow-xs">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {user && (
            user.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name || "User"}
                className="h-14 w-14 rounded-2xl object-cover border-2 border-primary/20 shrink-0 shadow-xs"
              />
            ) : (
              <div className="avatar placeholder shrink-0">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary font-black text-xl border-2 border-primary/20 shadow-xs">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
              </div>
            )
          )}
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                {title}
              </h1>
              {badge && (
                <span className={`badge ${badgeColor} badge-sm font-semibold uppercase`}>
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="mt-1.5 text-xs sm:text-sm text-base-content/70 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {children}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="btn btn-outline btn-sm font-semibold rounded-xl"
              title="Refresh dashboard data"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
