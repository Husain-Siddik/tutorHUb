import { Search } from "lucide-react";

export default function TutorFilterBar({
  searchInput,
  setSearchInput,
  selectedSubject,
  setSelectedSubject,
  minRateInput,
  setMinRateInput,
  maxRateInput,
  setMaxRateInput,
  subjects = [],
  onSubmit,
  onReset,
  loading = false,
}) {
  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-xs">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Keyword Search */}
          <div className="form-control">
            <label className="label py-1" htmlFor="tutor-search">
              <span className="label-text text-xs font-semibold text-base-content/80">
                Keyword / Name
              </span>
            </label>
            <input
              id="tutor-search"
              type="text"
              placeholder="Search by name or keyword..."
              className="input input-bordered input-sm sm:input-md w-full rounded-xl focus:border-primary"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          {/* Subject Filter */}
          <div className="form-control">
            <label className="label py-1" htmlFor="tutor-subject">
              <span className="label-text text-xs font-semibold text-base-content/80">
                Subject
              </span>
            </label>
            <select
              id="tutor-subject"
              className="select select-bordered select-sm sm:select-md w-full rounded-xl focus:border-primary"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Min Hourly Rate */}
          <div className="form-control">
            <label className="label py-1" htmlFor="min-rate">
              <span className="label-text text-xs font-semibold text-base-content/80">
                Min Coins / hr
              </span>
            </label>
            <input
              id="min-rate"
              type="number"
              min="0"
              placeholder="Min rate (coins)"
              className="input input-bordered input-sm sm:input-md w-full rounded-xl focus:border-primary"
              value={minRateInput}
              onChange={(e) => setMinRateInput(e.target.value)}
            />
          </div>

          {/* Max Hourly Rate */}
          <div className="form-control">
            <label className="label py-1" htmlFor="max-rate">
              <span className="label-text text-xs font-semibold text-base-content/80">
                Max Coins / hr
              </span>
            </label>
            <input
              id="max-rate"
              type="number"
              min="0"
              placeholder="Max rate (coins)"
              className="input input-bordered input-sm sm:input-md w-full rounded-xl focus:border-primary"
              value={maxRateInput}
              onChange={(e) => setMaxRateInput(e.target.value)}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-base-200">
          <button
            type="button"
            onClick={onReset}
            className="btn btn-ghost btn-sm font-semibold rounded-xl"
            disabled={loading}
          >
            Reset Filters
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-sm font-bold rounded-xl shadow-xs"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-xs" /> Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" /> Filter Tutors
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
