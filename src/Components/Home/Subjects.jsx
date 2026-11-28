import { Link } from "react-router";
import { Cpu, Sigma, Atom, FlaskConical, Languages, BarChart3 } from "lucide-react";

const subjects = [
  {
    Icon: Cpu,
    name: "Computer Science",
    detail: "Algorithms, Web Dev, Python & Systems",
    tutorsCount: "34 Tutors",
  },
  {
    Icon: Sigma,
    name: "Mathematics",
    detail: "Calculus, Linear Algebra & Statistics",
    tutorsCount: "28 Tutors",
  },
  {
    Icon: Atom,
    name: "Physics",
    detail: "Mechanics, Electromagnetism & Thermodynamics",
    tutorsCount: "19 Tutors",
  },
  {
    Icon: FlaskConical,
    name: "Chemistry",
    detail: "Organic, Inorganic & Biochemistry",
    tutorsCount: "16 Tutors",
  },
  {
    Icon: Languages,
    name: "English",
    detail: "Literature, Academic Writing & IELTS",
    tutorsCount: "22 Tutors",
  },
  {
    Icon: BarChart3,
    name: "Business & Finance",
    detail: "Accounting, Economics & Management",
    tutorsCount: "15 Tutors",
  },
];

export default function Subjects() {
  return (
    <section className="bg-base-100 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              Popular Disciplines
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-base-content">
              Learn What You Love
            </h2>
            <p className="mt-3 max-w-2xl text-base text-base-content/70">
              From core sciences to software development and languages, find expert instruction tailored to your syllabus.
            </p>
          </div>

          <Link
            to="/tutors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all self-start sm:self-auto"
          >
            Explore all tutors <span>→</span>
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <Link
              key={subject.name}
              to="/tutors"
              className="group flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-base-200 text-base-content/70 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                    <subject.Icon className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <span className="badge badge-sm badge-ghost font-medium text-base-content/60">
                    {subject.tutorsCount}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-base-content group-hover:text-primary transition-colors">
                  {subject.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/60">
                  {subject.detail}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-base-200 flex items-center justify-between text-xs font-semibold text-primary">
                <span>View Instructors</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
