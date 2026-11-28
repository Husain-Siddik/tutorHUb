import { Link } from "react-router";

export default function TutorCard({ tutor, linkPrefix = "/student/tutors" }) {
  // Supports both direct TutorProfile objects (from /api/tutors) and User objects with nested tutorProfile
  const tutorUserId = tutor.user?.id || tutor.userId || tutor.id;
  const tutorName = tutor.user?.name || tutor.name || "Instructor";
  const tutorEmail = tutor.user?.email || tutor.email || "";
  const tutorImage = tutor.user?.profileImage || tutor.profileImage;
  const hourlyRate = tutor.hourlyRateCoins ?? tutor.tutorProfile?.hourlyRateCoins ?? 0;
  const bio = tutor.bio || tutor.tutorProfile?.bio || "";
  
  // Extract subjects list (handles { subject: { id, name } } or { id, name })
  const subjectsList = Array.isArray(tutor.subjects)
    ? tutor.subjects.map((s) => s.subject || s)
    : Array.isArray(tutor.tutorProfile?.subjects)
    ? tutor.tutorProfile.subjects.map((s) => s.subject || s)
    : [];

  const rawRating = tutor.ratingAverage ?? tutor.tutorProfile?.ratingAverage;
  const rating = rawRating !== undefined ? Number(rawRating).toFixed(1) : "0.0";
  const reviewsCount = tutor.ratingCount ?? tutor.tutorProfile?.ratingCount ?? 0;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md">
      <div>
        {/* Header: Avatar, Name & Rate */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {tutorImage ? (
              <img
                src={tutorImage}
                alt={tutorName}
                className="h-12 w-12 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="avatar placeholder shrink-0">
                <div className="h-12 w-12 rounded-full bg-primary/10 text-primary font-extrabold text-base">
                  {tutorName ? tutorName.charAt(0).toUpperCase() : "T"}
                </div>
              </div>
            )}
            <div className="min-w-0">
              <h3 className="font-bold text-base text-base-content truncate">
                {tutorName}
              </h3>
              <p className="text-xs text-base-content/60 truncate">
                {tutorEmail}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-lg font-extrabold text-primary">
              {hourlyRate} coins
            </span>
            <span className="block text-[11px] text-base-content/60">
              / hour
            </span>
          </div>
        </div>

        {/* Rating & Review summary */}
        <div className="mt-4 flex items-center gap-2 text-xs">
          <div className="flex items-center text-amber-500 font-bold">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            <span className="ml-1 text-base-content font-bold">{rating}</span>
          </div>
          <span className="text-base-content/40">•</span>
          <span className="text-base-content/60 font-medium">
            ({reviewsCount} review{reviewsCount === 1 ? "" : "s"})
          </span>
        </div>

        {/* Bio preview */}
        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-base-content/70 line-clamp-3">
          {bio || "Certified instructor dedicated to delivering high-impact, personalized tutoring sessions."}
        </p>

        {/* Subjects Badges */}
        {subjectsList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {subjectsList.slice(0, 3).map((sub) => (
              <span
                key={sub.id || sub.name}
                className="badge badge-sm badge-ghost border-base-300 font-medium text-xs"
              >
                {sub.name}
              </span>
            ))}
            {subjectsList.length > 3 && (
              <span className="badge badge-sm badge-ghost font-medium text-xs">
                +{subjectsList.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-6 pt-4 border-t border-base-200">
        <Link
          to={`${linkPrefix}/${tutorUserId}`}
          className="btn btn-primary btn-sm w-full font-bold rounded-xl shadow-xs"
        >
          View Profile & Schedule →
        </Link>
      </div>
    </div>
  );
}
