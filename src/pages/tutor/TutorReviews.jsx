import { useState, useEffect } from "react";
import { Star, MessageSquare } from "lucide-react";
import api from "../../services/api";
import Pagination from "../../Components/portal/Pagination";

export default function TutorReviews() {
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

  // All-time review statistics (accurate across all pages)
  const [stats, setStats] = useState({
    total: 0,
    averageRating: "0.0",
    ratingCounts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    loading: true,
  });

  // 1. Fetch all-time statistics across all pages (max backend limit: 100 per request)
  useEffect(() => {
    let isMounted = true;

    const fetchAllTimeStats = async () => {
      try {
        const firstRes = await api.get("/reviews/received", {
          params: { page: 1, limit: 100 },
        });

        if (!isMounted) return;

        const allReviews = [...(firstRes.data?.data || [])];
        const totalPages = firstRes.data?.pagination?.totalPages || 1;
        const totalCount = firstRes.data?.pagination?.total ?? allReviews.length;

        if (totalPages > 1) {
          const pagePromises = [];
          for (let p = 2; p <= totalPages; p++) {
            pagePromises.push(
              api.get("/reviews/received", { params: { page: p, limit: 100 } })
            );
          }
          const additionalResults = await Promise.all(pagePromises);
          if (!isMounted) return;

          additionalResults.forEach((r) => {
            if (r.data?.data) {
              allReviews.push(...r.data.data);
            }
          });
        }

        const totalReviews = allReviews.length;
        const averageRating =
          totalReviews > 0
            ? (
                allReviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
                totalReviews
              ).toFixed(1)
            : "0.0";

        const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        allReviews.forEach((r) => {
          const val = Number(r.rating);
          if (ratingCounts[val] !== undefined) {
            ratingCounts[val]++;
          }
        });

        setStats({
          total: totalCount,
          averageRating,
          ratingCounts,
          loading: false,
        });
      } catch (err) {
        if (isMounted) {
          console.error("Failed to compute all-time review statistics:", err);
          setStats((prev) => ({ ...prev, loading: false }));
        }
      }
    };

    fetchAllTimeStats();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // 2. Fetch paginated review feed (10 items per page)
  useEffect(() => {
    let isMounted = true;

    const fetchReceivedReviews = async () => {
      try {
        setError(null);
        setLoading(true);

        const res = await api.get("/reviews/received", {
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
            err.response?.data?.message ||
              "Failed to load received student reviews."
          );
          setLoading(false);
        }
      }
    };

    fetchReceivedReviews();

    return () => {
      isMounted = false;
    };
  }, [page, refreshKey]);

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
            Student Reviews & Feedback
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Ratings, evaluations, and testimonials submitted by learners following
            completed sessions.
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

      {/* Summary Scorecard (Accurate All-Time Statistics) */}
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        {stats.loading ? (
          <div className="flex items-center justify-center p-8">
            <span className="loading loading-spinner loading-md text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Average Rating Block */}
            <div className="flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-base-200">
              <span className="text-4xl sm:text-5xl font-extrabold text-base-content">
                {stats.averageRating}
              </span>
              <div className="mt-2 flex items-center gap-1 text-warning">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i <= Math.round(Number(stats.averageRating))
                        ? "fill-amber-400 text-amber-400"
                        : "text-base-300"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-base-content/60">
                All-time average from {stats.total} evaluation
                {stats.total === 1 ? "" : "s"}
              </p>
            </div>

            {/* Rating Breakdown Bars */}
            <div className="space-y-1.5 md:col-span-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.ratingCounts[star] || 0;
                const percent = stats.total > 0 ? (count / stats.total) * 100 : 0;

                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-12 font-bold text-base-content/70">
                      {star} Stars
                    </span>
                    <div className="flex-1 bg-base-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-warning h-full rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-14 text-right font-medium text-base-content/60">
                      {count} ({Math.round(percent)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Reviews Feed Card */}
      <div className="rounded-2xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        <div className="border-b border-base-200 p-4 sm:p-5 flex items-center justify-between">
          <h2 className="font-bold text-sm sm:text-base text-base-content flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Received Student Feedback ({pagination.total})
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
          <div className="p-12 text-center text-base-content/60 space-y-2">
            <Star className="h-10 w-10 text-base-content/25 mx-auto" />
            <h3 className="text-base font-bold text-base-content">
              No Student Reviews Yet
            </h3>
            <p className="text-xs max-w-sm mx-auto">
              As you conduct tutoring sessions, student feedback and ratings will
              appear here to showcase your instructional excellence.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-base-200">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 hover:bg-base-200/20 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Student Identity */}
                  <div className="flex items-center gap-3">
                    {rev.student?.profileImage ? (
                      <img
                        src={rev.student.profileImage}
                        alt={rev.student.name}
                        className="h-10 w-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="avatar placeholder shrink-0">
                        <div className="h-10 w-10 rounded-full bg-primary/20 text-primary font-bold text-sm">
                          {rev.student?.name ? rev.student.name[0].toUpperCase() : "S"}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-sm text-base-content">
                        {rev.student?.name || "Student"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {renderStars(rev.rating)}
                        <span className="text-xs font-bold text-base-content">
                          {rev.rating}.0
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Date & Booking timing */}
                  <div className="text-left sm:text-right text-xs text-base-content/60">
                    <p>Submitted on {formatDate(rev.createdAt)}</p>
                    {rev.booking?.startsAt && (
                      <p className="text-[11px] text-base-content/50 mt-0.5">
                        Session: {formatDate(rev.booking.startsAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Comment Body */}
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
    </div>
  );
}
