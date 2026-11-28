import { useState } from "react";
import { Link } from "react-router";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    question: "What is TutorHub and how does it work?",
    answer:
      "TutorHub is an online tutoring platform connecting students with certified tutors for 1-on-1 personalized sessions. Students can explore subjects, view instructor schedules, and book sessions using platform coins.",
  },
  {
    question: "How does the coin and escrow payment system work?",
    answer:
      "Sessions are priced in coins at each tutor's hourly rate. When you book a session, the required coins are held safely in escrow. Only when the session has ended and is marked completed are coins released to the tutor.",
  },
  {
    question: "How do I find the right tutor for my needs?",
    answer:
      "Browse our 'Find Tutors' catalog. You can filter by subject, hourly rate, and keyword. Each tutor's profile features verified bio information, subjects taught, schedule availability, and honest student evaluations.",
  },
  {
    question: "Can I become a tutor on TutorHub?",
    answer:
      "Yes! You can register as a tutor with our simple signup process. After registering, set your bio, define your hourly coin rate, select the subjects you teach, and publish your weekly availability slots.",
  },
  {
    question: "Can I reschedule or cancel a booked session?",
    answer:
      "Yes. If you need to cancel a pending or scheduled session, you can do so through your Student Bookings dashboard according to platform cancellation guidelines, and your escrow coins will be refunded.",
  },
  {
    question: "How do ratings and reviews work?",
    answer:
      "Only students with a completed booking can submit a review and rating for an instructor. This guarantees that all feedback and star statistics reflect authentic learning experiences.",
  },
];

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleIndex = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section className="bg-base-100 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Help & Guidance
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-base-content">
            Frequently Asked Questions
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-base-content/70">
            Have questions about booking sessions, payments, or becoming an instructor? Here are answers to common questions.
          </p>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? "border-primary/40 bg-base-200/50 shadow-xs"
                    : "border-base-300 bg-base-100 hover:border-base-content/20"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleIndex(index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left font-bold text-base-content sm:p-6 cursor-pointer"
                >
                  <span className="text-base sm:text-lg">{faq.question}</span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
                      isOpen
                        ? "border-primary bg-primary text-primary-content"
                        : "border-base-300 bg-base-200 text-base-content/70"
                    }`}
                  >
                    {isOpen
                      ? <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                      : <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    }
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-relaxed text-base-content/70 sm:px-6 sm:pb-6">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-sm text-base-content/60">
            Still have questions or need personalized support?
          </p>
          <Link
            to="/contact"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all"
          >
            Contact our support team <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
