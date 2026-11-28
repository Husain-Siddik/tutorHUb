import { useState, useEffect, useRef } from "react";
import { Edit3, X } from "lucide-react";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";
import ProfileImageUploader from "../../Components/portal/ProfileImageUploader";

const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function TutorProfile() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const authUserId = authUser?.id;

  // Profile data states
  const [userProfile, setUserProfile] = useState(null);
  const [tutorProfile, setTutorProfile] = useState(null);
  const [profileMissing, setProfileMissing] = useState(false);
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

  // Tutor Profile Edit State (Bio & Hourly Rate)
  const [bio, setBio] = useState("");
  const [hourlyRateCoins, setHourlyRateCoins] = useState("");
  const [tutorSubmitting, setTutorSubmitting] = useState(false);
  const [tutorSuccess, setTutorSuccess] = useState(null);
  const [tutorError, setTutorError] = useState(null);

  // Initial Profile Creation State (when 404)
  const [createBio, setCreateBio] = useState("");
  const [createRate, setCreateRate] = useState("");
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState(null);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  // Subjects Management State
  const [assignedSubjects, setAssignedSubjects] = useState([]);
  const [catalogSubjects, setCatalogSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [subjectSubmitting, setSubjectSubmitting] = useState(false);
  const [subjectError, setSubjectError] = useState(null);
  const [subjectSuccess, setSubjectSuccess] = useState(null);

  // Availability Management State
  const [availabilities, setAvailabilities] = useState([]);
  const [dayOfWeek, setDayOfWeek] = useState(1); // Monday default
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [availSubmitting, setAvailSubmitting] = useState(false);
  const [availError, setAvailError] = useState(null);
  const [availSuccess, setAvailSuccess] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadAllProfileData = async () => {
      try {
        setError(null);
        setLoading(true);

        const [userRes, tutorRes, mySubjRes, allSubjRes, availRes] =
          await Promise.allSettled([
            api.get("/users/me"),
            api.get("/tutors/profile"),
            api.get("/tutors/subjects"),
            api.get("/subjects"),
            api.get("/tutors/availability"),
          ]);

        if (!isMounted) return;

        // User profile
        let fetchedUser = null;
        if (userRes.status === "fulfilled" && userRes.value.data) {
          fetchedUser = userRes.value.data.data;
          setUserProfile(fetchedUser);
        }

        // Tutor profile
        let fetchedTutorProfile = null;
        if (tutorRes.status === "fulfilled" && tutorRes.value.data) {
          fetchedTutorProfile = tutorRes.value.data.data;
          setTutorProfile(fetchedTutorProfile);
          setProfileMissing(false);
        } else if (
          tutorRes.status === "rejected" &&
          tutorRes.reason?.response?.status === 404
        ) {
          setProfileMissing(true);
        }

        // Only sync inputs on initial mount or when explicit refreshKey increments
        if (
          !isInitializedRef.current ||
          prevRefreshKeyRef.current !== refreshKey
        ) {
          if (fetchedUser) {
            setName(fetchedUser.name || "");
          }
          if (fetchedTutorProfile) {
            setBio(fetchedTutorProfile.bio || "");
            setHourlyRateCoins(
              fetchedTutorProfile.hourlyRateCoins
                ? String(fetchedTutorProfile.hourlyRateCoins)
                : ""
            );
          }
          isInitializedRef.current = true;
          prevRefreshKeyRef.current = refreshKey;
        }

        // Tutor Subjects
        if (mySubjRes.status === "fulfilled" && mySubjRes.value.data) {
          setAssignedSubjects(mySubjRes.value.data.data || []);
        }

        // All platform subjects
        if (allSubjRes.status === "fulfilled" && allSubjRes.value.data) {
          setCatalogSubjects(allSubjRes.value.data.data || []);
        }

        // Availabilities
        if (availRes.status === "fulfilled" && availRes.value.data) {
          setAvailabilities(availRes.value.data.data || []);
        }

        setLoading(false);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load tutor profile information.");
          setLoading(false);
        }
      }
    };

    if (authUserId) {
      loadAllProfileData();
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
        setUserProfile((prev) =>
          prev ? { ...prev, name: updatedUser.name } : prev
        );
        // Avoid stale closure by reading latest user state
        setUser({ ...useAuthStore.getState().user, ...updatedUser });
      }

      setNameSuccess("Profile name updated successfully.");
    } catch (err) {
      setNameError(
        err.response?.data?.message || "Failed to update profile name."
      );
    } finally {
      setNameSubmitting(false);
    }
  };

  // Handle Create Tutor Profile (if 404)
  const handleCreateTutorProfile = async (e) => {
    e.preventDefault();
    setCreateError(null);

    const bioTrimmed = createBio.trim();
    if (bioTrimmed.length < 20 || bioTrimmed.length > 1000) {
      setCreateError("Bio must be between 20 and 1000 characters.");
      return;
    }

    const rateNum = Number(createRate);
    if (!Number.isInteger(rateNum) || rateNum <= 0) {
      setCreateError("Hourly rate must be a positive whole number.");
      return;
    }

    try {
      setCreateSubmitting(true);
      const res = await api.post("/tutors/profile", {
        bio: bioTrimmed,
        hourlyRateCoins: rateNum,
      });

      setTutorProfile(res.data?.data);
      setProfileMissing(false);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCreateError(
        err.response?.data?.message || "Failed to create tutor profile."
      );
    } finally {
      setCreateSubmitting(false);
    }
  };

  // Handle Update Tutor Profile (Bio & Hourly Rate)
  const handleUpdateTutorProfile = async (e) => {
    e.preventDefault();
    setTutorError(null);
    setTutorSuccess(null);

    const bioTrimmed = bio.trim();
    if (bioTrimmed.length < 20 || bioTrimmed.length > 1000) {
      setTutorError("Bio must be between 20 and 1000 characters.");
      return;
    }

    const rateNum = Number(hourlyRateCoins);
    if (!Number.isInteger(rateNum) || rateNum <= 0) {
      setTutorError("Hourly rate must be a positive whole number.");
      return;
    }

    try {
      setTutorSubmitting(true);
      const res = await api.patch("/tutors/profile", {
        bio: bioTrimmed,
        hourlyRateCoins: rateNum,
      });

      setTutorProfile(res.data?.data);
      setTutorSuccess("Tutor professional profile updated successfully.");
    } catch (err) {
      setTutorError(
        err.response?.data?.message || "Failed to update tutor profile."
      );
    } finally {
      setTutorSubmitting(false);
    }
  };

  // Handle Add Subject
  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    setSubjectError(null);
    setSubjectSuccess(null);

    try {
      setSubjectSubmitting(true);
      await api.post("/tutors/subjects", {
        subjectId: selectedSubjectId,
      });

      setSelectedSubjectId("");
      setSubjectSuccess("Academic subject added to your teaching profile.");
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setSubjectError(
        err.response?.data?.message ||
          "Failed to add subject. You may have already added this subject."
      );
    } finally {
      setSubjectSubmitting(false);
    }
  };

  // Handle Remove Subject
  const handleRemoveSubject = async (subjectId) => {
    setSubjectError(null);
    setSubjectSuccess(null);

    try {
      await api.delete(`/tutors/subjects/${subjectId}`);
      setSubjectSuccess("Subject removed from teaching profile.");
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setSubjectError(
        err.response?.data?.message || "Failed to remove subject."
      );
    }
  };

  // Handle Add Availability Slot
  const handleAddAvailability = async (e) => {
    e.preventDefault();
    setAvailError(null);
    setAvailSuccess(null);

    if (startTime >= endTime) {
      setAvailError("End time must be later than start time.");
      return;
    }

    try {
      setAvailSubmitting(true);
      await api.post("/tutors/availability", {
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        timezone: timezone.trim() || "Asia/Dhaka",
      });

      setAvailSuccess("Availability slot added to your schedule.");
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setAvailError(
        err.response?.data?.message ||
          "Failed to add availability. Time slot may overlap with an existing schedule."
      );
    } finally {
      setAvailSubmitting(false);
    }
  };

  // Handle Toggle Availability Active State
  const handleToggleAvailability = async (slot) => {
    try {
      await api.patch(`/tutors/availability/${slot.id}`, {
        isActive: !slot.isActive,
      });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setAvailError(
        err.response?.data?.message || "Failed to update slot status."
      );
    }
  };

  // Handle Delete Availability Slot
  const handleDeleteAvailability = async (availabilityId) => {
    try {
      await api.delete(`/tutors/availability/${availabilityId}`);
      setAvailSuccess("Availability slot removed from schedule.");
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setAvailError(
        err.response?.data?.message || "Failed to delete slot."
      );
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

  // Helper to format Prisma Time (@db.Time Date object) to "HH:mm"
  const formatTimeSlot = (timeVal) => {
    if (!timeVal) return "—";
    if (typeof timeVal === "string" && timeVal.includes("T")) {
      const d = new Date(timeVal);
      const hours = String(d.getUTCHours()).padStart(2, "0");
      const mins = String(d.getUTCMinutes()).padStart(2, "0");
      return `${hours}:${mins}`;
    }
    return String(timeVal);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="skeleton h-64 rounded-2xl" />
          <div className="skeleton h-64 lg:col-span-2 rounded-2xl" />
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

  // Filter available subjects not yet assigned to this tutor
  const assignedSubjectIds = new Set(assignedSubjects.map((s) => s.id));
  const unassignedCatalogSubjects = catalogSubjects.filter(
    (s) => !assignedSubjectIds.has(s.id)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Tutor Profile & Teaching Settings
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Define your hourly rates, teaching bio, academic subjects, and weekly
            availability calendar.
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

      {/* Setup Tutor Profile Prompt (if 404 / doesn't exist yet) */}
      {profileMissing && (
        <div className="rounded-2xl border border-warning/30 bg-warning/10 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Edit3 className="h-8 w-8 text-warning shrink-0" strokeWidth={1.5} />
            <div>
              <h2 className="text-base font-bold text-base-content">
                Complete Your Tutor Profile Setup
              </h2>
              <p className="text-xs text-base-content/70 mt-0.5">
                Before students can discover and book tutoring sessions with you,
                you must set up your hourly coin rate and an introduction bio.
              </p>
            </div>
          </div>

          {createError && (
            <div className="alert alert-error text-xs mt-4">
              <span>{createError}</span>
            </div>
          )}

          <form onSubmit={handleCreateTutorProfile} className="mt-4 space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-bold">
                  Hourly Rate (in Coins) <span className="text-error">*</span>
                </span>
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={createRate}
                onChange={(e) => setCreateRate(e.target.value)}
                placeholder="e.g. 50"
                required
                className="input input-bordered input-sm sm:input-md w-full max-w-xs"
              />
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-bold">
                  Biography & Teaching Style <span className="text-error">*</span>
                </span>
              </label>
              <textarea
                value={createBio}
                onChange={(e) => setCreateBio(e.target.value)}
                placeholder="Describe your qualifications, teaching methodology, and subject expertise (20 - 1000 characters)..."
                required
                minLength={20}
                maxLength={1000}
                rows={4}
                className="textarea textarea-bordered textarea-sm w-full leading-relaxed"
              />
              <span className="text-[11px] text-base-content/50 mt-1">
                {createBio.length} / 1000 characters
              </span>
            </div>

            <button
              type="submit"
              disabled={createSubmitting}
              className="btn btn-primary btn-sm font-bold"
            >
              {createSubmitting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                "Create Tutor Profile"
              )}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Identity & Account Overview */}
        <div className="space-y-6">
          {/* Identity Card */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <ProfileImageUploader
                currentImage={userProfile?.profileImage}
                userName={userProfile?.name}
                accentColor="secondary"
                onUploadSuccess={(updated) => {
                  setUserProfile((prev) =>
                    prev ? { ...prev, profileImage: updated.profileImage } : prev
                  );
                }}
              />

              <h2 className="mt-4 text-lg font-bold text-base-content">
                {userProfile?.name}
              </h2>
              <p className="text-xs text-base-content/60">{userProfile?.email}</p>

              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <span className="badge badge-secondary badge-sm font-semibold">
                  TUTOR
                </span>
                <span
                  className={`badge badge-sm font-semibold ${
                    tutorProfile?.isVerified
                      ? "badge-accent"
                      : "badge-ghost text-base-content/60"
                  }`}
                >
                  {tutorProfile?.isVerified
                    ? "Verified Instructor"
                    : "Standard Instructor"}
                </span>
              </div>
            </div>

            <div className="mt-6 border-t border-base-200 pt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-base-content/60">Rate per hour</span>
                <span className="font-bold text-primary">
                  {tutorProfile?.hourlyRateCoins
                    ? `${tutorProfile.hourlyRateCoins} Coins`
                    : "Not set"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-base-content/60">Teaching Subjects</span>
                <span className="font-semibold text-base-content/80">
                  {assignedSubjects.length} subjects
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-base-content/60">Schedule Slots</span>
                <span className="font-semibold text-base-content/80">
                  {availabilities.length} active slots
                </span>
              </div>
            </div>
          </div>

          {/* Quick Display Name Edit */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-base-content">
              Update Display Name
            </h3>
            {nameSuccess && (
              <div className="alert alert-success text-xs mt-3">
                <span>{nameSuccess}</span>
              </div>
            )}
            {nameError && (
              <div className="alert alert-error text-xs mt-3">
                <span>{nameError}</span>
              </div>
            )}
            <form onSubmit={handleUpdateName} className="mt-3 space-y-3">
              <div className="form-control">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  minLength={2}
                  maxLength={100}
                  className="input input-bordered input-sm w-full"
                />
              </div>
              <button
                type="submit"
                disabled={nameSubmitting || name.trim() === userProfile?.name}
                className="btn btn-outline btn-sm font-bold w-full"
              >
                {nameSubmitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Update Name"
                )}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-base-content">
              Security Credentials
            </h3>
            {passwordSuccess && (
              <div className="alert alert-success text-xs mt-3">
                <span>{passwordSuccess}</span>
              </div>
            )}
            {passwordError && (
              <div className="alert alert-error text-xs mt-3">
                <span>{passwordError}</span>
              </div>
            )}
            <form onSubmit={handleChangePassword} className="mt-3 space-y-3">
              <div className="form-control">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  required
                  className="input input-bordered input-sm w-full"
                />
              </div>
              <div className="form-control">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (8+ chars)"
                  required
                  minLength={8}
                  className="input input-bordered input-sm w-full"
                />
              </div>
              <div className="form-control">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  minLength={8}
                  className="input input-bordered input-sm w-full"
                />
              </div>
              <button
                type="submit"
                disabled={passwordSubmitting}
                className="btn btn-outline btn-sm font-bold w-full"
              >
                {passwordSubmitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Change Password"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Professional Profile, Subjects, Availability */}
        <div className="space-y-6 lg:col-span-2">
          {/* Professional Details Form (Rate & Bio) */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-base-content">
              Professional Details & Hourly Rate
            </h3>
            <p className="mt-0.5 text-xs text-base-content/60">
              Set your coin compensation per hour and present your background to
              students.
            </p>

            {tutorSuccess && (
              <div className="alert alert-success text-xs mt-4">
                <span>{tutorSuccess}</span>
              </div>
            )}
            {tutorError && (
              <div className="alert alert-error text-xs mt-4">
                <span>{tutorError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateTutorProfile} className="mt-4 space-y-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Hourly Rate (Coins) <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={hourlyRateCoins}
                  onChange={(e) => setHourlyRateCoins(e.target.value)}
                  placeholder="e.g. 50"
                  required
                  className="input input-bordered input-sm sm:input-md w-full max-w-xs"
                />
                <span className="text-[11px] text-base-content/50 mt-1">
                  Students will be charged this amount per 60 minutes of tutoring.
                </span>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Instructor Biography <span className="text-error">*</span>
                  </span>
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Your educational background, certifications, and teaching philosophy (20 - 1000 characters)..."
                  required
                  minLength={20}
                  maxLength={1000}
                  rows={4}
                  className="textarea textarea-bordered textarea-sm w-full leading-relaxed"
                />
                <span className="text-[11px] text-base-content/50 mt-1 text-right">
                  {bio.length} / 1000 characters
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={tutorSubmitting}
                  className="btn btn-primary btn-sm sm:btn-md font-bold"
                >
                  {tutorSubmitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Save Professional Profile"
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Subjects Management */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-base-content flex items-center justify-between">
              <span>Academic Teaching Subjects ({assignedSubjects.length})</span>
            </h3>
            <p className="mt-0.5 text-xs text-base-content/60">
              Select disciplines from the official catalog that you are qualified to
              teach.
            </p>

            {subjectSuccess && (
              <div className="alert alert-success text-xs mt-4">
                <span>{subjectSuccess}</span>
              </div>
            )}
            {subjectError && (
              <div className="alert alert-error text-xs mt-4">
                <span>{subjectError}</span>
              </div>
            )}

            {/* Add Subject Bar */}
            <form
              onSubmit={handleAddSubject}
              className="mt-4 flex flex-col sm:flex-row gap-2"
            >
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="select select-bordered select-sm flex-1"
                disabled={unassignedCatalogSubjects.length === 0}
              >
                <option value="">
                  {unassignedCatalogSubjects.length === 0
                    ? "All available subjects added"
                    : "Select a subject to teach..."}
                </option>
                {unassignedCatalogSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!selectedSubjectId || subjectSubmitting}
                className="btn btn-secondary btn-sm font-bold gap-1"
              >
                {subjectSubmitting ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "+ Add Subject"
                )}
              </button>
            </form>

            {/* Assigned Subjects Badges / List */}
            <div className="mt-4">
              {assignedSubjects.length === 0 ? (
                <div className="p-4 rounded-xl bg-base-200/40 text-center text-xs text-base-content/60">
                  No subjects assigned yet. Please add at least one subject so
                  students can find you.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {assignedSubjects.map((sub) => (
                    <div
                      key={sub.id}
                      className="badge badge-lg gap-2 py-3 px-3 bg-base-200 border border-base-300 text-xs font-bold text-base-content"
                    >
                      <span>{sub.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(sub.id)}
                        className="btn btn-ghost btn-circle btn-xs text-error hover:bg-error/20"
                        title="Remove subject"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Availability Schedule */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-base-content">
              Weekly Teaching Availability ({availabilities.length} slots)
            </h3>
            <p className="mt-0.5 text-xs text-base-content/60">
              Students can book sessions only during your designated active
              availability windows.
            </p>

            {availSuccess && (
              <div className="alert alert-success text-xs mt-4">
                <span>{availSuccess}</span>
              </div>
            )}
            {availError && (
              <div className="alert alert-error text-xs mt-4">
                <span>{availError}</span>
              </div>
            )}

            {/* Add Availability Form */}
            <form
              onSubmit={handleAddAvailability}
              className="mt-4 rounded-xl border border-base-200 bg-base-200/30 p-4 space-y-3"
            >
              <span className="text-xs font-bold text-base-content block">
                + Add Time Slot
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="form-control">
                  <label className="label py-0.5">
                    <span className="label-text text-[11px] font-bold">Day</span>
                  </label>
                  <select
                    value={dayOfWeek}
                    onChange={(e) => setDayOfWeek(e.target.value)}
                    className="select select-bordered select-xs w-full"
                  >
                    {DAYS_OF_WEEK.map((d, index) => (
                      <option key={index} value={index}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-control">
                  <label className="label py-0.5">
                    <span className="label-text text-[11px] font-bold">Start Time</span>
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="input input-bordered input-xs w-full"
                  />
                </div>

                <div className="form-control">
                  <label className="label py-0.5">
                    <span className="label-text text-[11px] font-bold">End Time</span>
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="input input-bordered input-xs w-full"
                  />
                </div>

                <div className="form-control">
                  <label className="label py-0.5">
                    <span className="label-text text-[11px] font-bold">Timezone</span>
                  </label>
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    placeholder="Asia/Dhaka"
                    required
                    className="input input-bordered input-xs w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={availSubmitting}
                  className="btn btn-primary btn-xs font-bold"
                >
                  {availSubmitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Save Time Slot"
                  )}
                </button>
              </div>
            </form>

            {/* List of Current Slots */}
            <div className="mt-4 overflow-x-auto">
              {availabilities.length === 0 ? (
                <div className="p-4 rounded-xl bg-base-200/40 text-center text-xs text-base-content/60">
                  No availability slots configured. Add your available hours above.
                </div>
              ) : (
                <table className="table table-sm">
                  <thead>
                    <tr className="text-[11px] uppercase text-base-content/60">
                      <th>Day</th>
                      <th>Time Window</th>
                      <th>Timezone</th>
                      <th>Status</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {availabilities.map((slot) => (
                      <tr key={slot.id} className="text-xs">
                        <td className="font-bold">
                          {DAYS_OF_WEEK[slot.dayOfWeek]}
                        </td>
                        <td>
                          {formatTimeSlot(slot.startTime)} -{" "}
                          {formatTimeSlot(slot.endTime)}
                        </td>
                        <td className="text-base-content/60">{slot.timezone}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(slot)}
                            className={`badge badge-sm cursor-pointer font-semibold ${
                              slot.isActive ? "badge-success" : "badge-ghost"
                            }`}
                          >
                            {slot.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteAvailability(slot.id)}
                            className="btn btn-ghost btn-xs text-error font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
