import { Link } from "react-router";
import { CalendarDays, Users } from "lucide-react";
import BookingStatusBadge from "../portal/BookingStatusBadge";

export default function RecentTutorBookingsTable({ bookings = [], formatDate }) {
  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 shadow-xs overflow-hidden">
      {/* Table Header */}
      <div className="border-b border-base-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-secondary" /> Recent Student Session Requests
          </h2>
          <p className="text-xs text-base-content/60 mt-0.5">
            Showing latest {bookings.length} requests
          </p>
        </div>
        <Link
          to="/tutor/bookings"
          className="inline-flex items-center gap-1 text-xs font-bold text-secondary hover:gap-1.5 transition-all self-start sm:self-auto"
        >
          Manage All Bookings <span>→</span>
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="py-14 px-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-base-200 text-base-content/40">
            <Users className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h3 className="mt-4 text-base font-bold text-base-content">
            No student booking requests yet
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-base-content/60 max-w-sm mx-auto">
            When learners discover your profile and book tutoring slots, requests will appear here for your review and acceptance.
          </p>
          <div className="mt-5">
            <Link to="/tutor/profile" className="btn btn-secondary btn-sm font-bold rounded-xl">
              Verify Schedule & Subjects →
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full text-left">
            <thead>
              <tr className="border-b border-base-200 bg-base-200/40 text-[11px] font-bold text-base-content/60 uppercase tracking-wider">
                <th className="py-3.5 px-4 sm:px-6">Subject</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Scheduled Time</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Earnings</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Meeting</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-base-200 text-sm">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-base-200/30 transition-colors">
                  <td className="py-4 px-4 sm:px-6 font-bold text-base-content">
                    {booking.subject?.name || "General Subject"}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      {booking.student?.profileImage ? (
                        <img
                          src={booking.student.profileImage}
                          alt={booking.student.name}
                          className="h-8 w-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="avatar placeholder shrink-0">
                          <div className="h-8 w-8 rounded-full bg-secondary/10 text-secondary font-bold text-xs">
                            {booking.student?.name ? booking.student.name[0].toUpperCase() : "S"}
                          </div>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-base-content truncate">
                          {booking.student?.name || "Student"}
                        </p>
                        <p className="text-[11px] text-base-content/60 truncate">
                          {booking.student?.email || ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-base-content/75 whitespace-nowrap">
                    {formatDate(booking.startsAt)}
                  </td>
                  <td className="py-4 px-4 text-xs font-medium text-base-content/70 whitespace-nowrap">
                    {booking.durationMinutes} mins
                  </td>
                  <td className="py-4 px-4 font-bold text-primary text-xs whitespace-nowrap">
                    {booking.totalCoins} coins
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                    {booking.status === "ACCEPTED" && booking.meetingUrl ? (
                      <a
                        href={booking.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-xs btn-primary font-bold rounded-lg gap-1"
                      >
                        Join <span>↗</span>
                      </a>
                    ) : (
                      <span className="text-xs text-base-content/30">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
