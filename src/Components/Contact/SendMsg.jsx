import { useState } from "react";
import { Check, X } from "lucide-react";

export default function SendMsg() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate reliable dispatch
    setTimeout(() => {
      console.log("Contact inquiry dispatched:", formData);
      setSubmitting(false);
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    }, 400);
  };

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 lg:col-span-3">
      <div className="border-b border-base-200 pb-5">
        <h2 className="text-xl font-bold text-base-content sm:text-2xl">
          Send Us a Message
        </h2>
        <p className="mt-1 text-sm text-base-content/70">
          Fill out the inquiry form below and our team will get back to you promptly.
        </p>
      </div>

      {submitted && (
        <div className="mt-6 alert alert-success rounded-xl shadow-xs">
          <Check className="h-4 w-4" strokeWidth={2.5} />
          <div className="text-sm">
            <p className="font-bold">Message sent successfully!</p>
            <p className="opacity-90">
              Thank you for reaching out. We have received your inquiry and will respond to your email within 24 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn btn-xs btn-ghost btn-circle"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="form-control">
            <label className="label py-1" htmlFor="name">
              <span className="label-text text-xs font-semibold text-base-content">
                Full Name <span className="text-error">*</span>
              </span>
            </label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="e.g. Alex Johnson"
              className="input input-bordered w-full rounded-xl focus:border-primary"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-control">
            <label className="label py-1" htmlFor="email">
              <span className="label-text text-xs font-semibold text-base-content">
                Email Address <span className="text-error">*</span>
              </span>
            </label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="alex@example.com"
              className="input input-bordered w-full rounded-xl focus:border-primary"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-control">
          <label className="label py-1" htmlFor="subject">
            <span className="label-text text-xs font-semibold text-base-content">
              Subject <span className="text-error">*</span>
            </span>
          </label>
          <input
            id="subject"
            type="text"
            name="subject"
            placeholder="e.g. Question about booking sessions or coins"
            className="input input-bordered w-full rounded-xl focus:border-primary"
            value={formData.subject}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-control">
          <label className="label py-1" htmlFor="message">
            <span className="label-text text-xs font-semibold text-base-content">
              Your Message <span className="text-error">*</span>
            </span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            placeholder="Please describe how we can assist you..."
            className="textarea textarea-bordered w-full rounded-xl min-h-32 focus:border-primary leading-relaxed"
            value={formData.message}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full rounded-xl font-bold text-sm shadow-xs transition-all hover:shadow-md"
        >
          {submitting ? (
            <>
              <span className="loading loading-spinner loading-xs" /> Sending Message...
            </>
          ) : (
            <>
              Send Message <span aria-hidden="true">→</span>
            </>
          )}
        </button>

        <p className="text-center text-xs text-base-content/50">
          Your information is secure and will only be used to respond to your inquiry.
        </p>
      </form>
    </div>
  );
}
