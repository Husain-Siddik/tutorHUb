import { Link } from "react-router";
import { Mail, MessageSquare, GraduationCap } from "lucide-react";
import SendMsg from "./SendMsg";

export default function ContactInfo() {
  return (
    <section className="bg-base-100 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-5 items-start">
        {/* Contact Information Cards (2 columns on lg) */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Reach Out
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Get in Touch
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/70">
              We are dedicated to making your tutoring and learning journey seamless. Reach out through any of our support channels below.
            </p>
          </div>

          {/* Email Support Card */}
          <div className="flex items-start gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-bold text-base text-base-content">Email Support</h3>
              <p className="mt-0.5 text-xs text-base-content/60">
                Direct inquiries and assistance:
              </p>
              <a
                href="mailto:support@tutorhub.com"
                className="mt-2 inline-block font-bold text-sm text-primary hover:underline"
              >
                support@tutorhub.com
              </a>
              <span className="block mt-1 text-[11px] text-base-content/50">
                Average reply time: under 24 hours
              </span>
            </div>
          </div>

          {/* Platform & Booking Support */}
          <div className="flex items-start gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-bold text-base text-base-content">Bookings & Escrow</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-base-content/70">
                Questions about coin balances, session escrow, cancellations, or tutor schedule availability?
              </p>
              <span className="mt-2 inline-block text-xs font-semibold text-secondary">
                Dedicated support desk
              </span>
            </div>
          </div>

          {/* Community Card */}
          <div className="flex items-start gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <GraduationCap className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-bold text-base text-base-content">Explore or Teach</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-base-content/70">
                Looking to find qualified instructors or start tutoring students on our platform?
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  to="/tutors"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  Find Tutors <span>→</span>
                </Link>
                <span className="text-base-content/30">•</span>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  Become a Tutor <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Component (3 columns on lg) */}
        <SendMsg />
      </div>
    </section>
  );
}
