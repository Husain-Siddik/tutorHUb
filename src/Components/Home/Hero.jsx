import { Link } from "react-router";
import { GraduationCap, Check, BookOpen, Star } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-base-200/40 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Value Proposition & CTAs */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <GraduationCap className="h-3.5 w-3.5" strokeWidth={2} />
            Expert 1-on-1 Tutoring
          </div>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-base-content sm:text-5xl lg:text-6xl">
            Learn Better.
            <br />
            Grow Faster.
            <br />
            <span className="text-primary">Achieve More.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-base-content/70 sm:text-lg">
            Connect with verified subject experts for personalized, interactive sessions. Advance your skills at your own pace with transparent coin rates and flexible scheduling.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
            <Link
              to="/tutors"
              className="btn btn-primary btn-md sm:btn-lg font-bold shadow-sm transition-all hover:shadow-md"
            >
              Find a Tutor <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/signup"
              className="btn btn-outline btn-md sm:btn-lg font-semibold border-base-300 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all"
            >
              Become a Tutor
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-base-content/70 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Personalized sessions
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Escrow-protected coins
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Verified instructors
            </span>
          </div>
        </div>

        {/* Right Column: Platform Stats Card */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-6 shadow-md sm:p-7">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-base-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Learning Portal
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-base-content">
                  Platform at a Glance
                </h2>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" strokeWidth={1.5} />
              </div>
            </div>

            {/* Stats row */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-base-200 bg-base-200/50 p-3.5">
                <span className="text-xs text-base-content/60 font-medium">Available Tutors</span>
                <p className="mt-1 text-xl font-extrabold text-base-content tabular-nums">120+</p>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-success font-semibold">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
                  Ready to book
                </span>
              </div>
              <div className="rounded-xl border border-base-200 bg-base-200/50 p-3.5">
                <span className="text-xs text-base-content/60 font-medium">Session Rating</span>
                <p className="mt-1 text-xl font-extrabold text-base-content tabular-nums">4.9 / 5.0</p>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-base-content/60">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" strokeWidth={1} />
                  98% Satisfied
                </span>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-base-200 bg-base-200/50 p-3.5">
                <span className="text-xs text-base-content/60 font-medium">Sessions Booked</span>
                <p className="mt-1 text-xl font-extrabold text-base-content tabular-nums">500+</p>
                <span className="mt-0.5 inline-block text-[11px] text-base-content/60">All-time sessions</span>
              </div>
              <div className="rounded-xl border border-base-200 bg-base-200/50 p-3.5">
                <span className="text-xs text-base-content/60 font-medium">Subjects Covered</span>
                <p className="mt-1 text-xl font-extrabold text-base-content tabular-nums">30+</p>
                <span className="mt-0.5 inline-block text-[11px] text-base-content/60">Disciplines</span>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between rounded-xl bg-base-200/80 p-3 text-xs text-base-content/80">
              <span className="font-medium">Ready to start your next chapter?</span>
              <Link
                to="/tutors"
                className="font-bold text-primary hover:underline"
              >
                Find Tutors →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
