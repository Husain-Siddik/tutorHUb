import { useMemo } from "react";
import { Clock, Calendar, AlertCircle } from "lucide-react";
import {
  DAYS_OF_WEEK,
  DURATION_OPTIONS,
  normalizeAvailabilitySlots,
  isDateAvailable,
  calculateAvailableSlots,
  formatTime12Hour,
  getZonedDateTimeInfo,
} from "../../utils/bookingSlots";

export default function TimeSlotPicker({
  availabilities = [],
  existingBookings = [],
  busySlots = [],
  selectedDate,
  onDateChange,
  selectedDuration = 60,
  onDurationChange,
  selectedSlot,
  onSlotSelect,
  timeZone = "Asia/Dhaka",
}) {
  const normalizedSlots = useMemo(
    () => normalizeAvailabilitySlots(availabilities),
    [availabilities]
  );

  // Determine which weekdays have tutor availability
  const activeWeekdays = useMemo(() => {
    const days = new Set();
    normalizedSlots.forEach((slot) => {
      days.add(slot.dayOfWeek);
    });
    return Array.from(days).sort();
  }, [normalizedSlots]);

  const activeWeekdayNames = useMemo(
    () => activeWeekdays.map((d) => DAYS_OF_WEEK[d]).join(", "),
    [activeWeekdays]
  );

  // Generate next 14 calendar days for quick selection
  const upcomingDays = useMemo(() => {
    const days = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;

      const dateInfo = getZonedDateTimeInfo(new Date(`${dateStr}T12:00:00Z`), timeZone);
      const isAvailable = activeWeekdays.includes(dateInfo.dayOfWeek);
      const isToday = i === 0;

      days.push({
        dateStr,
        dayNumber: d.getDate(),
        monthShort: d.toLocaleDateString("en-US", { month: "short" }),
        weekdayShort: d.toLocaleDateString("en-US", { weekday: "short" }),
        weekdayLong: DAYS_OF_WEEK[dateInfo.dayOfWeek],
        isAvailable,
        isToday,
      });
    }

    return days;
  }, [activeWeekdays, timeZone]);

  // Calculate available slots for the selected date and duration
  const availableSlots = useMemo(() => {
    if (!selectedDate || normalizedSlots.length === 0) return [];
    return calculateAvailableSlots({
      availabilities: normalizedSlots,
      dateStr: selectedDate,
      durationMinutes: selectedDuration,
      existingBookings,
      busySlots,
      timeZone,
      now: new Date(),
    });
  }, [selectedDate, normalizedSlots, selectedDuration, existingBookings, busySlots, timeZone]);

  const isSelectedDateAWeekdayWithAvailability = useMemo(() => {
    return isDateAvailable(selectedDate, normalizedSlots, timeZone);
  }, [selectedDate, normalizedSlots, timeZone]);

  const selectedDateObject = useMemo(() => {
    if (!selectedDate) return null;
    return new Date(`${selectedDate}T12:00:00Z`);
  }, [selectedDate]);

  const formattedSelectedDate = useMemo(() => {
    if (!selectedDateObject || isNaN(selectedDateObject.getTime())) return selectedDate;
    return selectedDateObject.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [selectedDateObject, selectedDate]);

  // Minimum allowed date string (today)
  const todayDateStr = useMemo(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  return (
    <div className="space-y-5">
      {/* Step 1: Duration Selector */}
      <div>
        <label className="label py-1" htmlFor="booking-duration-tabs">
          <span className="label-text text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Step 1: Session Duration <span className="text-error">*</span>
          </span>
        </label>
        <div
          id="booking-duration-tabs"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-1"
          role="radiogroup"
          aria-label="Select session duration"
        >
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = selectedDuration === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  onDurationChange(opt.value);
                  // Clear selected slot when duration changes so user picks a newly computed slot
                  onSlotSelect(null);
                }}
                className={`btn btn-xs sm:btn-sm rounded-xl font-bold transition-all ${
                  isSelected
                    ? "btn-primary shadow-xs"
                    : "btn-outline border-base-300 bg-base-100 text-base-content/75 hover:bg-base-200"
                }`}
              >
                {opt.value} min
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Available Date Selector */}
      <div>
        <div className="flex items-center justify-between py-1">
          <label className="label-text text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            Step 2: Session Date <span className="text-error">*</span>
          </label>
          {activeWeekdayNames && (
            <span className="text-[11px] text-base-content/60 font-medium">
              Teaches: <span className="text-primary font-semibold">{activeWeekdayNames}</span>
            </span>
          )}
        </div>

        {/* Quick Date Carousel (Next 14 Days) */}
        <div className="mt-1 flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin">
          {upcomingDays.map((day) => {
            const isSelected = selectedDate === day.dateStr;
            const isClickable = day.isAvailable;

            return (
              <button
                key={day.dateStr}
                type="button"
                disabled={!isClickable}
                onClick={() => {
                  if (isClickable) {
                    onDateChange(day.dateStr);
                    onSlotSelect(null);
                  }
                }}
                className={`flex shrink-0 flex-col items-center justify-center rounded-xl p-2.5 transition-all w-[60px] text-center border ${
                  isSelected
                    ? "border-primary bg-primary text-primary-content shadow-xs"
                    : isClickable
                    ? "border-base-300 bg-base-100 text-base-content hover:border-primary/50 cursor-pointer"
                    : "border-base-200 bg-base-200/30 text-base-content/30 cursor-not-allowed opacity-50"
                }`}
                title={
                  isClickable
                    ? `${day.weekdayLong}, ${day.monthShort} ${day.dayNumber}`
                    : `Instructor is not available on ${day.weekdayLong}s`
                }
              >
                <span className="text-[10px] uppercase font-bold tracking-tight">
                  {day.weekdayShort}
                </span>
                <span className="text-base font-black my-0.5 tabular-nums">
                  {day.dayNumber}
                </span>
                <span className="text-[9px] font-semibold opacity-70">
                  {day.monthShort}
                </span>
                {isClickable && (
                  <span
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-white" : "bg-primary"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Fallback Native Date Picker */}
        <div className="mt-2 flex items-center gap-2">
          <input
            id="booking-date"
            type="date"
            min={todayDateStr}
            className="input input-bordered input-xs sm:input-sm w-full rounded-xl text-xs focus:border-primary"
            value={selectedDate}
            onChange={(e) => {
              onDateChange(e.target.value);
              onSlotSelect(null);
            }}
            required
          />
        </div>
      </div>

      {/* Step 3: Available Start-Time Slots */}
      <div>
        <div className="flex items-center justify-between py-1">
          <span className="label-text text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Step 3: Available Time Slot <span className="text-error">*</span>
          </span>
          <span className="text-[11px] text-base-content/60">
            {formattedSelectedDate} ({selectedDuration} mins)
          </span>
        </div>

        {!isSelectedDateAWeekdayWithAvailability ? (
          <div className="rounded-xl border border-dashed border-base-300 p-4 text-center text-xs text-base-content/60">
            <AlertCircle className="h-4 w-4 mx-auto text-base-content/40 mb-1" />
            <p className="font-semibold text-base-content/80">
              Instructor is not available on this weekday
            </p>
            <p className="mt-0.5 text-[11px]">
              Available weekdays: <span className="font-medium text-primary">{activeWeekdayNames || "None"}</span>
            </p>
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 p-4 text-center text-xs text-base-content/60">
            <AlertCircle className="h-4 w-4 mx-auto text-amber-500 mb-1" />
            <p className="font-semibold text-base-content/80">
              No available {selectedDuration}-minute slots remaining for {formattedSelectedDate}
            </p>
            <p className="mt-0.5 text-[11px]">
              Slots may be fully booked or already in the past. Try selecting a shorter duration or another date.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
            {availableSlots.map((slot) => {
              const isSelected =
                selectedSlot?.startTime === slot.startTime &&
                selectedSlot?.startsAt === slot.startsAt;

              return (
                <button
                  key={`${slot.startTime}-${slot.endTime}`}
                  type="button"
                  onClick={() => onSlotSelect(slot)}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs transition-all ${
                    isSelected
                      ? "border-primary bg-primary text-primary-content shadow-xs ring-2 ring-primary/30"
                      : "border-base-300 bg-base-100 text-base-content hover:border-primary/50 hover:bg-base-200/50"
                  }`}
                  aria-pressed={isSelected}
                >
                  <span className="font-extrabold text-xs tabular-nums">
                    {formatTime12Hour(slot.startTime)}
                  </span>
                  <span
                    className={`text-[10px] mt-0.5 ${
                      isSelected ? "text-primary-content/80" : "text-base-content/50"
                    }`}
                  >
                    to {formatTime12Hour(slot.endTime)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
