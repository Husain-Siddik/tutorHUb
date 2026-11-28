import { Link } from "react-router";
import { Check } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="border-t border-base-300 bg-base-100 text-base-content">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="sm:col-span-2">
            <Link
              to="/"
              className="text-2xl font-bold tracking-tight text-primary"
            >
              Tutor<span className="text-base-content">Hub</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-base-content/70">
              The premier platform connecting ambitious students with certified tutors for personalized, 1-on-1 learning across modern disciplines.
            </p>
            <div className="mt-4 flex items-center gap-3 text-xs text-base-content/50">
              <span>© {new Date().getFullYear()} TutorHub Inc.</span>
              <span>•</span>
              <span>All rights reserved.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-base-content/70">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/tutors" className="hover:text-primary transition-colors">
                  Find Tutors
                </Link>
              </li>
            </ul>
          </div>

          {/* For Learners & Instructors */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content">
              Join & Learn
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-base-content/70">
              <li>
                <Link to="/signup" className="hover:text-primary transition-colors">
                  Become a Tutor
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-primary transition-colors">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary transition-colors">
                  Account Sign In
                </Link>
              </li>
              <li>
                <Link to="/tutors" className="hover:text-primary transition-colors">
                  Subjects Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Integrity */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content">
              Trust & Safety
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-base-content/70">
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Escrow Coin Protection
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Verified Instructor Bios
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Transparent Reviews
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.5} /> Flexible Schedules
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 border-t border-base-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-base-content/60">
          <p>
            Learn Better • Grow Faster • Achieve More
          </p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-primary">Terms & Privacy</Link>
            <Link to="/contact" className="hover:text-primary">Help Center</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
