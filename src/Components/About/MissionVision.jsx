import { Target, Telescope } from "lucide-react";

export default function MissionVision() {
  return (
    <section className="bg-base-100 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-8 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md">
          <div>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Target className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <span className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              Core Purpose
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Our Mission
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-base-content/70 sm:text-base">
              Our mission is to democratize high-caliber academic tutoring by bringing ambitious students and qualified subject specialists together through a transparent, reliable, and secure escrow learning platform.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-base-300 bg-base-100 p-8 shadow-xs transition-all duration-200 hover:border-secondary/40 hover:shadow-md">
          <div>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
              <Telescope className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <span className="inline-block rounded-lg bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-secondary">
              Future Outlook
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Our Vision
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-base-content/70 sm:text-base">
              We envision a world where every learner can instantly connect with the right mentor, master difficult concepts with confidence, and unlock their greatest potential, free from scheduling roadblocks and opaque pricing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
