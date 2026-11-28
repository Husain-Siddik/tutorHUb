import { useNavigate, useLocation, Link } from "react-router";
import { ShieldCheck } from "lucide-react";

export default function PublicBookingPrompt({
  tutorId,
  hourlyRate = 0,
  tutorName = "this instructor",
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLoginToBook = () => {
    // Preserve the target path so login redirects back directly to this tutor's details
    const destination = tutorId
      ? `/tutors/${tutorId}`
      : location.pathname + (location.search || "");
    navigate("/login", {
      state: { from: destination },
    });
  };

  return (
    <div className="rounded-2xl border border-primary/20 bg-base-100 p-6 shadow-sm sticky top-24">
      <div className="border-b border-base-200 pb-4">
        <span className="badge badge-primary badge-sm font-semibold uppercase">
          Session Pricing
        </span>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-black text-primary tabular-nums">
            {hourlyRate}
          </span>
          <span className="text-sm font-bold text-primary">coins</span>
          <span className="text-xs text-base-content/60">/ 60 minutes</span>
        </div>
        <p className="mt-1 text-xs text-base-content/60">
          Fixed rate per hour in TutorHub learning coins.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-base-content/60">
          Booking with {tutorName}
        </h3>
        <ul className="space-y-2 text-xs text-base-content/80">
          <li className="flex items-start gap-2">
            <span className="text-primary font-bold">1.</span>
            <span>Sign in to your student account or create a new profile.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary font-bold">2.</span>
            <span>Pick your preferred academic subject, date, and start time.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary font-bold">3.</span>
            <span>Coins are held safely in escrow until the session is completed.</span>
          </li>
        </ul>
      </div>

      <div className="mt-6 pt-5 border-t border-base-200 space-y-3">
        <button
          type="button"
          onClick={handleLoginToBook}
          className="btn btn-primary btn-md w-full font-bold rounded-xl shadow-xs"
        >
          Log in to Book Session →
        </button>

        <p className="text-center text-xs text-base-content/70">
          Don&apos;t have an account yet?{" "}
          <Link
            to="/signup"
            state={{ from: location.pathname + (location.search || "") }}
            className="font-bold text-primary hover:underline"
          >
            Create an Account
          </Link>
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-xl bg-base-200/50 p-3 text-[11px] leading-relaxed text-base-content/60">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.5} />
        <span>Protected by TutorHub Escrow. Satisfaction guaranteed or coins refunded.</span>
      </div>
    </div>
  );
}
