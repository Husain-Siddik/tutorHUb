import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import { Star, Edit3, X } from "lucide-react";
import api from "../../services/api";
import Pagination from "../../Components/portal/Pagination";

export default function StudentReviews() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Eligible Completed Bookings for Review
  const [completedBookings, setCompletedBookings] = useState([]);
  const [eligibleBookings, setEligibleBookings] = useState([]);

  // Create Review Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  // Ref to track and clean up the success-toast timeout
  const successTimeoutRef = useRef(null);

  // Clean up success timeout on unmount
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  // 1. Fetch eligible completed sessions and exhaustively collect all reviewed booking IDs and tutor IDs
  useEffect(() => {
    let isMounted = true;

    const fetchEligibilityData = async () => {
      try {
        // Step A: Exhaustively retrieve all previously written reviews across pages (backend max limit: 100)
        const firstReviewRes = await api.get("/reviews/my", {
          params: { page: 1, limit: 100 },
        });

        if (!isMounted) return;

        const allWrittenReviews = [...(firstReviewRes.data?.data || [])];
        const totalReviewPages =
          firstReviewRes.data?.pagination?.totalPages || 1;

        if (totalReviewPages > 1) {
          const pagePromises = [];
          for (let p = 2; p <= totalReviewPages; p++) {
            pagePromises.push(
              api.get("/reviews/my", { params: { page: p, limit: 100 } })
            );
          }
          const additionalReviewRes = await Promise.all(pagePromises);
          if (!isMounted) return;

          additionalReviewRes.forEach((res) => {
            if (res.data?.data) {
              allWrittenReviews.push(...res.data.data);
            }
          });
        }

        // Build exhaustive sets of reviewed IDs
        const reviewedBookingIds = new Set(
          allWrittenReviews.map((r) => r.bookingId).filter(Boolean)
        );
        const reviewedTutorIds = new Set(
          allWrittenReviews.map((r) => r.tutor?.id).filter(Boolean)
        );

        // Step B: Retrieve all completed student bookings across pages (backend max limit: 100)
        const firstBookingRes = await api.get("/bookings/student", {
          params: { status: "COMPLETED", limit: 100 },
        });

        if (!isMounted) return;

        const allCompletedList = [...(firstBookingRes.data?.data || [])];
        const totalBookingPages =
          firstBookingRes.data?.pagination?.totalPages || 1;

        if (totalBookingPages > 1) {
          const bookingPagePromises = [];
          for (let p = 2; p <= totalBookingPages; p++) {
            bookingPagePromises.push(
              api.get("/bookings/student", {
                params: { status: "COMPLETED", page: p, limit: 100 },
              })
            );
          }
          const additionalBookingRes = await Promise.all(bookingPagePromises);
          if (!isMounted) return;

          additionalBookingRes.forEach((res) => {
            if (res.data?.data) {
              allCompletedList.push(...res.data.data);
            }
          });
        }

        setCompletedBookings(allCompletedList);

        // Filter: Sessions that have not yet been reviewed AND whose tutor has not been reviewed
        const unreviewed = allCompletedList.filter(
          (b) =>
            !reviewedBookingIds.has(b.id) &&
            !reviewedTutorIds.has(b.tutorId || b.tutor?.id)
        );
        setEligibleBookings(unreviewed);
      } catch (err) {
        if (isMounted) {
          console.error("Failed to determine review eligibility:", err);
        }
      }
    };

    fetchEligibilityData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // 2. Fetch visible review history paginated at 10 items per page
  useEffect(() => {
    let isMounted = true;

    const fetchPaginatedReviews = async () => {
      try {
        setError(null);
        setLoading(true);

        const res = await api.get("/reviews/my", {
          params: { page, limit: 10 },
        });

        if (isMounted) {
          const list = res.data?.data || [];
          const pag = res.data?.pagination || {};
          setReviews(list);
          setPagination({
            page: pag.page || page,
            limit: pag.limit || 10,
            total: pag.total ?? list.length,
            totalPages: pag.totalPages || 1,
          });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Failed to load reviews."
          );
          setLoading(false);
        }
      }
    };

    fetchPaginatedReviews();

    return () => {
      isMounted = false;
    };
  }, [page, refreshKey]);

  // Open Review Modal for a specific completed booking
  const handleOpenReviewModal = (booking) => {
    setSelectedBooking(booking);
    setRating(5);
    setComment("");
    setSubmitError(null);
    setModalOpen(true);
  };

  // Close Review Modal
  const handleCloseModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setSelectedBooking(null);
    setSubmitError(null);
  };

  // Handle Review Submission
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setSubmitError(null);

    const commentTrimmed = comment.trim();
    if (commentTrimmed && commentTrimmed.length < 3) {
      setSubmitError("Comment must be at least 3 characters if provided.");
      return;
    }
    if (commentTrimmed && commentTrimmed.length > 2000) {
      setSubmitError("Comment cannot exceed 2000 characters.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        bookingId: selectedBooking.id,
        rating: Number(rating),
        ...(commentTrimmed && { comment: commentTrimmed }),
      };

      await api.post("/reviews", payload);

      setSubmitSuccess(
        "Your review has been submitted successfully! Thank you for your feedback."
      );
      handleCloseModal();
      setRefreshKey((k) => k + 1);

      // Clean up previous timeout if present, then set new 5s auto-dismissal
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
      successTimeoutRef.current = setTimeout(() => {
        setSubmitSuccess(null);
        successTimeoutRef.current = null;
      }, 5000);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Failed to submit review. You may have already reviewed this tutor."
      );
    } finally {
      setSubmitting(false);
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

  const renderStars = (starCount) => {
    return (
      <div className="flex items-center gap-0.5 text-warning text-sm">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${
              i <= starCount
                ? "fill-amber-400 text-amber-400"
                : "text-base-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            My Reviews & Ratings
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Share feedback on completed tutoring sessions and help build the
            TutorHub community.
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

      {submitSuccess && (
        <div className="alert alert-success text-xs">
          <span>{submitSuccess}</span>
          <button
            type="button"
            onClick={() => {
              if (successTimeoutRef.current) {
                clearTimeout(successTimeoutRef.current);
                successTimeoutRef.current = null;
              }
              setSubmitSuccess(null);
            }}
            className="btn btn-ghost btn-xs font-bold btn-circle"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error text-xs">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="btn btn-ghost btn-xs underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Eligible Sessions Pending Review Banner / Section */}
      {eligibleBookings.length > 0 && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-primary flex items-center gap-1.5">
              <Edit3 className="h-4 w-4" /> Completed Sessions Awaiting Your Review ({eligibleBookings.length})
            </h2>
            <span className="text-[11px] text-base-content/60">
              Only completed sessions can be reviewed
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {eligibleBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-base-300 bg-base-100 p-3 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    {b.tutor?.profileImage ? (
                      <img
                        src={b.tutor.profileImage}
                        alt={b.tutor.name}
                        className="h-8 w-8 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="avatar placeholder shrink-0">
                        <div className="h-8 w-8 rounded-full bg-secondary/20 text-secondary text-xs font-bold">
                          {b.tutor?.name ? b.tutor.name[0].toUpperCase() : "T"}
                        </div>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-base-content truncate">
                        {b.tutor?.name || "Tutor"}
                      </p>
                      <p className="text-[11px] text-base-content/60 truncate">
                        {b.subject?.name || "Tutoring Session"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-base-content/60">
                    Session Date: {formatDate(b.startsAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenReviewModal(b)}
                  className="mt-3 btn btn-primary btn-xs font-bold gap-1 w-full"
                >
                  <Star className="h-3 w-3 fill-current" /> Leave Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews List Card */}
      <div className="rounded-2xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        <div className="border-b border-base-200 p-4 sm:p-5 flex items-center justify-between">
          <h2 className="font-bold text-sm sm:text-base text-base-content flex items-center gap-2">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Submitted Reviews ({pagination.total})
          </h2>
          <span className="text-xs text-base-content/60">
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 items-center">
                <div className="skeleton h-12 w-12 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-base-content/60 space-y-3">
            <Star className="h-10 w-10 text-base-content/25 mx-auto" />
            <h3 className="text-base font-bold text-base-content">
              No Reviews Written Yet
            </h3>
            <p className="text-xs max-w-sm mx-auto">
              Once you complete tutoring sessions with our verified instructors, you
              can evaluate them here to guide other learners.
            </p>
            {completedBookings.length === 0 && (
              <div className="pt-2">
                <Link to="/student/tutors" className="btn btn-primary btn-sm font-bold">
                  Discover Tutors & Book a Session
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-base-200">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 hover:bg-base-200/20 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Tutor Identity */}
                  <div className="flex items-center gap-3">
                    {rev.tutor?.profileImage ? (
                      <img
                        src={rev.tutor.profileImage}
                        alt={rev.tutor.name}
                        className="h-10 w-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="avatar placeholder shrink-0">
                        <div className="h-10 w-10 rounded-full bg-secondary/20 text-secondary font-bold text-sm">
                          {rev.tutor?.name ? rev.tutor.name[0].toUpperCase() : "T"}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-sm text-base-content">
                        {rev.tutor?.name || "Tutor"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {renderStars(rev.rating)}
                        <span className="text-xs font-bold text-base-content">
                          {rev.rating}.0
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Date & Booking status */}
                  <div className="text-left sm:text-right text-xs text-base-content/60">
                    <p>Reviewed on {formatDate(rev.createdAt)}</p>
                    {rev.booking?.startsAt && (
                      <p className="text-[11px] text-base-content/50 mt-0.5">
                        Session: {formatDate(rev.booking.startsAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Comment */}
                <div className="mt-3 bg-base-200/40 rounded-xl p-3 text-xs text-base-content/80 leading-relaxed">
                  {rev.comment ? (
                    <p>{rev.comment}</p>
                  ) : (
                    <p className="italic text-base-content/50">
                      No written comment provided.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Footer */}
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(p) => {
            setLoading(true);
            setPage(p);
          }}
          label="reviews"
        />
      </div>

      {/* Review Submission Modal */}
      {modalOpen && selectedBooking && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md">
            <div className="flex justify-between items-center border-b border-base-200 pb-3">
              <h3 className="font-bold text-base text-base-content">
                Review Tutoring Session
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={submitting}
                className="btn btn-ghost btn-circle btn-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitError && (
              <div className="alert alert-error text-xs my-3">
                <span>{submitError}</span>
              </div>
            )}

            {/* Target Booking Info */}
            <div className="mt-3 bg-base-200/50 p-3 rounded-xl flex items-center gap-3">
              {selectedBooking.tutor?.profileImage ? (
                <img
                  src={selectedBooking.tutor.profileImage}
                  alt={selectedBooking.tutor.name}
                  className="h-10 w-10 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="avatar placeholder shrink-0">
                  <div className="h-10 w-10 rounded-full bg-secondary/20 text-secondary font-bold text-sm">
                    {selectedBooking.tutor?.name
                      ? selectedBooking.tutor.name[0].toUpperCase()
                      : "T"}
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-bold text-base-content truncate">
                  {selectedBooking.tutor?.name || "Tutor"}
                </p>
                <p className="text-base-content/60 truncate">
                  {selectedBooking.subject?.name || "Session"} · Completed{" "}
                  {formatDate(selectedBooking.endsAt)}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
              {/* Star Rating Picker */}
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Rating <span className="text-error">*</span>
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="rating rating-md">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <input
                        key={star}
                        type="radio"
                        name="rating-star"
                        className="mask mask-star-2 bg-warning"
                        checked={rating === star}
                        onChange={() => setRating(star)}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-base-content/80">
                    {rating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Optional Written Comment */}
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Feedback & Comment <span className="text-base-content/50">(Optional)</span>
                  </span>
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details of your learning experience with this tutor (minimum 3 characters if provided)..."
                  rows={4}
                  maxLength={2000}
                  className="textarea textarea-bordered textarea-sm w-full leading-relaxed"
                />
                <span className="text-[11px] text-base-content/50 mt-1 text-right">
                  {comment.length} / 2000 characters
                </span>
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm font-bold"
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Submit Review"
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={handleCloseModal}
          />
        </div>
      )}
    </div>
  );
}
