import { Link } from "react-router";

export default function AboutCTA() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-primary px-6 py-14 text-center text-primary-content shadow-sm sm:px-10 md:py-16">
        <span className="mb-5 inline-block rounded-full border border-primary-content/25 bg-primary-content/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
          Join the TutorHub Community
        </span>

        <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          Ready to Take the Next Step in Learning?
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed opacity-90 sm:text-lg">
          Whether you are aiming to master a difficult subject or share your knowledge as a professional instructor, TutorHub provides the tools and security you need.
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

        <p className="mt-6 text-xs opacity-75 sm:text-sm">
          Learn better. Teach smarter. Grow together.
        </p>
      </div>
    </section>
  );
}
