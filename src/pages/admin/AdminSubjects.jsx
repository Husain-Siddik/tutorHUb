import { useState, useEffect } from "react";
import { BookOpen } from "lucide-react";
import api from "../../services/api";

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal States: Create / Edit / Delete
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDesc, setCreateDesc] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState(null);

  const [editingSubject, setEditingSubject] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState(null);

  const [deletingSubject, setDeletingSubject] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchSubjects = async () => {
      try {
        setError(null);
        const res = await api.get("/subjects");
        if (isMounted) {
          setSubjects(res.data?.data || []);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load academic subjects. Please try again."
          );
          setLoading(false);
        }
      }
    };

    fetchSubjects();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Handle Create Subject
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError(null);

    const nameTrimmed = createName.trim();
    if (nameTrimmed.length < 2 || nameTrimmed.length > 100) {
      setCreateError("Subject name must be between 2 and 100 characters.");
      return;
    }

    try {
      setCreateLoading(true);
      const payload = {
        name: nameTrimmed,
        ...(createDesc.trim() && { description: createDesc.trim() }),
      };

      await api.post("/subjects", payload);

      setCreateModalOpen(false);
      setCreateName("");
      setCreateDesc("");
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCreateError(
        err.response?.data?.message ||
          "Failed to create subject. Please check if the name already exists."
      );
    } finally {
      setCreateLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (subject) => {
    setEditingSubject(subject);
    setEditName(subject.name || "");
    setEditDesc(subject.description || "");
    setEditError(null);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingSubject) return;
    setEditError(null);

    const nameTrimmed = editName.trim();
    if (nameTrimmed.length < 2 || nameTrimmed.length > 100) {
      setEditError("Subject name must be between 2 and 100 characters.");
      return;
    }

    try {
      setEditLoading(true);
      const payload = {
        name: nameTrimmed,
        description: editDesc.trim() || undefined,
      };

      await api.patch(`/subjects/${editingSubject.id}`, payload);

      setEditingSubject(null);
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setEditError(
        err.response?.data?.message ||
          "Failed to update subject. Please check if another subject uses this name."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // Handle Delete Confirm
  const handleDeleteConfirm = async () => {
    if (!deletingSubject) return;
    setDeleteError(null);

    try {
      setDeleteLoading(true);
      await api.delete(`/subjects/${deletingSubject.id}`);

      setDeletingSubject(null);
      setLoading(true);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          "Cannot delete subject. It may have tutors assigned or active bookings."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Academic Subjects Catalog
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Define and manage learning subjects and disciplines available for
            tutors to teach and students to discover.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCreateModalOpen(true);
              setCreateName("");
              setCreateDesc("");
              setCreateError(null);
            }}
            className="btn btn-primary btn-sm font-bold gap-1.5"
          >
            <span>+</span> Add Subject
          </button>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
            className="btn btn-outline btn-sm gap-1.5"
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
      </div>

      {/* Error Alert */}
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

      {/* Subjects Grid / List */}
      <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="space-y-1.5 flex-1">
                  <div className="skeleton h-5 w-48" />
                  <div className="skeleton h-4 w-3/4" />
                </div>
                <div className="skeleton h-8 w-24" />
              </div>
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <div className="p-12 text-center text-base-content/60">
            <BookOpen className="h-10 w-10 text-base-content/30 mx-auto" strokeWidth={1.5} />
            <h3 className="mt-2 text-base font-bold text-base-content">
              No Subjects Created Yet
            </h3>
            <p className="mt-1 text-xs">
              Add the first academic subject to populate the platform's catalog.
            </p>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="btn btn-primary btn-sm mt-4 font-bold"
            >
              + Create First Subject
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm sm:table-md">
              <thead>
                <tr className="border-b border-base-300 bg-base-200/50 text-xs font-bold uppercase text-base-content/60">
                  <th>Subject Name</th>
                  <th>Description</th>
                  <th>Subject ID</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((sub) => (
                  <tr
                    key={sub.id}
                    className="border-b border-base-200 hover:bg-base-200/30 transition-colors"
                  >
                    {/* Name */}
                    <td>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-primary shrink-0" strokeWidth={1.5} />
                        <span className="font-bold text-sm text-base-content">
                          {sub.name}
                        </span>
                      </div>
                    </td>

                    {/* Description */}
                    <td>
                      <p className="text-xs text-base-content/75 max-w-md truncate">
                        {sub.description || "—"}
                      </p>
                    </td>

                    {/* ID */}
                    <td>
                      <span className="font-mono text-[11px] text-base-content/50">
                        {sub.id}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(sub)}
                          className="btn btn-ghost btn-xs font-semibold text-primary"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeletingSubject(sub);
                            setDeleteError(null);
                          }}
                          className="btn btn-ghost btn-xs font-semibold text-error"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Subject Modal */}
      {createModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-base-content">
              Add New Academic Subject
            </h3>
            <p className="py-1 text-xs text-base-content/60">
              Create an academic category for tutors to list under their profile.
            </p>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3">
              {createError && (
                <div className="rounded bg-error/10 p-2 text-xs text-error">
                  {createError}
                </div>
              )}

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Subject Name <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder="e.g. Linear Algebra, Organic Chemistry..."
                  required
                  className="input input-bordered input-sm w-full"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Description (Optional)
                  </span>
                </label>
                <textarea
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  placeholder="Summary of topics, scope, or learning objectives..."
                  rows="3"
                  className="textarea textarea-bordered textarea-sm w-full"
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={createLoading}
                  className="btn btn-sm btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="btn btn-sm btn-primary font-bold"
                >
                  {createLoading ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Create Subject"
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !createLoading && setCreateModalOpen(false)}
          />
        </div>
      )}

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-base-content">
              Edit Subject: {editingSubject.name}
            </h3>
            <p className="py-1 text-xs text-base-content/60">
              Update the title or curriculum description for this subject.
            </p>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-3">
              {editError && (
                <div className="rounded bg-error/10 p-2 text-xs text-error">
                  {editError}
                </div>
              )}

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Subject Name <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="input input-bordered input-sm w-full"
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">
                    Description
                  </span>
                </label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows="3"
                  className="textarea textarea-bordered textarea-sm w-full"
                />
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  disabled={editLoading}
                  className="btn btn-sm btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="btn btn-sm btn-primary font-bold"
                >
                  {editLoading ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !editLoading && setEditingSubject(null)}
          />
        </div>
      )}

      {/* Delete Subject Confirmation Modal */}
      {deletingSubject && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-base text-error">Delete Subject</h3>
            <p className="py-2 text-xs text-base-content/80">
              Are you sure you want to permanently delete{" "}
              <strong>{deletingSubject.name}</strong> from the catalog?
            </p>
            <p className="text-[11px] text-base-content/60">
              Note: The backend enforces integrity checks and will reject deletion
              if tutors teach this subject or if existing bookings are linked to it.
            </p>

            {deleteError && (
              <div className="rounded bg-error/10 p-2 text-xs text-error my-2">
                {deleteError}
              </div>
            )}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setDeletingSubject(null)}
                disabled={deleteLoading}
                className="btn btn-sm btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="btn btn-sm btn-error font-bold"
              >
                {deleteLoading ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Confirm Delete"
                )}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !deleteLoading && setDeletingSubject(null)}
          />
        </div>
      )}
    </div>
  );
}
