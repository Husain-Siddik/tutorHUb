import { Link } from "react-router";
import { UserCheck } from "lucide-react";

export default function TutorProfileNotice({ profileMissing, profile }) {
  if (profileMissing) {
    return (
      <div className="alert alert-warning rounded-2xl shadow-xs">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 shrink-0 stroke-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <div className="flex-1">
          <h3 className="font-bold text-sm sm:text-base">
            Tutor Profile Setup Required
          </h3>
          <p className="text-xs sm:text-sm mt-0.5 opacity-90">
            You have not initialized your tutor profile yet. Set your hourly coin rate and bio to appear in student searches and receive booking requests.
          </p>
        </div>
        <Link
          to="/tutor/profile"
          className="btn btn-sm btn-primary font-bold rounded-xl shrink-0"
        >
          Complete Setup →
        </Link>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-base-200 pb-3">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-primary" strokeWidth={1.5} />
          <h3 className="text-sm font-bold uppercase tracking-wider text-base-content/70">
            Instructor Profile & Bio
          </h3>
        </div>
        <Link
          to="/tutor/profile"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:gap-1.5 transition-all self-start sm:self-auto"
        >
          Edit Profile <span>→</span>
        </Link>
      </div>
      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-base-content/80">
        {profile.bio || "No professional bio added yet. Add your teaching background and qualifications in Profile settings."}
      </p>
    </div>
  );
}
