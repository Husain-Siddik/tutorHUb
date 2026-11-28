import { Link } from "react-router";
import { Check } from "lucide-react";

export default function HomeCTA() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-content shadow-sm sm:px-10 md:py-20">
        <div className="mx-auto max-w-3xl">
          <span className="mb-5 inline-block rounded-full border border-primary-content/25 bg-primary-content/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            Your Learning Journey Starts Here
          </span>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Great Things Start with Guided Learning.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed opacity-90 sm:text-lg">
            Take charge of your education today. Find expert tutors for customized 1-on-1 sessions, or share your knowledge as an instructor with motivated learners.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/tutors"
              className="btn btn-lg border-none bg-base-100 px-8 font-bold text-primary shadow-sm transition-all duration-200 hover:bg-base-200 hover:shadow-md"
            >
              Find a Tutor
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/signup"
              className="btn btn-lg border-2 border-primary-content/40 bg-transparent px-8 font-bold text-primary-content transition-all duration-200 hover:border-primary-content hover:bg-primary-content/10"
            >
              Become a Tutor
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs opacity-80 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> Verified instructors
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> Secure escrow coins
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> Flexible cancellation
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
