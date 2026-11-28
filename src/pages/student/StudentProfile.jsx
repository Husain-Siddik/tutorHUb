import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import { Coins, Search, CalendarDays, Star } from "lucide-react";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import ProfileImageUploader from "../../Components/portal/ProfileImageUploader";

export default function StudentProfile() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const authUserId = authUser?.id;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Edit Name State
  const [name, setName] = useState("");
  const [nameSubmitting, setNameSubmitting] = useState(false);
  const [nameSuccess, setNameSuccess] = useState(null);
  const [nameError, setNameError] = useState(null);

  // Track initialization and explicit refreshes to avoid overwriting user input while typing
  const isInitializedRef = useRef(false);
  const prevRefreshKeyRef = useRef(refreshKey);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setError(null);
        const res = await api.get("/users/me");

        if (isMounted) {
          const data = res.data?.data || null;
          setProfile(data);

          // Only sync name input on initial mount or when explicit refreshKey increments
          if (
            !isInitializedRef.current ||
            prevRefreshKeyRef.current !== refreshKey
          ) {
            setName(data?.name || "");
            isInitializedRef.current = true;
            prevRefreshKeyRef.current = refreshKey;
          }

          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Failed to load student profile."
          );
          setLoading(false);
        }
      }
    };

    if (authUserId) {
      fetchProfile();
    }

    return () => {
      isMounted = false;
    };
  }, [refreshKey, authUserId]);

  // Handle Update Name
  const handleUpdateName = async (e) => {
    e.preventDefault();
    setNameError(null);
    setNameSuccess(null);

    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setNameError("Name must be between 2 and 100 characters.");
      return;
    }

    try {
      setNameSubmitting(true);
      const res = await api.patch("/users/me", { name: trimmed });
      const updatedUser = res.data?.data;

      if (updatedUser) {
        setProfile((prev) =>
          prev ? { ...prev, name: updatedUser.name } : prev
        );
        // Avoid stale closure by reading latest user state
        setUser({ ...useAuthStore.getState().user, ...updatedUser });
      }

      setNameSuccess("Your profile name has been updated successfully.");
    } catch (err) {
      setNameError(
        err.response?.data?.message || "Failed to update profile name."
      );
    } finally {
      setNameSubmitting(false);
    }
  };

  // Handle Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError("Current password is required.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setPasswordSubmitting(true);
      await api.patch("/users/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess("Your password has been changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to change password."
      );
    } finally {
      setPasswordSubmitting(false);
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="skeleton h-64 rounded-2xl" />
          <div className="skeleton h-64 md:col-span-2 rounded-2xl" />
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
          onClick={() => {
            setLoading(true);
            setRefreshKey((k) => k + 1);
          }}
          className="btn btn-outline btn-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  const wallet = profile?.wallet;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Student Profile & Settings
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Manage your account identity, security credentials, and view your
            learning wallet balances.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRefreshKey((k) => k + 1);
          }}
          className="btn btn-outline btn-sm gap-1.5 self-start sm:self-auto"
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
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Profile Card & Wallet Balances */}
        <div className="space-y-6">
          {/* Identity Card */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <ProfileImageUploader
                currentImage={profile?.profileImage}
                userName={profile?.name}
                onUploadSuccess={(updated) => {
                  setProfile((prev) =>
                    prev ? { ...prev, profileImage: updated.profileImage } : prev
                  );
                }}
              />

              <h2 className="mt-4 text-lg font-bold text-base-content">
                {profile?.name}
              </h2>
              <p className="text-xs text-base-content/60">{profile?.email}</p>

              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <span className="badge badge-primary badge-sm font-semibold">
                  STUDENT
                </span>
                <span
                  className={`badge badge-sm font-semibold ${
                    profile?.isActive ? "badge-success" : "badge-error"
                  }`}
                >
                  {profile?.isActive ? "Active Account" : "Suspended"}
                </span>
              </div>
            </div>

            <div className="mt-6 border-t border-base-200 pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-base-content/60">User ID</span>
                <span className="font-mono text-[11px] text-base-content/80 truncate max-w-[150px]">
                  {profile?.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-base-content/60">Joined Platform</span>
                <span className="font-medium text-base-content/80">
                  {formatDate(profile?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Wallet Summary Card */}
          {wallet && (
            <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-base-200">
                <h3 className="font-bold text-sm text-base-content flex items-center gap-1.5">
                  <Coins className="h-4 w-4 text-primary" /> Coin Wallet
                </h3>
                <Link
                  to="/student/wallet"
                  className="text-xs text-primary font-bold hover:underline"
                >
                  Manage Wallet →
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-primary/5 border border-primary/20 p-2.5">
                  <span className="text-[10px] font-bold text-primary block">
                    AVAILABLE
                  </span>
                  <span className="text-base font-extrabold text-primary">
                    {wallet.availableCoins}
                  </span>
                </div>
                <div className="rounded-xl bg-warning/5 border border-warning/20 p-2.5">
                  <span className="text-[10px] font-bold text-warning block">
                    ESCROW HELD
                  </span>
                  <span className="text-base font-extrabold text-warning">
                    {wallet.heldCoins}
                  </span>
                </div>
                <div className="rounded-xl bg-base-200 p-2.5">
                  <span className="text-[10px] font-bold text-base-content/60 block">
                    TOTAL
                  </span>
                  <span className="text-base font-extrabold text-base-content">
                    {wallet.totalCoins}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-base-content/60 leading-relaxed text-center">
                Held escrow coins are reserved for accepted or pending tutor
                sessions.
              </p>
            </div>
          )}

          {/* Quick Learning Shortcuts */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm space-y-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-base-content/60">
              Learning Shortcuts
            </h3>
            <div className="flex flex-col gap-2 pt-1">
              <Link
                to="/student/tutors"
                className="btn btn-outline btn-sm justify-start font-semibold text-xs gap-2"
              >
                <Search className="h-3.5 w-3.5" /> Find & Book Tutors
              </Link>
              <Link
                to="/student/bookings"
                className="btn btn-outline btn-sm justify-start font-semibold text-xs gap-2"
              >
                <CalendarDays className="h-3.5 w-3.5" /> My Session Bookings
              </Link>
              <Link
                to="/student/reviews"
                className="btn btn-outline btn-sm justify-start font-semibold text-xs gap-2"
              >
                <Star className="h-3.5 w-3.5" /> My Reviews & Ratings
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Profile & Change Password Forms */}
        <div className="space-y-6 lg:col-span-2">
          {/* Edit Profile Form */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-base-content">
              Edit Account Identity
            </h3>
            <p className="mt-0.5 text-xs text-base-content/60">
              Update your public display name. (Email address is linked to your
              login credentials).
            </p>

            {nameSuccess && (
              <div className="alert alert-success text-xs mt-4">
                <span>{nameSuccess}</span>
              </div>
            )}
            {nameError && (
              <div className="alert alert-error text-xs mt-4">
                <span>{nameError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateName} className="mt-4 space-y-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Full Name <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  minLength={2}
                  maxLength={100}
                  className="input input-bordered input-sm sm:input-md w-full"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold text-base-content/60">
                    Email Address
                  </span>
                </label>
                <input
                  type="email"
                  value={profile?.email || ""}
                  disabled
                  className="input input-bordered input-sm sm:input-md w-full bg-base-200/50 cursor-not-allowed text-base-content/60"
                />
                <span className="text-[11px] text-base-content/50 mt-1">
                  Account email address cannot be changed directly.
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={nameSubmitting || name.trim() === profile?.name}
                  className="btn btn-primary btn-sm sm:btn-md font-bold"
                >
                  {nameSubmitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-base-content">
              Security & Password
            </h3>
            <p className="mt-0.5 text-xs text-base-content/60">
              Ensure your account remains safe by using a strong, unique password
              (at least 8 characters).
            </p>

            {passwordSuccess && (
              <div className="alert alert-success text-xs mt-4">
                <span>{passwordSuccess}</span>
              </div>
            )}
            {passwordError && (
              <div className="alert alert-error text-xs mt-4">
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Current Password <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                  className="input input-bordered input-sm sm:input-md w-full"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-bold">
                      New Password <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    className="input input-bordered input-sm sm:input-md w-full"
                  />
                </div>

                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-bold">
                      Confirm New Password <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    minLength={8}
                    className="input input-bordered input-sm sm:input-md w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="btn btn-outline btn-sm sm:btn-md font-bold"
                >
                  {passwordSubmitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Update Password"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
