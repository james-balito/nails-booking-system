import { useState, useMemo, useEffect } from "react";
import supabase from "../../config/supabaseClient";

interface DayData {
  day: string; // YYYY-MM-DD
  is_blocked: boolean;
  booking_count: number;
  total_minutes: number;
}

interface AdminCalendarProps {
  onDayClick?: (day: string, data: DayData) => void;
}

const toLocalIso = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function AdminCalendar({ onDayClick }: AdminCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [days, setDays] = useState<Record<string, DayData>>({});
  const [loading, setLoading] = useState(true);

  // ── Fetch month data from RPC ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);

      const { data, error } = await supabase.rpc("get_month_availability", {
        p_start: toLocalIso(start),
        p_end: toLocalIso(end),
      });

      if (cancelled) return;

      if (!error && data) {
        const map: Record<string, DayData> = {};
        data.forEach((row: any) => {
          map[row.day] = {
            day: row.day,
            is_blocked: row.is_blocked,
            booking_count: row.booking_count,
            total_minutes: row.total_minutes,
          };
        });
        setDays(map);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [currentDate]);

  // ── Calendar math ──────────────────────────────────────────────────────
  const daysInMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(),
    [currentDate],
  );

  const firstDay = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(),
    [currentDate],
  );

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const goPrev = () =>
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const goNext = () =>
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  return (
    <div className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-bold text-lg">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <div className="flex gap-2">
          <button onClick={goPrev} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button onClick={goNext} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/40" />
          Booked
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/40" />
          Closed
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-white/5 border border-white/10" />
          Available
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-gray-500 uppercase py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array(firstDay).fill(null).map((_, i) => (
          <div key={`empty-${i}`} className="h-16 sm:h-20" />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const iso = toLocalIso(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
          const data = days[iso];

          const isBlocked = data?.is_blocked ?? false;
          const bookingCount = data?.booking_count ?? 0;
          const hasBookings = bookingCount > 0;

          // Visual state: blocked > booked > available
          const state = isBlocked ? "closed" : hasBookings ? "booked" : "available";

          const stateClasses = {
            closed: "bg-red-500/10 border-red-500/40 text-red-300 hover:bg-red-500/20",
            booked: "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20",
            available: "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10",
          }[state];

          return (
            <button
              key={day}
              onClick={() => onDayClick?.(iso, data ?? { day: iso, is_blocked: false, booking_count: 0, total_minutes: 0 })}
              className={`h-16 sm:h-20 rounded-lg border ${stateClasses} flex flex-col items-center justify-center gap-0.5 p-1 transition-colors text-xs relative`}
            >
              <span className="font-bold">{day}</span>
              {isBlocked && (
                <span className="text-[9px] uppercase tracking-wider font-semibold">Closed</span>
              )}
              {!isBlocked && hasBookings && (
                <span className="text-[9px] font-semibold">
                  {bookingCount} {bookingCount === 1 ? "booking" : "bookings"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="text-xs text-gray-500 mt-4 text-center">Loading month…</p>
      )}
    </div>
  );
}