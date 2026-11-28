import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { Star } from "lucide-react";
import api from "../services/api";
import { useAuthStore } from "../store/authStore";
import TutorBookingCard from "../Components/student/TutorBookingCard";
import TutorScheduleList from "../Components/student/TutorScheduleList";
import PublicBookingPrompt from "../Components/tutors/PublicBookingPrompt";
import { getNextAvailableDate } from "../utils/bookingSlots";

export default function PublicTutorDetails() {
  const { tutorId } = useParams();

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isStudent = isAuthenticated && user?.role === "STUDENT";

  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [existingBookings, setExistingBookings] = useState([]);
  const [busySlots, setBusySlots] = useState([]);
  const [busyRange, setBusyRange] = useState({ start: null, end: null });
  const [busySlotsLoading, setBusySlotsLoading] = useState(false);
  const [busySlotsError, setBusySlotsError] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Booking Form State (used when authenticated as student)
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchDetails = async () => {
      try {
        setError(null);
        setBusySlotsError(null);

        const today = new Date();
        const future = new Date();
        future.setDate(today.getDate() + 30);
        const startDateStr = today.toISOString().split("T")[0];
        const endDateStr = future.toISOString().split("T")[0];

        const requests = [
          api.get(`/users/${tutorId}`),
          api.get(`/reviews/tutor/${tutorId}`),
          api.get(`/tutors/${tutorId}/busy-slots?startDate=${startDateStr}&endDate=${endDateStr}`),
        ];

        // Only fetch wallet and existing bookings if authenticated as student
        if (isStudent) {
          requests.push(api.get("/wallet/me"));
          requests.push(api.get("/bookings/student"));
        }

        const [userRes, reviewRes, busySlotsRes, walletRes, bookingsRes] = await Promise.allSettled(requests);

        if (!isMounted) return;

        if (userRes.status === "fulfilled" && userRes.value.data?.data) {
          const tutorData = userRes.value.data.data;
          setTutor(tutorData);
          const subjects = tutorData.tutorProfile?.subjects || [];
          if (subjects.length > 0) {
            setSelectedSubjectId(subjects[0].id);
          }
          const avail =
            tutorData.tutorProfile?.availabilitySlots ||
            tutorData.tutorProfile?.availabilities ||
            tutorData.availabilitySlots ||
            tutorData.availabilities ||
            [];
          if (avail.length > 0) {
            setBookingDate(getNextAvailableDate(avail));
          }
        } else {
          throw new Error(
            userRes.reason?.response?.data?.message ||
              "Failed to load instructor profile"
          );
        }

        if (reviewRes.status === "fulfilled") {
          setReviews(reviewRes.value.data?.data || []);
        }

        if (busySlotsRes && busySlotsRes.status === "fulfilled" && busySlotsRes.value.data?.data) {
          setBusySlots(busySlotsRes.value.data.data);
          setBusyRange({ start: startDateStr, end: endDateStr });
          setBusySlotsError(null);
        } else if (busySlotsRes && busySlotsRes.status === "rejected") {
          setBusySlotsError(
            busySlotsRes.reason?.response?.data?.message ||
              "Unable to sync live tutor schedule. Bookings are temporarily paused to prevent scheduling conflicts."
          );
        }

        if (walletRes && walletRes.status === "fulfilled") {
          setWallet(walletRes.value.data?.data || null);
        }

        if (bookingsRes && bookingsRes.status === "fulfilled") {
          setExistingBookings(bookingsRes.value.data?.data || []);
        }

        setLoading(false);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load instructor details");
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [tutorId, refreshKey, isStudent]);

  // Dynamically sync busy slots when user selects a date outside currently fetched range (e.g. beyond 30 days)
  useEffect(() => {
    if (!tutorId || !bookingDate) return;

    const isCovered =
      busyRange.start &&
      busyRange.end &&
      bookingDate >= busyRange.start &&
      bookingDate <= busyRange.end;

    if (isCovered) return;

    let isMounted = true;
    const fetchRange = async () => {
      try {
        setBusySlotsLoading(true);
        const sel = new Date(`${bookingDate}T00:00:00Z`);
        const rangeStart = new Date(sel);
        rangeStart.setDate(rangeStart.getDate() - 7);
        const rangeEnd = new Date(sel);
        rangeEnd.setDate(rangeEnd.getDate() + 30);

        const startStr = rangeStart.toISOString().split("T")[0];
        const endStr = rangeEnd.toISOString().split("T")[0];

        const res = await api.get(
          `/tutors/${tutorId}/busy-slots?startDate=${startStr}&endDate=${endStr}`
        );

        if (!isMounted) return;

        if (res.data?.data) {
          setBusySlots((prev) => {
            const existingKeys = new Set(prev.map((s) => `${s.startsAt}-${s.endsAt}`));
            const merged = [...prev];
            for (const s of res.data.data) {
              const k = `${s.startsAt}-${s.endsAt}`;
              if (!existingKeys.has(k)) {
                merged.push(s);
                existingKeys.add(k);
              }
            }
            return merged;
          });
          setBusyRange({ start: startStr, end: endStr });
          setBusySlotsError(null);
        }
      } catch (err) {
        if (isMounted) {
          setBusySlotsError(
            err.response?.data?.message ||
              "Unable to sync live tutor schedule for the selected date. Booking is paused to prevent collisions."
          );
        }
      } finally {
        if (isMounted) {
          setBusySlotsLoading(false);
        }
      }
    };

    fetchRange();

    return () => {
      isMounted = false;
    };
  }, [tutorId, bookingDate, busyRange]);

  // Hourly rate & total coin calculation
  const hourlyRate = tutor?.tutorProfile?.hourlyRateCoins || 0;
  const estimatedCost = Math.ceil((hourlyRate * Number(durationMinutes)) / 60);
  const availableCoins = wallet ? Number(wallet.availableCoins) : 0;
  const hasSufficientCoins = availableCoins >= estimatedCost;

  // Handle Booking Submission (Student only)
  const handleBookingSubmit = async (e, slotOverride) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);

    const slotToBook = slotOverride || selectedSlot;

    if (!selectedSubjectId) {
      setBookingError("Please select a subject for the session.");
      return;
    }

    if (!slotToBook) {
      setBookingError("Please select an available time slot.");
      return;
    }

    try {
      setBookingSubmitting(true);

      await api.post("/bookings", {
        tutorId,
        subjectId: selectedSubjectId,
        startsAt: slotToBook.startsAt,
        endsAt: slotToBook.endsAt,
      });

      setBookingSuccess(
        `Session successfully requested! ${estimatedCost} coins have been held in escrow.`
      );
      setSelectedSlot(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setBookingError(
          "This slot was just booked by another student. Please select another time slot."
        );
      } else {
        setBookingError(
          err.response?.data?.message ||
            "Failed to request session. Please check schedule availability and coin balance."
        );
      }
    } finally {
      setBookingSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-2xl bg-base-200" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 animate-pulse rounded-2xl bg-base-200 lg:col-span-2" />
          <div className="h-96 animate-pulse rounded-2xl bg-base-200" />
        </div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="space-y-4">
        <div className="alert alert-error rounded-2xl shadow-xs">
          <span>{error || "Instructor not found"}</span>
          <Link to="/tutors" className="btn btn-xs btn-outline font-bold">
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const profile = tutor.tutorProfile || {};
  const subjects = profile.subjects || [];
  const availabilitySlots =
    profile.availabilitySlots ||
    profile.availabilities ||
    tutor.availabilitySlots ||
    tutor.availabilities ||
    [];

  return (
    <div className="space-y-6">
      {/* Breadcrumbs Navigation */}
      <div className="flex items-center gap-2 text-xs text-base-content/60">
        <Link to="/tutors" className="hover:text-primary transition-colors">
          Browse Instructors
        </Link>
        <span>/</span>
        <span className="text-base-content font-semibold">{tutor.name}</span>
      </div>

      {/* Main Grid: Left Column Details & Right Column Booking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Instructor Identity, Bio, Schedule, Reviews */}
        <div className="space-y-6 lg:col-span-2">
          {/* Header Card */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                {tutor.profileImage ? (
                  <img
                    src={tutor.profileImage}
                    alt={tutor.name}
                    className="h-20 w-20 rounded-full object-cover shrink-0 border-2 border-primary/20"
                  />
                ) : (
                  <div className="avatar placeholder shrink-0">
                    <div className="h-20 w-20 rounded-full bg-primary/10 text-primary font-extrabold text-2xl">
                      {tutor.name ? tutor.name.charAt(0).toUpperCase() : "T"}
                    </div>
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-extrabold text-base-content">
                    {tutor.name}
                  </h1>
                  <p className="text-xs text-base-content/60 mt-0.5">
                    {tutor.email}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {profile.ratingAverage !== undefined
                        ? Number(profile.ratingAverage).toFixed(1)
                        : "0.0"}
                    </span>
                    <span className="text-base-content/40">•</span>
                    <span className="text-base-content/60">
                      {reviews.length} student review{reviews.length === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-center shrink-0">
                <span className="text-xs text-base-content/60 uppercase font-semibold">
                  Hourly Rate
                </span>
                <p className="text-2xl font-black text-primary mt-0.5 tabular-nums">
                  {hourlyRate} coins
                </p>
                <span className="text-[11px] text-base-content/60">
                  / 60 minutes
                </span>
              </div>
            </div>

            {/* Bio */}
            <div className="mt-6 pt-6 border-t border-base-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/60">
                About the Instructor
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/80 whitespace-pre-line">
                {profile.bio || "No professional bio provided yet."}
              </p>
            </div>

            {/* Subjects Taught */}
            {subjects.length > 0 && (
              <div className="mt-6 pt-6 border-t border-base-200">
                <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/60">
                  Subjects Taught
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {subjects.map((sub) => (
                    <span
                      key={sub.id}
                      className="badge badge-primary badge-outline font-semibold text-xs py-3 px-3"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Weekly Availability Schedule */}
          <TutorScheduleList availabilitySlots={availabilitySlots} />

          {/* Reviews List */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs">
            <h2 className="text-base font-bold text-base-content flex items-center justify-between border-b border-base-200 pb-3">
              <span>Student Reviews & Feedback</span>
              <span className="text-xs font-normal text-base-content/60">
                {reviews.length} evaluation{reviews.length === 1 ? "" : "s"}
              </span>
            </h2>

            {reviews.length === 0 ? (
              <p className="mt-4 text-xs text-base-content/60 text-center py-6">
                No student reviews published for this instructor yet.
              </p>
            ) : (
              <div className="mt-4 divide-y border-base-200">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-base-300"
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-xs font-bold text-base-content">
                          {rev.student?.name || "Student"}
                        </span>
                      </div>
                      <span className="text-[11px] text-base-content/50">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="mt-2 text-xs leading-relaxed text-base-content/75">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Booking Card / Prompt */}
        <div>
          {isStudent ? (
            <TutorBookingCard
              tutorName={tutor.name}
              subjects={subjects}
              selectedSubjectId={selectedSubjectId}
              setSelectedSubjectId={setSelectedSubjectId}
              availabilities={availabilitySlots}
              existingBookings={existingBookings}
              busySlots={busySlots}
              busySlotsLoading={busySlotsLoading}
              busySlotsError={busySlotsError}
              bookingDate={bookingDate}
              setBookingDate={setBookingDate}
              durationMinutes={durationMinutes}
              setDurationMinutes={setDurationMinutes}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              hourlyRate={hourlyRate}
              estimatedCost={estimatedCost}
              availableCoins={availableCoins}
              hasSufficientCoins={hasSufficientCoins}
              onSubmit={handleBookingSubmit}
              submitting={bookingSubmitting}
              successMessage={bookingSuccess}
              errorMessage={bookingError}
            />
          ) : isAuthenticated ? (
            <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm sticky top-24 space-y-4">
              <span className="badge badge-warning badge-sm font-bold uppercase">
                Account Notice
              </span>
              <h3 className="text-base font-bold text-base-content">
                Student Account Required
              </h3>
              <p className="text-xs leading-relaxed text-base-content/70">
                You are currently signed in as an {user?.role?.toLowerCase()}. Only student accounts can schedule 1-on-1 sessions.
              </p>
              <Link
                to={user?.role === "TUTOR" ? "/tutor/dashboard" : "/admin/dashboard"}
                className="btn btn-outline btn-sm w-full font-bold rounded-xl"
              >
                Go to Your Dashboard →
              </Link>
            </div>
          ) : (
            <PublicBookingPrompt
              tutorId={tutorId}
              hourlyRate={hourlyRate}
              tutorName={tutor.name}
            />
          )}
        </div>
      </div>
    </div>
  );
}
