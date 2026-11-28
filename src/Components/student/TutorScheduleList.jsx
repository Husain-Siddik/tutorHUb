import { CalendarDays, Clock, AlertCircle } from "lucide-react";
import { normalizeAvailabilitySlots, formatTime12Hour } from "../../utils/bookingSlots";

export default function TutorScheduleList({ availabilitySlots = [] }) {
  const activeSlots = normalizeAvailabilitySlots(availabilitySlots);

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-base-200 pb-3">
        <h3 className="text-base font-bold text-base-content flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" /> Weekly Teaching Schedule
        </h3>
        <span
          className={`badge badge-sm font-semibold ${
            activeSlots.length > 0 ? "badge-primary badge-outline" : "badge-ghost"
          }`}
        >
          {activeSlots.length} Active Window{activeSlots.length === 1 ? "" : "s"}
        </span>
      </div>

      {activeSlots.length === 0 ? (
        <div className="py-8 px-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-base-200 text-base-content/50">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h4 className="mt-3 text-sm font-bold text-base-content">
            No Published Weekly Availability
          </h4>
          <p className="mt-1 text-xs text-base-content/60 max-w-md mx-auto leading-relaxed">
            This instructor has not published any active availability slots yet. Session
            bookings are currently unavailable until weekly availability hours are configured.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {activeSlots.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between rounded-xl border border-base-200 bg-base-200/40 p-3.5 text-xs transition-colors hover:border-primary/30"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base-content text-sm">
                    {slot.dayName}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-base-content/40 font-mono">
                    {slot.timezone}
                  </span>
                </div>
                <p className="text-base-content/70 flex items-center gap-1 font-medium">
                  <Clock className="h-3 w-3 text-primary/70 shrink-0" />
                  {formatTime12Hour(slot.startTime)} – {formatTime12Hour(slot.endTime)}
                </p>
              </div>
              <span className="badge badge-xs badge-success font-semibold px-2 py-1">
                Active
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
