import { useState, useEffect } from "react";
import { Users, X } from "lucide-react";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";

export default function AdminUsers() {
  const currentAdmin = useAuthStore((state) => state.user);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    role: "",
    isActive: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // User Details Modal State
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  // Status Toggle Modal State
  const [targetUser, setTargetUser] = useState(null);
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState(null);

  // Fetch Users List
  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 10,
        };

        if (appliedFilters.search.trim()) {
          params.search = appliedFilters.search.trim();
        }
        if (appliedFilters.role) {
          params.role = appliedFilters.role;
        }
        if (appliedFilters.isActive !== "") {
          params.isActive = appliedFilters.isActive === "true";
        }

        const res = await api.get("/admin/users", { params });

        if (isMounted) {
          const userList = res.data?.data || [];
          const pag = res.data?.pagination || {};
          setUsers(userList);
          setPagination({
            page: pag.page || page,
            limit: pag.limit || 10,
            total: pag.total ?? userList.length,
            totalPages: pag.totalPages || 1,
          });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load users. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, [appliedFilters, page, refreshKey]);

  const handleOpenDetails = async (userId) => {
    setSelectedUserId(userId);
    setDetailsLoading(true);
    setDetailsError(null);
    setUserDetails(null);

    try {
      const res = await api.get(`/admin/users/${userId}`);
      setUserDetails(res.data?.data || null);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || "Failed to load user details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters({
      search,
      role,
      isActive,
    });
  };

  const handleResetFilters = () => {
    setSearch("");
    setRole("");
    setIsActive("");
    setLoading(true);
    setPage(1);
    setAppliedFilters({
      search: "",
      role: "",
      isActive: "",
    });
  };

  // Handle User Status Change (Activate / Suspend)
  const handleStatusConfirm = async () => {
    if (!targetUser) return;

    try {
      setStatusSubmitting(true);
      setStatusError(null);

      const newStatus = !targetUser.isActive;
      await api.patch(`/admin/users/${targetUser.id}/status`, {
        isActive: newStatus,
      });

      setTargetUser(null);
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setStatusError(
        err.response?.data?.message || "Failed to update account status."
      );
    } finally {
      setStatusSubmitting(false);
    }
  };

  const getRoleBadge = (userRole) => {
    switch (userRole) {
      case "ADMIN":
        return <span className="badge badge-accent badge-sm font-bold">ADMIN</span>;
      case "TUTOR":
        return <span className="badge badge-secondary badge-sm font-bold">TUTOR</span>;
      case "STUDENT":
        return <span className="badge badge-primary badge-sm font-bold">STUDENT</span>;
      default:
        return <span className="badge badge-sm">{userRole}</span>;
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            User Governance & Accounts
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Inspect platform user profiles, verify account roles, and manage
            account active/suspended status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRefreshKey((k) => k + 1);
          }}
          className="btn btn-outline btn-sm gap-1.5 self-start sm:self-auto"
          disabled={loading}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh
        </button>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-base-300 bg-base-100 p-4 shadow-sm">
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end"
        >
          {/* Keyword Search */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Search User</span>
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or email address..."
              className="input input-bordered input-sm w-full"
            />
          </div>

          {/* Role Filter */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Role</span>
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="select select-bordered select-sm w-full"
            >
              <option value="">All Roles</option>
              <option value="STUDENT">Student</option>
              <option value="TUTOR">Tutor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold">Status</span>
            </label>
            <select
              value={isActive}
              onChange={(e) => setIsActive(e.target.value)}
              className="select select-bordered select-sm w-full"
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Suspended Only</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm flex-1 font-bold">
              Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-ghost btn-sm"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="alert alert-error text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-ghost btn-xs underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton h-10 w-10 rounded-full shrink-0" />
                <div className="skeleton h-5 flex-1" />
                <div className="skeleton h-5 w-24" />
                <div className="skeleton h-8 w-28" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-base-content/60">
            <Users className="h-10 w-10 text-base-content/30 mx-auto" strokeWidth={1.5} />
            <h3 className="mt-2 text-base font-bold text-base-content">
              No Users Found
            </h3>
            <p className="mt-1 text-xs">
              No user accounts match the current filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm sm:table-md">
              <thead>
                <tr className="border-b border-base-300 bg-base-200/50 text-xs font-bold uppercase text-base-content/60">
                  <th>User Details</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Hourly Rate</th>
                  <th>Joined Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isCurrentSelf = currentAdmin?.id === u.id;
                  const rate = u.tutorProfile?.hourlyRateCoins;

                  return (
                    <tr
                      key={u.id}
                      className="border-b border-base-200 hover:bg-base-200/30 transition-colors"
                    >
                      {/* Name & Avatar */}
                      <td>
                        <div className="flex items-center gap-2.5">
                          {u.profileImage ? (
                            <img
                              src={u.profileImage}
                              alt={u.name}
                              className="h-9 w-9 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div className="avatar placeholder shrink-0">
                              <div className="h-9 w-9 rounded-full bg-accent/10 text-accent font-bold text-xs">
                                {u.name ? u.name[0].toUpperCase() : "U"}
                              </div>
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-xs sm:text-sm text-base-content truncate">
                              {u.name} {isCurrentSelf && <span className="text-[10px] text-primary font-normal">(You)</span>}
                            </p>
                            <p className="text-[11px] text-base-content/50 truncate">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td>{getRoleBadge(u.role)}</td>

                      {/* Status */}
                      <td>
                        {u.isActive ? (
                          <span className="badge badge-success badge-sm font-semibold">
                            Active
                          </span>
                        ) : (
                          <span className="badge badge-error badge-sm font-semibold">
                            Suspended
                          </span>
                        )}
                      </td>

                      {/* Hourly Rate */}
                      <td>
                        <span className="text-xs text-base-content/80 font-medium">
                          {rate ? `${rate} Coins` : "—"}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="text-xs text-base-content/60 whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(u.id)}
                            className="btn btn-ghost btn-xs font-semibold"
                          >
                            Details
                          </button>

                          {/* Toggle Active Status */}
                          <button
                            type="button"
                            disabled={isCurrentSelf}
                            onClick={() => {
                              setTargetUser(u);
                              setStatusError(null);
                            }}
                            title={
                              isCurrentSelf
                                ? "Administrators cannot deactivate their own account"
                                : u.isActive
                                ? "Suspend account"
                                : "Activate account"
                            }
                            className={`btn btn-xs font-semibold ${
                              u.isActive
                                ? "btn-outline btn-error"
                                : "btn-outline btn-success"
                            }`}
                          >
                            {u.isActive ? "Suspend" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-base-300 p-4">
            <span className="text-xs text-base-content/60">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total users)
            </span>
            <div className="join">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
                disabled={pagination.page <= 1}
                className="btn btn-outline btn-xs join-item"
              >
                « Prev
              </button>
              <button
                type="button"
                className="btn btn-outline btn-xs join-item pointer-events-none"
              >
                {pagination.page}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.min(pagination.totalPages, p + 1));
                }}
                disabled={pagination.page >= pagination.totalPages}
                className="btn btn-outline btn-xs join-item"
              >
                Next »
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUserId && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl">
            <div className="flex justify-between items-center border-b border-base-300 pb-3">
              <h3 className="font-bold text-base text-base-content">
                User Account Overview
              </h3>
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="py-8 space-y-3">
                <div className="skeleton h-6 w-1/2" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-20 w-full" />
              </div>
            ) : detailsError ? (
              <div className="alert alert-error text-xs my-4">
                <span>{detailsError}</span>
              </div>
            ) : userDetails ? (
              <div className="mt-4 space-y-4 text-xs">
                {/* Profile row */}
                <div className="flex items-center gap-3 bg-base-200/50 p-3 rounded-lg">
                  {userDetails.profileImage ? (
                    <img
                      src={userDetails.profileImage}
                      alt={userDetails.name}
                      className="h-12 w-12 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="avatar placeholder shrink-0">
                      <div className="h-12 w-12 rounded-full bg-accent/20 text-accent font-bold text-base">
                        {userDetails.name ? userDetails.name[0].toUpperCase() : "U"}
                      </div>
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-base-content truncate">
                      {userDetails.name}
                    </p>
                    <p className="text-base-content/60 truncate">
                      {userDetails.email}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      {getRoleBadge(userDetails.role)}
                      {userDetails.isActive ? (
                        <span className="badge badge-success badge-xs">Active</span>
                      ) : (
                        <span className="badge badge-error badge-xs">Suspended</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* ID & Timestamps */}
                <div className="space-y-1.5 border-b border-base-200 pb-3">
                  <div className="flex justify-between">
                    <span className="text-base-content/60">User ID:</span>
                    <span className="font-mono text-[11px]">{userDetails.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-base-content/60">Account Created:</span>
                    <span>{formatDate(userDetails.createdAt)}</span>
                  </div>
                </div>

                {/* Wallet Balance */}
                {userDetails.wallet && (
                  <div className="space-y-1.5 border-b border-base-200 pb-3">
                    <span className="font-bold text-base-content block">
                      Wallet Balances
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div className="bg-primary/5 border border-primary/20 rounded p-2">
                        <span className="text-[10px] text-primary block font-bold">
                          AVAILABLE
                        </span>
                        <span className="text-sm font-extrabold text-primary">
                          {userDetails.wallet.availableCoins}
                        </span>
                      </div>
                      <div className="bg-warning/5 border border-warning/20 rounded p-2">
                        <span className="text-[10px] text-warning block font-bold">
                          HELD ESCROW
                        </span>
                        <span className="text-sm font-extrabold text-warning">
                          {userDetails.wallet.heldCoins}
                        </span>
                      </div>
                      <div className="bg-base-200 rounded p-2">
                        <span className="text-[10px] text-base-content/60 block font-bold">
                          TOTAL
                        </span>
                        <span className="text-sm font-extrabold text-base-content">
                          {userDetails.wallet.totalCoins}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Platform Summary Counts */}
                {userDetails.summary && (
                  <div className="space-y-1.5 border-b border-base-200 pb-3">
                    <span className="font-bold text-base-content block">
                      Activity Statistics
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                      <div className="bg-base-200/50 p-2 rounded">
                        <span className="text-base-content/60 text-[10px] block">
                          Student Bookings
                        </span>
                        <span className="font-bold text-sm">
                          {userDetails.summary.studentBookings}
                        </span>
                      </div>
                      <div className="bg-base-200/50 p-2 rounded">
                        <span className="text-base-content/60 text-[10px] block">
                          Tutor Sessions
                        </span>
                        <span className="font-bold text-sm">
                          {userDetails.summary.tutorBookings}
                        </span>
                      </div>
                      <div className="bg-base-200/50 p-2 rounded">
                        <span className="text-base-content/60 text-[10px] block">
                          Reviews Written
                        </span>
                        <span className="font-bold text-sm">
                          {userDetails.summary.reviewsWritten}
                        </span>
                      </div>
                      <div className="bg-base-200/50 p-2 rounded">
                        <span className="text-base-content/60 text-[10px] block">
                          Reviews Received
                        </span>
                        <span className="font-bold text-sm">
                          {userDetails.summary.reviewsReceived}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tutor Profile Specifics */}
                {userDetails.tutorProfile && (
                  <div className="space-y-2">
                    <span className="font-bold text-base-content block">
                      Tutor Profile Information
                    </span>
                    <p className="text-xs text-base-content/80 leading-relaxed bg-base-200/40 p-2.5 rounded">
                      {userDetails.tutorProfile.bio || "No biography provided."}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {userDetails.tutorProfile.subjects?.map((s) => (
                        <span key={s.id} className="badge badge-ghost badge-xs">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="btn btn-sm"
              >
                Close
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => setSelectedUserId(null)}
          />
        </div>
      )}

      {/* Status Toggle Confirmation Modal */}
      {targetUser && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-base-content">
              {targetUser.isActive ? "Suspend User Account" : "Activate User Account"}
            </h3>
            <p className="py-3 text-xs text-base-content/80">
              Are you sure you want to {targetUser.isActive ? "suspend" : "activate"}{" "}
              <strong>{targetUser.name}</strong> ({targetUser.email})?
              {targetUser.isActive &&
                " Suspended users cannot authenticate, browse protected portals, or create sessions."}
            </p>

            {statusError && (
              <div className="rounded bg-error/10 p-2 text-xs text-error my-2">
                {statusError}
              </div>
            )}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setTargetUser(null)}
                disabled={statusSubmitting}
                className="btn btn-sm btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStatusConfirm}
                disabled={statusSubmitting}
                className={`btn btn-sm font-bold ${
                  targetUser.isActive ? "btn-error" : "btn-success"
                }`}
              >
                {statusSubmitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : targetUser.isActive ? (
                  "Confirm Suspension"
                ) : (
                  "Confirm Activation"
                )}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !statusSubmitting && setTargetUser(null)}
          />
        </div>
      )}
    </div>
  );
}
