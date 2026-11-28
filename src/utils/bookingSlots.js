/**
 * TutorHub - Booking Slot Calculation & Timezone Utilities
 * 
 * Provides timezone-aware slot generation, availability matching,
 * and conflict exclusion for TutorHub booking calendar.
 */

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const DURATION_OPTIONS = [
  { value: 30, label: "30 minutes" },
  { value: 60, label: "60 minutes (1 hour)" },
  { value: 90, label: "90 minutes (1.5 hours)" },
  { value: 120, label: "120 minutes (2 hours)" },
];

/**
 * Normalizes day of week value to 0-6 (0 = Sunday ... 6 = Saturday)
 */
export function normalizeDayOfWeek(val) {
  if (typeof val === "number") {
    return val >= 0 && val <= 6 ? val : 0;
  }
  if (typeof val === "string") {
    const trimmed = val.trim().toLowerCase();
    const map = {
      sunday: 0,
      sun: 0,
      monday: 1,
      mon: 1,
      tuesday: 2,
      tue: 2,
      wednesday: 3,
      wed: 3,
      thursday: 4,
      thu: 4,
      friday: 5,
      fri: 5,
      saturday: 6,
      sat: 6,
    };
    if (trimmed in map) return map[trimmed];
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 6) return parsed;
  }
  return 0;
}

/**
 * Formats "HH:mm" or ISO string to 24-hour "HH:mm"
 */
export function formatTime24Hour(timeVal) {
  if (!timeVal) return "00:00";
  if (typeof timeVal === "string" && timeVal.includes("T")) {
    const d = new Date(timeVal);
    if (!isNaN(d.getTime())) {
      return `${String(d.getUTCHours()).padStart(2, "0")}:${String(
        d.getUTCMinutes()
      ).padStart(2, "0")}`;
    }
  }
  if (typeof timeVal === "string") {
    const parts = timeVal.split(":");
    if (parts.length >= 2) {
      return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
    }
  }
  return "00:00";
}

/**
 * Formats "HH:mm" to user-friendly 12-hour format "10:00 AM" / "2:30 PM"
 */
export function formatTime12Hour(timeVal) {
  const time24 = formatTime24Hour(timeVal);
  const [hStr, mStr] = time24.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

/**
 * Converts "HH:mm" to minutes from midnight (0 - 1439)
 */
export function timeStringToMinutes(timeStr) {
  const time24 = formatTime24Hour(timeStr);
  const [h, m] = time24.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Converts minutes from midnight to "HH:mm" string
 */
export function minutesToTimeString(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Accurate conversion from (dateStr: "YYYY-MM-DD", timeStr: "HH:mm") in timeZone
 * to a UTC Date instance with zero seconds and milliseconds.
 */
export function parseZonedDateTime(dateStr, timeStr, timeZone = "Asia/Dhaka") {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = formatTime24Hour(timeStr).split(":").map(Number);

  // Construct UTC guess
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0));

  // Determine what time utcGuess represents in the requested timeZone
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timeZone || "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(utcGuess);

  const partMap = {};
  for (const p of parts) partMap[p.type] = p.value;

  const tzDateInUtcEpoch = Date.UTC(
    Number(partMap.year),
    Number(partMap.month) - 1,
    Number(partMap.day),
    Number(partMap.hour),
    Number(partMap.minute),
    0,
    0
  );

  const offsetMs = tzDateInUtcEpoch - utcGuess.getTime();
  const trueUtcDate = new Date(utcGuess.getTime() - offsetMs);
  trueUtcDate.setSeconds(0, 0);
  return trueUtcDate;
}

/**
 * Extracts dayOfWeek (0-6), dateString ("YYYY-MM-DD"), and timeString ("HH:mm")
 * for a Date in the requested timeZone.
 */
export function getZonedDateTimeInfo(date, timeZone = "Asia/Dhaka") {
  const d = typeof date === "string" ? new Date(date) : date;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timeZone || "Asia/Dhaka",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(d);
  const partMap = {};
  for (const part of parts) partMap[part.type] = part.value;

  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  return {
    dayOfWeek: weekdayMap[partMap.weekday] ?? 0,
    dateString: `${partMap.year}-${partMap.month}-${partMap.day}`,
    timeString: `${partMap.hour}:${partMap.minute}`,
  };
}

/**
 * Normalizes raw availability objects from backend/profile into a consistent format
 */
export function normalizeAvailabilitySlots(rawSlots = []) {
  if (!Array.isArray(rawSlots)) return [];

  return rawSlots
    .filter((slot) => slot && slot.isActive !== false)
    .map((slot) => {
      const dayOfWeek = normalizeDayOfWeek(slot.dayOfWeek);
      const startTime = formatTime24Hour(slot.startTime);
      const endTime = formatTime24Hour(slot.endTime);
      const timezone = slot.timezone || "Asia/Dhaka";

      return {
        id: slot.id || `slot-${dayOfWeek}-${startTime}-${endTime}`,
        dayOfWeek,
        dayName: DAYS_OF_WEEK[dayOfWeek],
        startTime,
        endTime,
        timezone,
        isActive: slot.isActive !== false,
      };
    })
    .sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
      return a.startTime.localeCompare(b.startTime);
    });
}

/**
 * Checks if a specific date ("YYYY-MM-DD") falls on one of the tutor's available weekdays
 */
export function isDateAvailable(dateStr, normalizedSlots = [], timeZone = "Asia/Dhaka") {
  if (!dateStr || normalizedSlots.length === 0) return false;
  const info = getZonedDateTimeInfo(new Date(`${dateStr}T12:00:00Z`), timeZone);
  return normalizedSlots.some((slot) => slot.dayOfWeek === info.dayOfWeek);
}

/**
 * Finds the first upcoming date (starting from tomorrow or today) with tutor availability
 */
export function getNextAvailableDate(normalizedSlots = [], timeZone = "Asia/Dhaka", daysAhead = 14) {
  const today = new Date();
  
  for (let i = 1; i <= daysAhead; i++) {
    const candidate = new Date();
    candidate.setDate(today.getDate() + i);
    const yyyy = candidate.getFullYear();
    const mm = String(candidate.getMonth() + 1).padStart(2, "0");
    const dd = String(candidate.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;

    if (isDateAvailable(dateStr, normalizedSlots, timeZone)) {
      return dateStr;
    }
  }

  // Fallback to tomorrow if none found
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  return `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(
    tomorrow.getDate()
  ).padStart(2, "0")}`;
}

/**
 * Calculates selectable available time slots for a specific date and duration.
 *
 * Rules:
 * 1. Slot [startsAt, endsAt] must fit completely within a published active availability window.
 * 2. Slot must be in the future (startsAt > now).
 * 3. Slot must not overlap any PENDING or ACCEPTED bookings.
 * 4. Step increments are 30 minutes.
 */
export function calculateAvailableSlots({
  availabilities = [],
  dateStr,
  durationMinutes = 60,
  existingBookings = [],
  busySlots = [],
  timeZone = "Asia/Dhaka",
  now = new Date(),
  stepMinutes = 30,
}) {
  if (!dateStr || !availabilities || availabilities.length === 0) {
    return [];
  }

  const normalized = normalizeAvailabilitySlots(availabilities);
  const info = getZonedDateTimeInfo(new Date(`${dateStr}T12:00:00Z`), timeZone);
  const targetDayOfWeek = info.dayOfWeek;

  // Filter slots for this weekday
  const matchingWindows = normalized.filter(
    (slot) => slot.dayOfWeek === targetDayOfWeek
  );

  if (matchingWindows.length === 0) {
    return [];
  }

  // Combine authenticated student's known bookings and tutor's busy slots from API
  const allBlockingIntervals = [
    ...(existingBookings || []).filter(
      (b) => b && (b.status === "PENDING" || b.status === "ACCEPTED" || !b.status)
    ),
    ...(busySlots || []),
  ];

  const slots = [];
  const seenSlotKeys = new Set();

  for (const window of matchingWindows) {
    const windowStartMin = timeStringToMinutes(window.startTime);
    const windowEndMin = timeStringToMinutes(window.endTime);
    const windowTz = window.timezone || timeZone;

    // Generate candidate start times
    for (
      let startMin = windowStartMin;
      startMin + durationMinutes <= windowEndMin;
      startMin += stepMinutes
    ) {
      const endMin = startMin + durationMinutes;
      const startTimeStr = minutesToTimeString(startMin);
      const endTimeStr = minutesToTimeString(endMin);

      // Convert to UTC ISO dates
      const startUtc = parseZonedDateTime(dateStr, startTimeStr, windowTz);
      const endUtc = parseZonedDateTime(dateStr, endTimeStr, windowTz);

      // Must be in the future
      if (startUtc <= now) continue;

      // Duplicate prevention across overlapping windows
      const slotKey = `${startTimeStr}-${endTimeStr}`;
      if (seenSlotKeys.has(slotKey)) continue;

      // Overlap checking against blocking intervals
      const hasConflict = allBlockingIntervals.some((interval) => {
        if (!interval || !interval.startsAt || !interval.endsAt) return false;
        const bStart = new Date(interval.startsAt);
        const bEnd = new Date(interval.endsAt);
        if (isNaN(bStart.getTime()) || isNaN(bEnd.getTime())) return false;

        // Interval overlap condition: start < bEnd && end > bStart
        return startUtc < bEnd && endUtc > bStart;
      });

      if (!hasConflict) {
        seenSlotKeys.add(slotKey);
        slots.push({
          startTime: startTimeStr,
          endTime: endTimeStr,
          startsAt: startUtc.toISOString(),
          endsAt: endUtc.toISOString(),
          durationMinutes,
          label: `${formatTime12Hour(startTimeStr)} – ${formatTime12Hour(endTimeStr)}`,
          timezone: windowTz,
        });
      }
    }
  }

  // Sort slots chronologically
  return slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
}
