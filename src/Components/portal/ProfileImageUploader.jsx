import { useState, useRef, useEffect } from "react";
import api from "../../services/api";
import { useAuthStore } from "../../store/authStore";

export default function ProfileImageUploader({
  currentImage,
  userName = "User",
  onUploadSuccess,
  accentColor = "primary",
}) {
  const setUser = useAuthStore((state) => state.setUser);

  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Clean up object URL when previewUrl changes or component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError(null);
    setSuccess(null);

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, JPEG, WEBP, or GIF).");
      return;
    }

    // 5 MB limit (matches backend upload.middleware.js)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file size must be less than 5 MB.");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const localUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(localUrl);
  };

  const handleCancelPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      setError(null);
      setSuccess(null);

      const formData = new FormData();
      formData.append("profileImage", selectedFile);

      const res = await api.patch("/users/me/profile-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedData = res.data?.data;
      const newImageUrl = updatedData?.profileImage;

      // Update global auth store immediately
      const currentUser = useAuthStore.getState().user;
      if (currentUser && newImageUrl) {
        setUser({
          ...currentUser,
          profileImage: newImageUrl,
        });
      }

      setSuccess("Profile picture updated successfully!");
      handleCancelPreview();

      if (onUploadSuccess && updatedData) {
        onUploadSuccess(updatedData);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to upload profile picture. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const displayImage = previewUrl || currentImage;
  const initial = userName ? userName.charAt(0).toUpperCase() : "U";

  const ringClass =
    accentColor === "secondary"
      ? "ring-secondary/30"
      : "ring-primary/30";

  return (
    <div className="flex flex-col items-center">
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
        id="profile-image-upload-input"
      />

      {/* Avatar Container with Preview / Badge */}
      <div className="relative group">
        {displayImage ? (
          <img
            src={displayImage}
            alt={userName}
            className={`h-24 w-24 rounded-full object-cover ring-4 ${ringClass} shadow-md transition-opacity ${
              uploading ? "opacity-60" : "opacity-100"
            }`}
          />
        ) : (
          <div className="avatar placeholder">
            <div
              className={`h-24 w-24 rounded-full bg-base-200 text-base-content/80 font-black text-3xl ring-4 ${ringClass} shadow-md`}
            >
              {initial}
            </div>
          </div>
        )}

        {/* Floating Camera Button */}
        {!selectedFile && !uploading && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Change Profile Picture"
            className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-content shadow-md transition-transform hover:scale-110 active:scale-95"
            aria-label="Upload profile image"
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
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </button>
        )}

        {/* Preview Indicator */}
        {previewUrl && (
          <span className="badge badge-warning badge-xs absolute -top-1 -right-1 font-bold shadow-xs">
            Preview
          </span>
        )}
      </div>

      {/* Selected Preview Actions */}
      {selectedFile && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 animate-fadeIn">
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="btn btn-primary btn-xs font-bold rounded-lg"
          >
            {uploading ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Uploading...
              </>
            ) : (
              "Save Photo"
            )}
          </button>
          <button
            type="button"
            onClick={handleCancelPreview}
            disabled={uploading}
            className="btn btn-ghost btn-xs rounded-lg"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Secondary change photo trigger button when no file is currently selected */}
      {!selectedFile && !uploading && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-2.5 text-xs font-semibold text-primary hover:underline transition-colors cursor-pointer"
        >
          {currentImage ? "Change photo" : "Upload photo"}
        </button>
      )}

      {/* Feedback Messages */}
      {error && (
        <p className="mt-2 text-center text-xs font-medium text-error max-w-[220px]">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-2 text-center text-xs font-medium text-success max-w-[220px]">
          {success}
        </p>
      )}
    </div>
  );
}
