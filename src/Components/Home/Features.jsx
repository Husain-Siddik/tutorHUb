import { Target, UserCheck, CalendarDays, ShieldCheck } from "lucide-react";

const features = [
  {
    Icon: Target,
    title: "Personalized Learning",
    description:
      "Match with qualified tutors who adapt their teaching methods directly to your pace, strengths, and specific academic goals.",
  },
  {
    Icon: UserCheck,
    title: "Verified Instructors",
    description:
      "All tutors maintain transparent profiles, verified hourly coin rates, student reviews, and clear subject availability schedules.",
  },
  {
    Icon: CalendarDays,
    title: "Flexible Scheduling",
    description:
      "Book single sessions or recurring classes across convenient time slots with clear timezone synchronization and automated reminders.",
  },
  {
    Icon: ShieldCheck,
    title: "Escrow Coin Security",
    description:
      "Session payments remain safely held in escrow until the lesson is successfully completed, ensuring complete fairness and trust.",
  },
];

export default function Features() {
  return (
    <section className="bg-base-200/50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            The TutorHub Advantage
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-base-content">
            Everything You Need to Learn with Confidence
          </h2>
          <p className="mt-4 text-base leading-relaxed text-base-content/70">
            A reliable, transparent ecosystem connecting dedicated learners with certified tutors through modern digital tools.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="mt-5 text-lg font-bold text-base-content">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-base-content/70">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
