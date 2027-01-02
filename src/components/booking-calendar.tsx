import { useState, useMemo, useEffect, useRef } from "react";
import supabase from "../config/supabaseClient";
import {
  businessNowMinutes,
  businessTodayISO,
  earliestBookableISO,
} from "@/utils/booking-date";

interface BookingCalendarProps {
  onDateSelect?: (date: string) => void;
  onTimeSelect?: (time: string) => void;
  /** Total length of the appointment being booked, in minutes */
  durationMinutes?: number;
  requiredDuration?: number;
}

interface ScheduleRule {
  start_date: string;
  end_date: string;
  is_blocked: boolean;
  custom_times: string[] | null;
}

interface BookedSlot {
  time: string;
  duration: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Pure helpers
// ─────────────────────────────────────────────────────────────────────────────

const timeToMinutes = (timeStr: string) => {
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);
  if (hours === 12 && modifier === "AM") hours = 0;
  if (modifier === "PM" && hours !== 12) hours += 12;
  return hours * 60 + minutes;
};

const toLocalIso = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const BUFFER_BEFORE = 30;
const BUFFER_AFTER = 30;
// Used when the caller doesn't say how long the new appointment is
const DEFAULT_APPOINTMENT_MINUTES = 60;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const sortTimes = (times: string[]) =>
  [...times].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));

// Time slots for a date: the rule's custom times, otherwise the defaults
const slotsForRule = (rule: ScheduleRule | undefined, defaults: string[]) =>
  rule?.custom_times && rule.custom_times.length > 0
    ? sortTimes(rule.custom_times)
    : defaults;

type SlotStatus = "available" | "past" | "booked" | "buffer" | "tight";

// Why a time slot can or can't be picked.
// `appointmentMinutes` is how long the NEW appointment would take, so slots
// that would run into the next booking are blocked too.
const getSlotStatus = (
  slot: string,
  booked: BookedSlot[],
  isToday: boolean,
  nowMinutes: number,
  appointmentMinutes: number,
): SlotStatus => {
  const slotStart = timeToMinutes(slot);

  if (isToday && slotStart <= nowMinutes) return "past";

  let status: SlotStatus = "available";
  for (const { time, duration } of booked) {
    const bookedStart = timeToMinutes(time);
    const bookedEnd = bookedStart + duration;

    // starts inside the existing appointment
    if (slotStart >= bookedStart && slotStart < bookedEnd) return "booked";

    // starts in the cleanup break right after it
    if (slotStart >= bookedEnd && slotStart < bookedEnd + BUFFER_AFTER) {
      status = "buffer";
      continue;
    }

    // starts before it, but would not be finished (plus the break) in time
    if (
      slotStart < bookedStart &&
      slotStart + appointmentMinutes + BUFFER_BEFORE > bookedStart &&
      status === "available"
    ) {
      status = "tight";
    }
  }
  return status;
};

const SLOT_REASON: Record<SlotStatus, string | undefined> = {
  available: undefined,
  past: "This time has already passed",
  booked: "Already booked",
  buffer: "Too close to another appointment",
  tight: "Not enough time before the next appointment",
};

// Which slots can't be booked, for any reason
const getDisabledTimes = (
  slots: string[],
  booked: BookedSlot[],
  isToday: boolean,
  nowMinutes: number,
  appointmentMinutes: number,
) =>
  slots.filter(
    (slot) =>
      getSlotStatus(slot, booked, isToday, nowMinutes, appointmentMinutes) !==
      "available",
  );

// Booked times for one date. Returns null when the request fails
// (so a failure is never mistaken for "nothing booked").
const fetchBookedSlots = async (iso: string): Promise<BookedSlot[] | null> => {
  try {
    const { data, error } = await supabase.rpc("get_booked_times", {
      p_date: iso,
    });
    if (error) return null;
    return (data ?? []).map((row: any) => ({
      time: row.booked_time,
      duration: row.duration_minutes ?? 60,
    }));
  } catch (err) {
    console.error("Failed to fetch booked times:", err);
    return null;
  }
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function BookingCalendar({
  onDateSelect,
  onTimeSelect,
  durationMinutes,
  requiredDuration = 60,
}: BookingCalendarProps) {
  const appointmentMinutes =
    durationMinutes && durationMinutes > 0
      ? durationMinutes
      : DEFAULT_APPOINTMENT_MINUTES;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Data
  const [defaultTimes, setDefaultTimes] = useState<string[]>([]);
  const [rules, setRules] = useState<ScheduleRule[]>([]);
  const [activeTimes, setActiveTimes] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [availabilityUnavailable, setAvailabilityUnavailable] = useState(false);
  const availabilityRequestRef = useRef(0);

  // Booked times for every bookable date in the months the user has browsed
  const [monthBooked, setMonthBooked] = useState<Record<string, BookedSlot[]>>(
    {},
  );
  const fetchedRef = useRef<Set<string>>(new Set());
  const pendingRef = useRef(0);
  const [loadingMonth, setLoadingMonth] = useState(false);

  // Loading
  const [loading, setLoading] = useState(true);
  const [isFetchingBookings, setIsFetchingBookings] = useState(false);

  const [selectedTime, setSelectedTime] = useState("");
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  // Keep date and cutoff changes current while the calendar remains open.
  const today = useMemo(() => {
    return new Date(`${businessTodayISO(clock)}T00:00:00`);
  }, [clock]);

  const earliestBookableDate = useMemo(() => {
    return new Date(`${earliestBookableISO(clock)}T00:00:00`);
  }, [clock]);

  const now = clock;
  const nowMinutes = businessNowMinutes(now);

  // ── 1. FETCH DEFAULT TIMES + SCHEDULE RULES ──────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [timesRes, rulesRes] = await Promise.all([
        supabase.from("custom_times").select("time").eq("is_active", true),
        supabase
          .from("schedule_rules")
          .select("start_date, end_date, is_blocked, custom_times"),
      ]);

      if (timesRes.data) {
        setDefaultTimes(sortTimes(timesRes.data.map((t) => t.time)));
      }
      if (rulesRes.data) {
        setRules(rulesRes.data as ScheduleRule[]);
      }

      setLoading(false);
    };
    fetchData();
  }, []);

  // ── 2. MAP every date in every span → its rule ───────────────────────────
  const rulesMap = useMemo(() => {
    const map: Record<string, ScheduleRule> = {};
    rules.forEach((r) => {
      const start = new Date(r.start_date + "T00:00:00");
      const end = new Date((r.end_date || r.start_date) + "T00:00:00");

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        map[toLocalIso(d)] = r;
      }
    });
    return map;
  }, [rules]);

  // ── 3. LOAD BOOKED TIMES FOR THE VISIBLE MONTH ───────────────────────────
  // Needed to label fully booked dates. Only bookable dates are fetched, each
  // date once; failed requests are retried the next time the month is shown.
  useEffect(() => {
    if (loading) return;

    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    const total = new Date(y, m + 1, 0).getDate();

    const toFetch: string[] = [];
    for (let d = 1; d <= total; d++) {
      const date = new Date(y, m, d);
      const iso = toLocalIso(date);
      if (date < earliestBookableDate) continue;
      if (rulesMap[iso]?.is_blocked) continue;
      if (fetchedRef.current.has(iso)) continue;
      toFetch.push(iso);
    }
    if (toFetch.length === 0) return;

    toFetch.forEach((iso) => fetchedRef.current.add(iso));
    pendingRef.current += 1;
    setLoadingMonth(true);

    Promise.all(
      toFetch.map(async (iso) => ({ iso, slots: await fetchBookedSlots(iso) })),
    )
      .then((results) => {
        const next: Record<string, BookedSlot[]> = {};
        results.forEach(({ iso, slots }) => {
          if (slots) next[iso] = slots;
          else fetchedRef.current.delete(iso);
        });
        setMonthBooked((prev) => ({ ...prev, ...next }));
      })
      .finally(() => {
        pendingRef.current -= 1;
        if (pendingRef.current <= 0) setLoadingMonth(false);
      });
  }, [currentDate, loading, rulesMap, earliestBookableDate]);

  // ── 4. WHICH DATES ARE FULLY BOOKED ──────────────────────────────────────
  const fullyBooked = useMemo(() => {
    const set = new Set<string>();
    Object.entries(monthBooked).forEach(([iso, booked]) => {
      const slots = slotsForRule(rulesMap[iso], defaultTimes);
      if (slots.length === 0) return;
      const date = new Date(iso + "T00:00:00");
      const disabled = getDisabledTimes(
        slots,
        booked,
        isSameDay(date, today),
        nowMinutes,
        appointmentMinutes,
      );
      if (disabled.length === slots.length) set.add(iso);
    });
    return set;
  }, [
    monthBooked,
    rulesMap,
    defaultTimes,
    today,
    nowMinutes,
    appointmentMinutes,
  ]);

  // Slots that can't be picked for the selected date
  const disabledTimes = useMemo(() => {
    const disabled: string[] = [];

    const isTodaySelected =
      selectedDate !== null && isSameDay(selectedDate, today);

    activeTimes.forEach((slot) => {
      const slotStart = timeToMinutes(slot);
      const slotEnd = slotStart + requiredDuration;

      // 1. Past-time check
      if (isTodaySelected && slotStart <= nowMinutes) {
        disabled.push(slot);
        return;
      }

      // 2. Check each existing booking
      const collides = bookedSlots.some(({ time, duration }) => {
        const bookedStart = timeToMinutes(time);
        const bookedEnd = bookedStart + duration;

        // ❌ Booking starts too soon after the existing booking (inside its after-buffer)
        if (slotStart >= bookedEnd && slotStart < bookedEnd + BUFFER_AFTER) {
          return true;
        }

        // ❌ Booking overlaps the existing booking itself
        if (slotStart < bookedEnd && slotEnd > bookedStart) {
          return true;
        }

        // ❌ Booking would end within 30 min of the existing booking's start
        if (slotEnd > bookedStart - BUFFER_AFTER && slotEnd <= bookedStart) {
          return true;
        }

        return false;
      });

      if (collides) disabled.push(slot);
    });

    return disabled;
  }, [
    activeTimes,
    bookedSlots,
    selectedDate,
    today,
    nowMinutes,
    requiredDuration,
  ]);

  // ── 5. HANDLE DATE CLICK ─────────────────────────────────────────────────
  const handleDateClick = async (day: number) => {
    const clicked = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day,
    );

    if (clicked < earliestBookableDate) return;

    const iso = toLocalIso(clicked);
    const rule = rulesMap[iso];

    if (rule?.is_blocked) return;
    if (fullyBooked.has(iso)) return;

    const requestId = ++availabilityRequestRef.current;
    setActiveTimes(slotsForRule(rule, defaultTimes));
    setSelectedDate(clicked);
    setSelectedTime("");
    if (onTimeSelect) onTimeSelect("");
    if (onDateSelect) onDateSelect(iso);

    // Always re-check this date, so the latest bookings are used
    setAvailabilityUnavailable(false);
    setIsFetchingBookings(true);
    const slots = await fetchBookedSlots(iso);
    if (requestId !== availabilityRequestRef.current) return;
    setBookedSlots(slots ?? []);
    setAvailabilityUnavailable(slots === null);
    if (slots) {
      fetchedRef.current.add(iso);
      setMonthBooked((prev) => ({ ...prev, [iso]: slots }));
    }
    setIsFetchingBookings(false);
  };

  const handleTimeClick = (time: string) => {
    setSelectedTime(time);
    if (onTimeSelect) onTimeSelect(time);
  };

  const handlePrevMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  const handleNextMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  ).getDate();
  const firstDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  ).getDay();
  const emptyDays = Array(firstDay).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    <div className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-white font-bold text-lg">
            {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Book at least 1 day ahead. Tomorrow bookings close at 5:00 PM
            Philippines time.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={handleNextMonth}
            aria-label="Next month"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAY_NAMES.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-bold text-gray-500 uppercase py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1">
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} className="h-12" />
        ))}
        {days.map((day) => {
          const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            day,
          );
          const iso = toLocalIso(date);

          const isPast = date < earliestBookableDate;
          const isClosed = !isPast && rulesMap[iso]?.is_blocked === true;
          const isFull = !isPast && !isClosed && fullyBooked.has(iso);
          const isSelected = selectedDate?.getTime() === date.getTime();
          const isToday = date.getTime() === today.getTime();
          const isTomorrow = date.getTime() === tomorrow.getTime();

          const status = isClosed ? "Closed" : isFull ? "Fully booked" : null;

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              disabled={isPast || isClosed || isFull}
              aria-label={`${MONTH_NAMES[date.getMonth()]} ${day}${status ? `, ${status.toLowerCase()}` : ""}`}
              title={
                status ??
                (isToday
                  ? "Bookings must be at least 1 day in advance"
                  : isPast
                    ? isTomorrow
                      ? "Tomorrow bookings close at 5:00 PM"
                      : "Too soon to book"
                    : undefined)
              }
              className={`h-12 rounded-xl flex flex-col items-center justify-center text-sm font-semibold transition-all relative ${
                isPast
                  ? "text-gray-600 cursor-not-allowed opacity-50"
                  : isClosed
                    ? "text-gray-500 bg-red-500/10 border border-red-500/20 cursor-not-allowed"
                    : isFull
                      ? "text-gray-500 bg-orange-500/10 border border-orange-500/20 cursor-not-allowed"
                      : isSelected
                        ? "bg-[#FF007F] text-white shadow-[0_0_15px_rgba(255,0,127,0.4)] scale-105 z-10"
                        : "text-gray-300 hover:bg-white/10"
              }`}
            >
              <span className="leading-none">{day}</span>

              {status && (
                <span
                  className={`mt-1 text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wide leading-none ${
                    isClosed ? "text-red-400" : "text-orange-400"
                  }`}
                >
                  {isClosed ? "Closed" : "Full"}
                </span>
              )}

              {isToday && !isSelected && (
                <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#FF007F]"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-4 text-[11px] text-gray-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          Closed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-orange-400" />
          Fully booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#FF007F]" />
          Selected
        </span>
        {loadingMonth && (
          <span className="text-gray-500 animate-pulse">
            Checking availability…
          </span>
        )}
      </div>

      {/* Time slots */}
      {selectedDate && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <h4 className="text-white font-bold text-sm mb-3">Available Times</h4>

          {loading || isFetchingBookings ? (
            <div className="flex items-center gap-2 text-xs text-gray-400 py-4">
              <svg
                className="animate-spin h-4 w-4 text-[#FF007F]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Checking availability...
            </div>
          ) : availabilityUnavailable ? (
            <div
              role="alert"
              className="rounded-lg border border-red-500/10 bg-red-500/5 px-4 py-4 text-xs text-red-400"
            >
              Unable to check availability. Select this date again to retry.
            </div>
          ) : activeTimes.length === 0 ? (
            <div className="text-xs text-gray-400 py-4">
              No time slots available — this date is closed or fully booked.
            </div>
          ) : activeTimes.every((t) => disabledTimes.includes(t)) ? (
            <div className="text-xs text-red-400 py-4 bg-red-500/5 rounded-lg border border-red-500/10 px-4">
              All time slots for this date are fully booked.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {activeTimes.map((time) => {
                const status = getSlotStatus(
                  time,
                  bookedSlots,
                  selectedDate !== null && isSameDay(selectedDate, today),
                  nowMinutes,
                  appointmentMinutes,
                );
                const isDisabled = status !== "available";
                return (
                  <button
                    key={time}
                    disabled={isDisabled}
                    title={SLOT_REASON[status]}
                    aria-label={`${time}${isDisabled ? `, unavailable: ${SLOT_REASON[status]?.toLowerCase()}` : ""}`}
                    onClick={() => handleTimeClick(time)}
                    className={`relative py-2 px-3 rounded-lg text-sm font-bold border transition-all ${
                      isDisabled
                        ? "bg-black/40 border-white/5 text-gray-600 cursor-not-allowed"
                        : selectedTime === time
                          ? "bg-[#FF007F] border-[#FF007F] text-white"
                          : "bg-white/5 border-white/10 text-gray-300 hover:border-[#FF007F]/50"
                    }`}
                  >
                    <span className={isDisabled ? "line-through" : ""}>
                      {time}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!loading &&
            !isFetchingBookings &&
            disabledTimes.length > 0 &&
            disabledTimes.length < activeTimes.length && (
              <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
                Crossed-out times are unavailable: already booked, too close to
                another appointment, or not enough time to finish before the
                next one.
              </p>
            )}
        </div>
      )}
    </div>
  );
}
