import { MessageCircle } from "lucide-react";

export default function ContactHero() {
  return (
    <section className="bg-base-200/40 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} /> Get in Touch
        </span>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-base-content sm:text-5xl lg:text-6xl">
          We&apos;d Love to <span className="text-primary">Hear From You</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-base-content/70 sm:text-lg">
          Have a question about scheduling a session, escrow payments, or becoming an instructor on TutorHub? Our support team is here to assist you.
        </p>
      </div>
    </section>
  );
}
