import { useState, useMemo, useEffect } from "react";
import supabase from "../../config/supabaseClient";

interface DayData {
  day: string;
  is_blocked: boolean;
  pending_count: number;
  confirmed_count: number;
  completed_count: number;
  cancelled_count: number;
  total_minutes: number;
}

interface CalendarBooking {
  date: string;
  status: string;
}

interface AdminCalendarProps {
  /**
   * Pass the bookings the dashboard already loaded. The calendar counts them
   * itself, so the numbers always match the list and update instantly when a
   * booking's status changes. Without it, counts fall back to the RPC.
   */
  bookings?: CalendarBooking[];
  /** Highlights the day currently used as a filter */
  selectedDay?: string | null;
  /** Shorter day cells, for sidebars and dashboards */
  compact?: boolean;
  onDayClick?: (day: string, data: DayData) => void;
}

type Counts = { pending: number; confirmed: number; completed: number; cancelled: number };

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1A1A]";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const BADGES = [
  { key: "pending", label: "pending", cls: "bg-yellow-400" },
  { key: "confirmed", label: "confirmed", cls: "bg-emerald-400" },
  { key: "completed", label: "completed", cls: "bg-blue-400" },
] as const;

const toLocalIso = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// "2026-12-05" and "2026-12-05T00:00:00" must map to the same key
const dayKey = (d: string) => String(d).slice(0, 10);

const emptyCounts = (): Counts => ({ pending: 0, confirmed: 0, completed: 0, cancelled: 0 });

export default function AdminCalendar({
  bookings,
  selectedDay,
  compact = false,
  onDayClick,
}: AdminCalendarProps) {
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [rpcDays, setRpcDays] = useState<Record<string, DayData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayIso = toLocalIso(new Date());

  // ── Fetch month data (closed days + fallback counts) ─────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);

      const { data, error: rpcError } = await supabase.rpc("get_month_availability", {
        p_start: toLocalIso(start),
        p_end: toLocalIso(end),
      });
      if (cancelled) return;

      if (rpcError) {
        setError(rpcError.message);
        setRpcDays({});
      } else {
        const map: Record<string, DayData> = {};
        (data ?? []).forEach((row: any) => {
          const key = dayKey(row.day);
          map[key] = {
            day: key,
            is_blocked: !!row.is_blocked,
            pending_count: row.pending_count ?? 0,
            confirmed_count: row.confirmed_count ?? 0,
            completed_count: row.completed_count ?? 0,
            cancelled_count: row.cancelled_count ?? 0,
            total_minutes: row.total_minutes ?? 0,
          };
        });
        setRpcDays(map);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [year, month]);

  // When the dashboard jumps to a day (e.g. "Today"), show that month
  useEffect(() => {
    if (!selectedDay) return;
    const d = new Date(dayKey(selectedDay) + "T00:00:00");
    setCurrentDate((prev) =>
      prev.getFullYear() === d.getFullYear() && prev.getMonth() === d.getMonth()
        ? prev
        : new Date(d.getFullYear(), d.getMonth(), 1),
    );
  }, [selectedDay]);

  // ── Counts per day: from the dashboard's bookings when provided ──────────
  const countsByDay = useMemo(() => {
    const map: Record<string, Counts> = {};
    if (bookings) {
      bookings.forEach((b) => {
        const key = dayKey(b.date);
        const c = (map[key] ??= emptyCounts());
        if (b.status in c) c[b.status as keyof Counts] += 1;
      });
    } else {
      Object.values(rpcDays).forEach((d) => {
        map[d.day] = {
          pending: d.pending_count,
          confirmed: d.confirmed_count,
          completed: d.completed_count,
          cancelled: d.cancelled_count,
        };
      });
    }
    return map;
  }, [bookings, rpcDays]);

  // ── Calendar math ────────────────────────────────────────────────────────
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const monthTotals = useMemo(() => {
    const t = emptyCounts();
    for (let day = 1; day <= daysInMonth; day++) {
      const c = countsByDay[toLocalIso(new Date(year, month, day))];
      if (!c) continue;
      t.pending += c.pending;
      t.confirmed += c.confirmed;
      t.completed += c.completed;
    }
    return t;
  }, [countsByDay, daysInMonth, year, month]);

  const cellH = compact ? "h-14" : "h-14 sm:h-20";

  const goTo = (offset: number) => setCurrentDate(new Date(year, month + offset, 1));
  const isCurrentMonth =
    year === new Date().getFullYear() && month === new Date().getMonth();

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-[#1A1A1A] p-4 shadow-xl sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-white sm:text-xl">
            {MONTHS[month]} {year}
          </h3>
          {!isCurrentMonth && (
            <button
              onClick={() => setCurrentDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}
              className={`mt-0.5 rounded text-xs font-semibold text-[#FF007F] hover:text-white ${ring}`}
            >
              Jump to this month
            </button>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => goTo(-1)}
            aria-label="Previous month"
            className={`grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white ${ring}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button
            onClick={() => goTo(1)}
            aria-label="Next month"
            className={`grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white ${ring}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>

      {/* Month totals per status */}
      <ul className="mb-4 flex flex-wrap gap-2" aria-label="Bookings this month by status">
        {BADGES.map((b) => (
          <li
            key={b.key}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-gray-300"
          >
            <span className={`h-2 w-2 rounded-full ${b.cls}`} />
            <span className="capitalize">{b.label}</span>
            <span className="font-bold text-white">{monthTotals[b.key]}</span>
          </li>
        ))}
        <li className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-gray-300">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          Closed day
        </li>
      </ul>

      {error && (
        <p role="alert" className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          Couldn't load closed days: {error}
        </p>
      )}

      {/* Day names */}
      <div className="mb-1 grid grid-cols-7 gap-1" aria-hidden="true">
        {DAY_NAMES.map((d) => (
          <div key={d} className="py-2 text-center text-xs font-semibold text-gray-500">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className={`grid grid-cols-7 gap-1 ${loading ? "opacity-70" : ""}`} aria-busy={loading}>
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className={cellH} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const date = new Date(year, month, day);
          const iso = toLocalIso(date);
          const counts = countsByDay[iso] ?? emptyCounts();
          const isBlocked = rpcDays[iso]?.is_blocked ?? false;
          const isSelected = selectedDay ? dayKey(selectedDay) === iso : false;
          const isToday = iso === todayIso;

          // Pending first: it's the status that needs action
          const state = isBlocked
            ? "closed"
            : counts.pending > 0
              ? "pending"
              : counts.confirmed > 0
                ? "confirmed"
                : counts.completed > 0
                  ? "completed"
                  : "available";

          const tone = {
            closed: "bg-red-500/10 border-red-500/40 text-red-300 hover:bg-red-500/20",
            pending: "bg-yellow-500/10 border-yellow-500/40 text-yellow-100 hover:bg-yellow-500/20",
            confirmed: "bg-emerald-500/10 border-emerald-500/40 text-emerald-100 hover:bg-emerald-500/20",
            completed: "bg-blue-500/10 border-blue-500/40 text-blue-100 hover:bg-blue-500/20",
            available: "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10",
          }[state];

          const parts = BADGES.filter((b) => counts[b.key] > 0).map(
            (b) => `${counts[b.key]} ${b.label}`,
          );
          const label = `${date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}${isBlocked ? ", closed" : ""}${parts.length ? `: ${parts.join(", ")}` : ", no bookings"}`;

          return (
            <button
              key={day}
              onClick={() =>
                onDayClick?.(iso, {
                  day: iso,
                  is_blocked: isBlocked,
                  pending_count: counts.pending,
                  confirmed_count: counts.confirmed,
                  completed_count: counts.completed,
                  cancelled_count: counts.cancelled,
                  total_minutes: rpcDays[iso]?.total_minutes ?? 0,
                })
              }
              aria-label={label}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-lg border p-1 text-xs transition-colors ${cellH} ${ring} ${tone} ${
                isSelected ? "ring-2 ring-[#FF007F] ring-offset-2 ring-offset-[#1A1A1A]" : ""
              }`}
            >
              <span
                className={`text-sm font-bold ${
                  isToday ? "grid h-6 w-6 place-items-center rounded-full bg-[#FF007F] text-white" : ""
                }`}
              >
                {day}
              </span>

              {/* One numbered badge per status */}
              {parts.length > 0 ? (
                <span className="flex flex-wrap items-center justify-center gap-0.5">
                  {BADGES.map(
                    (b) =>
                      counts[b.key] > 0 && (
                        <span
                          key={b.key}
                          title={`${counts[b.key]} ${b.label}`}
                          className={`grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold leading-none text-black/80 ${b.cls}`}
                        >
                          {counts[b.key]}
                        </span>
                      ),
                  )}
                </span>
              ) : isBlocked ? (
                <span className="text-[9px] font-semibold">Closed</span>
              ) : null}

              {isBlocked && parts.length > 0 && (
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-400" title="Closed" />
              )}
            </button>
          );
        })}
      </div>

      {loading && <p className="mt-4 text-center text-xs text-gray-500">Loading month…</p>}
    </div>
  );
}