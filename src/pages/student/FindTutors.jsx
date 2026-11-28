import { useState, useEffect } from "react";
import { Search, RotateCcw } from "lucide-react";
import api from "../../services/api";
import TutorFilterBar from "../../Components/student/TutorFilterBar";
import TutorCard from "../../Components/student/TutorCard";
import Pagination from "../../Components/portal/Pagination";

export default function FindTutors() {
  const [tutors, setTutors] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Filter form state
  const [searchInput, setSearchInput] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [minRateInput, setMinRateInput] = useState("");
  const [maxRateInput, setMaxRateInput] = useState("");
  const [page, setPage] = useState(1);

  // Active applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    subjectId: "",
    minRate: "",
    maxRate: "",
  });

  // Fetch subjects once for the dropdown
  useEffect(() => {
    let isMounted = true;
    const fetchSubjects = async () => {
      try {
        const res = await api.get("/subjects");
        if (isMounted && res.data?.data) {
          setSubjects(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load subjects:", err);
      }
    };
    fetchSubjects();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch tutors based on active filters and page
  useEffect(() => {
    let isMounted = true;

    const fetchTutors = async () => {
      try {
        setError(null);
        const params = {
          page,
          limit: 9,
        };

        if (appliedFilters.search.trim()) {
          params.search = appliedFilters.search.trim();
        }
        if (appliedFilters.subjectId) {
          params.subjectId = appliedFilters.subjectId;
        }
        if (appliedFilters.minRate !== "") {
          params.minRate = Number(appliedFilters.minRate);
        }
        if (appliedFilters.maxRate !== "") {
          params.maxRate = Number(appliedFilters.maxRate);
        }

        const res = await api.get("/tutors", { params });

        if (isMounted) {
          const tutorData = res.data?.data || [];
          const pagData = res.data?.pagination || {};
          setTutors(tutorData);
          setPagination({
            page: pagData.page || page,
            limit: pagData.limit || 9,
            total: pagData.total ?? pagData.totalTutors ?? tutorData.length,
            totalPages: pagData.totalPages || 1,
          });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load tutors. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchTutors();

    return () => {
      isMounted = false;
    };
  }, [appliedFilters, page, refreshKey]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedFilters({
      search: searchInput,
      subjectId: selectedSubject,
      minRate: minRateInput,
      maxRate: maxRateInput,
    });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSelectedSubject("");
    setMinRateInput("");
    setMaxRateInput("");
    setPage(1);
    setAppliedFilters({
      search: "",
      subjectId: "",
      minRate: "",
      maxRate: "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
                Discover Expert Tutors
              </h1>
              <span className="badge badge-primary badge-sm font-semibold">
                Catalog
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-base-content/70">
              Browse verified instructors, inspect weekly availability slots, and book 1-on-1 sessions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="btn btn-outline btn-sm font-semibold rounded-xl self-start sm:self-auto gap-1.5"
          >
            <RotateCcw className="h-4 w-4" /> Refresh List
          </button>
        </div>
      </div>

      {/* Filter Bar Component */}
      <TutorFilterBar
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        selectedSubject={selectedSubject}
        setSelectedSubject={setSelectedSubject}
        minRateInput={minRateInput}
        setMinRateInput={setMinRateInput}
        maxRateInput={maxRateInput}
        setMaxRateInput={setMaxRateInput}
        subjects={subjects}
        onSubmit={handleFilterSubmit}
        onReset={handleResetFilters}
        loading={loading}
      />

      {/* Error state */}
      {error && (
        <div className="alert alert-error rounded-2xl shadow-xs">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="btn btn-xs btn-outline font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Catalog View */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs"
            />
          ))}
        </div>
      ) : tutors.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-12 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-base-200 text-base-content/40">
            <Search className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-base-content">
            No instructors matched your criteria
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-base-content/60 max-w-sm mx-auto">
            Try adjusting your search keywords, broadening your hourly rate range, or selecting a different subject.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-primary btn-sm font-bold rounded-xl"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tutors.map((tutor) => (
              <TutorCard key={tutor.id} tutor={tutor} />
            ))}
          </div>

          {/* Reusable Pagination */}
          <div className="rounded-2xl border border-base-300 bg-base-100 shadow-xs overflow-hidden">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(p) => setPage(p)}
              label="tutors"
            />
          </div>
        </div>
      )}
    </div>
  );
}
