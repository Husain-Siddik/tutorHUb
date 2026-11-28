import { Link } from "react-router";
import { Sparkles } from "lucide-react";

export default function AboutHero() {
  return (
    <section className="bg-base-200/40 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} /> Who Are We?
        </span>

        <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-base-content sm:text-5xl lg:text-6xl">
          Making Quality Education
          <span className="text-primary"> Accessible to Everyone</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-base-content/70 sm:text-lg">
          TutorHub connects passionate learners with certified tutors, making personalized, 1-on-1 education simpler, safer, and more effective.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/tutors"
            className="btn btn-primary font-bold shadow-sm hover:shadow-md transition-all"
          >
            Find a Tutor <span aria-hidden="true">→</span>
          </Link>
          <Link
            to="/signup"
            className="btn btn-outline font-semibold border-base-300 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all"
          >
            Become a Tutor
          </Link>
        </div>
      </div>
    </section>
  );
}
