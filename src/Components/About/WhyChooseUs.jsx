import { UserCheck, BookOpen, CalendarDays, ShieldCheck, Star, Lightbulb } from "lucide-react";

const reasons = [
  {
    Icon: UserCheck,
    title: "Qualified & Verified Tutors",
    description:
      "Every instructor's profile showcases certified background, subject specialties, hourly coin rates, and authentic ratings.",
  },
  {
    Icon: BookOpen,
    title: "Personalized Syllabus",
    description:
      "Lessons are custom-tailored to your exact syllabus, exam preparation goals, and preferred learning speed.",
  },
  {
    Icon: CalendarDays,
    title: "Flexible Scheduling",
    description:
      "Explore instructor weekly schedules in your timezone, book session slots, and manage reservations easily.",
  },
  {
    Icon: ShieldCheck,
    title: "Escrow-Protected Security",
    description:
      "Coin payments are locked in safe escrow and released only after you attend and complete your scheduled session.",
  },
  {
    Icon: Star,
    title: "Transparent Student Reviews",
    description:
      "Only learners with confirmed completed sessions can submit reviews, guaranteeing genuine and reliable evaluations.",
  },
  {
    Icon: Lightbulb,
    title: "Direct 1-on-1 Mentorship",
    description:
      "Experience focused attention without classroom distractions, allowing you to ask questions and master topics faster.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-base-200/50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Platform Benefits
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-base-content">
            Why Choose TutorHub?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-base-content/70">
            A comprehensive, student-first platform designed to maximize your learning outcomes and peace of mind.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <item.Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="mt-5 text-lg font-bold text-base-content">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/70">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
