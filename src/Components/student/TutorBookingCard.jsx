import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router";
import {
  Check,
  AlertTriangle,
  Calendar,
  Clock,
  BookOpen,
  User,
  Info,
  Coins,
} from "lucide-react";
import TimeSlotPicker from "./TimeSlotPicker";
import {
  formatTime12Hour,
  getNextAvailableDate,
  isDateAvailable,
  normalizeAvailabilitySlots,
} from "../../utils/bookingSlots";

export default function TutorBookingCard({
  tutorName = "Instructor",
  subjects = [],
  selectedSubjectId,
  setSelectedSubjectId,
  availabilities = [],
  existingBookings = [],
  busySlots = [],
  busySlotsLoading = false,
  busySlotsError = null,
  hourlyRate = 0,
  availableCoins = 0,
  onSubmit,
  submitting = false,
  successMessage,
  errorMessage,
  timeZone = "Asia/Dhaka",
  // Optional controlled props
  bookingDate: controlledDate,
  setBookingDate: controlledSetDate,
  durationMinutes: controlledDuration,
  setDurationMinutes: controlledSetDuration,
  selectedSlot: controlledSlot,
  setSelectedSlot: controlledSetSlot,
}) {
  const normalizedSlots = useMemo(
    () => normalizeAvailabilitySlots(availabilities),
    [availabilities]
  );
  const hasAvailability = normalizedSlots.length > 0;

  // Fallback internal state if not controlled by parent
  const [internalDuration, setInternalDuration] = useState(60);
  const durationMinutes =
    controlledDuration !== undefined ? controlledDuration : internalDuration;
  const setDurationMinutes = controlledSetDuration || setInternalDuration;

  const [internalDate, setInternalDate] = useState(() =>
    getNextAvailableDate(normalizedSlots, timeZone)
  );
  const bookingDate =
    controlledDate !== undefined ? controlledDate : internalDate;
  const setBookingDate = controlledSetDate || setInternalDate;

  const [internalSlot, setInternalSlot] = useState(null);
  const selectedSlot =
    controlledSlot !== undefined ? controlledSlot : internalSlot;
  const setSelectedSlot = controlledSetSlot || setInternalSlot;

  // Keep booking date on an available weekday if current date is not valid
  useEffect(() => {
    if (hasAvailability) {
      if (!bookingDate || !isDateAvailable(bookingDate, normalizedSlots, timeZone)) {
        const nextDate = getNextAvailableDate(normalizedSlots, timeZone);
        setBookingDate(nextDate);
      }
    }
  }, [hasAvailability, normalizedSlots, timeZone, bookingDate, setBookingDate]);

  // Pricing calculations
  const estimatedCost = Math.ceil((hourlyRate * Number(durationMinutes)) / 60);
  const hasSufficientCoins = availableCoins >= estimatedCost;

  // Selected subject details
  const selectedSubject = useMemo(
    () => subjects.find((s) => String(s.id) === String(selectedSubjectId)),
    [subjects, selectedSubjectId]
  );
  const selectedSubjectName = selectedSubject?.name || "Selected Subject";

  // Formatted date string for summary
  const formattedSessionDate = useMemo(() => {
    if (!bookingDate) return "";
    const d = new Date(`${bookingDate}T12:00:00Z`);
    if (isNaN(d.getTime())) return bookingDate;
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [bookingDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(e, selectedSlot);
    }
  };

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xs sticky top-20">
      {/* Card Header */}
      <div className="border-b border-base-200 pb-4">
        <h3 className="text-lg font-bold text-base-content flex items-center justify-between">
          <span>Book a Session</span>
          <span className="text-primary text-xl font-extrabold tabular-nums">
            {hourlyRate} coins
            <span className="text-xs text-base-content/60 font-normal">/hr</span>
          </span>
        </h3>
        <p className="mt-1 text-xs text-base-content/60">
          Escrow-protected 1-on-1 session reservation
        </p>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="mt-4 alert alert-success rounded-xl text-xs shadow-xs">
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <div>
            <p className="font-bold">Booking Request Submitted!</p>
            <p className="opacity-90">{successMessage}</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mt-4 alert alert-error rounded-xl text-xs shadow-xs">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Case 1: Tutor has no published weekly availability */}
      {!hasAvailability ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-base-content">
                  Booking Unavailable
                </p>
                <p className="mt-1 text-base-content/70 leading-relaxed">
                  This instructor has not published any active weekly availability schedules
                  yet. Bookings can only be scheduled once weekly availability hours are
                  configured.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled
            className="btn btn-primary btn-sm w-full font-bold rounded-xl shadow-xs opacity-50 cursor-not-allowed"
          >
            Booking Unavailable
          </button>
        </div>
      ) : (
        /* Case 2: Tutor has published weekly availability */
        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Subject Select */}
          <div className="form-control">
            <label className="label py-1" htmlFor="booking-subject">
              <span className="label-text text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                Subject <span className="text-error">*</span>
              </span>
            </label>
            <select
              id="booking-subject"
              className="select select-bordered select-sm w-full rounded-xl focus:border-primary text-xs"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              required
              disabled={subjects.length === 0}
            >
              {subjects.length === 0 ? (
                <option value="">No subjects registered</option>
              ) : (
                subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Time Slot Picker (Steps 1, 2, 3, 4) */}
          <TimeSlotPicker
            availabilities={normalizedSlots}
            existingBookings={existingBookings}
            busySlots={busySlots}
            selectedDate={bookingDate}
            onDateChange={setBookingDate}
            selectedDuration={durationMinutes}
            onDurationChange={setDurationMinutes}
            selectedSlot={selectedSlot}
            onSlotSelect={setSelectedSlot}
            timeZone={timeZone}
          />

          {busySlotsError && (
            <div className="rounded-xl border border-error/30 bg-error/10 p-3.5 text-xs shadow-xs">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-error shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-xs text-base-content">
                    Schedule Synchronization Notice
                  </p>
                  <p className="mt-0.5 text-base-content/70 leading-relaxed text-[11px]">
                    {busySlotsError}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Session Summary Card */}
          <div className="rounded-xl border border-base-200 bg-base-200/50 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-base-300/50 pb-2">
              <span className="font-bold text-base-content/80 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-primary" />
                Step 5: Session Summary
              </span>
              {selectedSlot ? (
                <span className="badge badge-success badge-sm font-semibold text-[10px]">
                  Slot Selected
                </span>
              ) : (
                <span className="text-[11px] text-base-content/50 font-normal">
                  Pending Slot Selection
                </span>
              )}
            </div>

            {selectedSlot ? (
              <div className="space-y-2 pt-1">
                <div className="flex justify-between items-center text-base-content/70">
                  <span className="flex items-center gap-1.5">
                    <User className="h-3 w-3 text-base-content/40" /> Tutor:
                  </span>
                  <span className="font-semibold text-base-content">{tutorName}</span>
                </div>

                <div className="flex justify-between items-center text-base-content/70">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-3 w-3 text-base-content/40" /> Subject:
                  </span>
                  <span className="font-semibold text-base-content">
                    {selectedSubjectName}
                  </span>
                </div>

                <div className="flex justify-between items-center text-base-content/70">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3 w-3 text-base-content/40" /> Date:
                  </span>
                  <span className="font-semibold text-base-content">
                    {formattedSessionDate}
                  </span>
                </div>

                <div className="flex justify-between items-center text-base-content/70">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-base-content/40" /> Time:
                  </span>
                  <span className="font-bold text-primary">
                    {formatTime12Hour(selectedSlot.startTime)} –{" "}
                    {formatTime12Hour(selectedSlot.endTime)} ({durationMinutes}m)
                  </span>
                </div>

                <div className="pt-2 border-t border-base-300/50 space-y-1.5">
                  <div className="flex justify-between items-center text-base-content/80">
                    <span className="flex items-center gap-1.5">
                      <Coins className="h-3 w-3 text-base-content/40" /> Session Cost:
                    </span>
                    <span className="font-extrabold text-base-content text-sm tabular-nums">
                      {estimatedCost} coins
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-base-content/70">
                    <span>Available Balance:</span>
                    <span
                      className={`font-bold tabular-nums ${
                        hasSufficientCoins ? "text-success" : "text-error"
                      }`}
                    >
                      {availableCoins} coins
                    </span>
                  </div>
                </div>

                {!hasSufficientCoins && (
                  <div className="pt-2 border-t border-base-300/50 text-[11px] text-error flex items-start gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <div>
                      Insufficient coin balance for this session.{" "}
                      <Link to="/student/wallet" className="font-bold underline">
                        Deposit Coins in Wallet
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-2.5 text-center text-base-content/60">
                <p className="text-[11px] leading-relaxed">
                  Choose duration, date, and a start-time slot above to review complete session
                  details and escrow cost.
                </p>
              </div>
            )}
          </div>

          {/* Step 6: Submit Button */}
          <button
            type="submit"
            disabled={
              submitting ||
              busySlotsLoading ||
              !selectedSlot ||
              !hasSufficientCoins ||
              !selectedSubjectId ||
              subjects.length === 0 ||
              Boolean(busySlotsError)
            }
            className="btn btn-primary btn-sm w-full font-bold rounded-xl shadow-xs"
          >
            {submitting ? (
              <>
                <span className="loading loading-spinner loading-xs" /> Booking...
              </>
            ) : busySlotsLoading ? (
              <>
                <span className="loading loading-spinner loading-xs" /> Syncing Live Availability...
              </>
            ) : busySlotsError ? (
              "Schedule Sync Unavailable"
            ) : !selectedSubjectId ? (
              "Select a Subject"
            ) : !selectedSlot ? (
              "Select an Available Time Slot"
            ) : !hasSufficientCoins ? (
              "Insufficient Coin Balance"
            ) : (
              "Request Session Now →"
            )}
          </button>

          <p className="text-[11px] text-center text-base-content/50">
            Coins remain held safely in escrow until session completion.
          </p>
        </form>
      )}
    </div>
  );
}
