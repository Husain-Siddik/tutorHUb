import { Link } from "react-router";
import { Search, CalendarDays, Sprout } from "lucide-react";

const steps = [
  {
    number: "01",
    badge: "Step 01",
    Icon: Search,
    title: "Find Your Ideal Tutor",
    description:
      "Filter by subject, hourly rate, and availability. Review tutor profiles, bios, and ratings from other students.",
    actionText: "Browse Tutors",
    actionLink: "/tutors",
  },
  {
    number: "02",
    badge: "Step 02",
    Icon: CalendarDays,
    title: "Book & Schedule",
    description:
      "Select a convenient time slot from the tutor's live schedule. Reserve your session safely with escrow wallet coins.",
    actionText: "How Booking Works",
    actionLink: "/about",
  },
  {
    number: "03",
    badge: "Step 03",
    Icon: Sprout,
    title: "Learn & Achieve Goals",
    description:
      "Attend 1-on-1 tutoring sessions, master challenging topics, and leave verified reviews to help fellow learners.",
    actionText: "Get Started",
    actionLink: "/signup",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-base-200/50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Simple 3-Step Process
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-base-content">
            Start Learning in Three Simple Steps
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-base-content/70">
            TutorHub streamlines discovery, booking, and session management so you can focus entirely on achieving your academic goals.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-8 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-xs font-bold tracking-wider text-primary">
                    {step.badge}
                  </span>
                  <span className="text-3xl font-black text-base-content/10">
                    {step.number}
                  </span>
                </div>

                <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-xl bg-base-200 text-primary">
                  <step.Icon className="h-6 w-6" strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-base-content">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-base-content/70">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-base-200">
                <Link
                  to={step.actionLink}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:gap-2.5 transition-all"
                >
                  {step.actionText} <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
