import { Check } from "lucide-react";

export default function PublicTutorHero() {
  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-8 sm:p-10 shadow-xs">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          Certified Mentors &amp; Instructors
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-base-content sm:text-4xl lg:text-5xl">
          Find Your Ideal <span className="text-primary">1-on-1 Tutor</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-base-content/75 max-w-2xl">
          Browse verified subject experts, explore their teaching philosophies and hourly coin rates, and view genuine student feedback. Open to everyone—no sign-in required to browse.
        </p>

        {/* Highlight Badges */}
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-base-content/70">
          <div className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Free to browse &amp; discover
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Transparent coin rates
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Escrow-protected bookings
          </div>
        </div>
      </div>
    </div>
  );
}
