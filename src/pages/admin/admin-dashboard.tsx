import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import supabase from "../../config/supabaseClient";
import { listAllBookings } from "../../api/bookings";
import AdminCalendar from "../../components/admin/admin-calendar";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface Booking {
  id: string;
  date: string;
  time: string;
  status: string;
  notes: string;
  created_at: string;
  ig_username?: string | null;
  user: { full_name: string } | null;
  booking_services: {
    id: string;
    custom_image_url: string | null;
    service: { name: string } | null;
    design: { title: string; image_url: string } | null;
  }[];
}

type Status = "pending" | "confirmed" | "completed" | "cancelled";
type Filter = "all" | Status;
type Sort = "date" | "created";

type Preview = { src: string; caption: string };

// ─────────────────────────────────────────────────────────────────────────────
// Constants & helpers
// ─────────────────────────────────────────────────────────────────────────────

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]";

const STATUS: Record<Status, { label: string; badge: string; dot: string }> = {
  pending: {
    label: "Pending",
    badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20",
    dot: "bg-yellow-400",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-400",
  },
  completed: {
    label: "Completed",
    badge: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    dot: "bg-blue-400",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-500/10 text-red-300 border-red-500/20",
    dot: "bg-red-400",
  },
};

const statusMeta = (s: string) =>
  STATUS[s as Status] ?? {
    label: s,
    badge: "bg-white/5 text-gray-300 border-white/10",
    dot: "bg-gray-400",
  };

const pad = (n: number) => String(n).padStart(2, "0");

const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parseDate = (iso: string) => new Date(iso + "T00:00:00");

const dayDiff = (iso: string, today: string) =>
  Math.round(
    (parseDate(iso).getTime() - parseDate(today).getTime()) / 86400000,
  );

const relLabel = (diff: number) =>
  diff === 0
    ? "Today"
    : diff === 1
      ? "Tomorrow"
      : diff === -1
        ? "Yesterday"
        : diff > 1
          ? `In ${diff} days`
          : `${-diff} days ago`;

const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + parseInt(m[2], 10);
};

const timeAgo = (iso: string) => {
  const mins = Math.max(
    0,
    Math.round((Date.now() - new Date(iso).getTime()) / 60000),
  );
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days < 30
    ? `${days}d ago`
    : new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
};

const cleanHandle = (h: string) => h.trim().replace(/^@+/, "");

const formatFullDate = (iso: string) =>
  parseDate(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

// ─────────────────────────────────────────────────────────────────────────────
// Small components
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const m = statusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${m.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent,
  onClick,
  loading,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: boolean;
  onClick?: () => void;
  loading?: boolean;
}) {
  const cls = `text-left rounded-2xl border p-4 sm:p-5 transition-all ${
    accent
      ? "bg-[#FF007F]/10 border-[#FF007F]/30"
      : "bg-[#1A1A1A] border-white/10"
  } ${onClick ? `hover:border-[#FF007F]/60 active:scale-[0.99] ${ring}` : ""}`;

  const body = (
    <>
      <p className="text-sm font-semibold text-gray-400">{label}</p>
      {loading ? (
        <div className="mt-2 h-8 w-16 rounded-lg bg-white/10 animate-pulse" />
      ) : (
        <p
          className={`mt-1 text-2xl font-bold sm:text-3xl ${
            accent && value > 0 ? "text-[#FF007F]" : "text-white"
          }`}
        >
          {value}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </>
  );

  return onClick ? (
    <button onClick={onClick} className={cls}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function ServiceRow({
  item,
  onPreview,
}: {
  item: Booking["booking_services"][number];
  onPreview: (p: Preview) => void;
}) {
  const src = item.design?.image_url || item.custom_image_url || null;
  const caption =
    item.design?.title || item.service?.name || "Custom inspiration";

  return (
    <li className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
      {src ? (
        <button
          onClick={() => onPreview({ src, caption })}
          aria-label={`View image: ${caption}`}
          className={`shrink-0 overflow-hidden rounded-lg border border-white/10 ${ring}`}
        >
          <img
            src={src}
            alt=""
            className="h-14 w-12 object-cover hover:scale-105 transition-transform"
          />
        </button>
      ) : (
        <div className="grid h-14 w-12 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/50 text-gray-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm font-bold text-white truncate">
          {item.service?.name ?? "Service"}
        </p>
        {item.design && (
          <p className="text-xs text-gray-400 truncate">
            Design: {item.design.title}
          </p>
        )}
        {item.custom_image_url && !item.design && (
          <p className="text-xs text-[#FF007F]">Custom inspiration photo</p>
        )}
      </div>
    </li>
  );
}

function BookingCard({
  booking,
  today,
  updating,
  confirmingCancel,
  onStatus,
  onAskCancel,
  onPreview,
}: {
  booking: Booking;
  today: string;
  updating: boolean;
  confirmingCancel: boolean;
  onStatus: (id: string, status: Status) => void;
  onAskCancel: (id: string | null) => void;
  onPreview: (p: Preview) => void;
}) {
  const diff = dayDiff(booking.date, today);
  const d = parseDate(booking.date);
  const status = booking.status as Status;
  const isClosed = status === "completed" || status === "cancelled";
  const handle = booking.ig_username ? cleanHandle(booking.ig_username) : "";
  const name = booking.user?.full_name || "Unknown client";

  const primary =
    status === "pending"
      ? { label: "Confirm", to: "confirmed" as Status }
      : status === "confirmed"
        ? { label: "Mark completed", to: "completed" as Status }
        : null;
  const canCancel = status === "pending" || status === "confirmed";

  return (
    <article
      className={`rounded-2xl border bg-[#1A1A1A] p-4 sm:p-5 xl:p-6 transition-colors hover:border-white/20 ${
        status === "pending" ? "border-yellow-500/25" : "border-white/10"
      } ${isClosed ? "opacity-75 hover:opacity-100" : ""}`}
    >
      <div className="flex flex-wrap gap-5 lg:gap-6">
        {/* Left: when + who */}
        <div className="min-w-0 grow basis-[17rem] space-y-4">
          <div className="flex items-start gap-4">
            <div className="shrink-0 w-14 rounded-xl border border-[#FF007F]/20 bg-[#FF007F]/10 py-2 text-center">
              <p className="text-xs font-semibold text-[#FF007F] leading-none">
                {d.toLocaleDateString("en-US", { month: "short" })}
              </p>
              <p className="mt-1 text-xl font-bold leading-tight text-white">
                {d.getDate()}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold">
                {d.toLocaleDateString("en-US", { weekday: "long" })},{" "}
                {booking.time}
              </p>
              <p className="text-sm text-gray-400">{relLabel(diff)}</p>
              <div className="mt-2">
                <StatusBadge status={booking.status} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-black/40 p-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FF007F]/20 text-lg font-bold text-[#FF007F]">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold text-white">{name}</p>
              {handle ? (
                <a
                  href={`https://instagram.com/${handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`text-sm text-[#FF007F] hover:underline rounded ${ring}`}
                >
                  @{handle}
                </a>
              ) : (
                <p className="text-xs text-gray-500">No Instagram provided</p>
              )}
              <p className="text-xs text-gray-500">
                Requested {timeAgo(booking.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Right: services, notes, actions */}
        <div className="min-w-0 grow-[2] basis-[22rem] rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4">
          <h3 className="mb-3 text-sm font-semibold text-white">
            Services ({booking.booking_services.length})
          </h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-2">
            {booking.booking_services.map((item, i) => (
              <ServiceRow key={item.id || i} item={item} onPreview={onPreview} />
            ))}
          </ul>

          {booking.notes && (
            <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3">
              <p className="mb-1 text-xs font-semibold text-yellow-400">
                Client notes
              </p>
              <p className="text-sm text-yellow-100/80 break-words">
                {booking.notes}
              </p>
            </div>
          )}

          {(primary || canCancel) && (
            <div className="mt-5 border-t border-white/5 pt-4">
              {confirmingCancel ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-gray-300">
                    {status === "pending" ? "Decline" : "Cancel"} this booking
                    for{" "}
                    <span className="font-semibold text-white">{name}</span>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onAskCancel(null)}
                      className={`flex-1 sm:flex-none rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`}
                    >
                      Keep
                    </button>
                    <button
                      onClick={() => onStatus(booking.id, "cancelled")}
                      disabled={updating}
                      className={`flex-1 sm:flex-none rounded-lg bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
                    >
                      {updating ? "Working…" : "Yes, cancel"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap justify-end gap-2">
                  {canCancel && (
                    <button
                      onClick={() => onAskCancel(booking.id)}
                      className={`grow sm:grow-0 rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 ${ring}`}
                    >
                      {status === "pending" ? "Decline" : "Cancel"}
                    </button>
                  )}
                  {primary && (
                    <button
                      onClick={() => onStatus(booking.id, primary.to)}
                      disabled={updating}
                      className={`grow sm:grow-0 rounded-lg bg-[#FF007F] px-5 py-2 text-sm font-bold text-white hover:bg-[#ff1a8c] active:scale-[0.98] transition-all disabled:opacity-50 ${ring}`}
                    >
                      {updating ? "Updating…" : primary.label}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("date");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "err"; text: string } | null>(
    null,
  );

  const bookingsRef = useRef<HTMLElement>(null);

  const today = useMemo(() => localISO(), []);

  const showToast = useCallback((tone: "ok" | "err", text: string) => {
    setToast({ tone, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // ── Fetch bookings ──────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllBookings();
      setBookings(data as unknown as Booking[]);
    } catch (err: any) {
      setError(err.message ?? "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ── Fetch total users ───────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { count } = await supabase
        .from("user_profiles")
        .select("*", { count: "exact", head: true });
      if (count !== null) setTotalUsers(count);
      setUsersLoading(false);
    })();
  }, []);

  // Escape closes the image preview
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPreview(null);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [preview]);

  // ── Update status (optimistic) ──────────────────────────────────────────
  const updateStatus = async (id: string, status: Status) => {
    const snapshot = bookings;
    setUpdatingId(id);
    setBookings((b) => b.map((x) => (x.id === id ? { ...x, status } : x)));
    const { error: err } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", id);
    setUpdatingId(null);
    setConfirmCancelId(null);
    if (err) {
      setBookings(snapshot);
      showToast("err", `Couldn't update booking: ${err.message}`);
    } else {
      showToast("ok", `Booking marked ${STATUS[status].label.toLowerCase()}.`);
    }
  };

  // ── Handle calendar day click ──────────────────────────────────────────
  const handleDayClick = (day: string) => {
    setSelectedDay(day);
    setVisible(PAGE_SIZE);
    setTimeout(
      () =>
        bookingsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      100,
    );
  };

  // ── Derived data ────────────────────────────────────────────────────────
  const counts = useMemo(() => {
    const c = {
      all: bookings.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    bookings.forEach((b) => {
      if (b.status in c) c[b.status as Status] += 1;
    });
    return c;
  }, [bookings]);

  const todayCount = useMemo(
    () =>
      bookings.filter((b) => b.date === today && b.status !== "cancelled")
        .length,
    [bookings, today],
  );

  const weekCount = useMemo(
    () =>
      bookings.filter((b) => {
        const d = dayDiff(b.date, today);
        return d >= 0 && d <= 7 && b.status !== "cancelled";
      }).length,
    [bookings, today],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bookings.filter((b) => {
      // 👇 Filter by selected day
      if (selectedDay && b.date !== selectedDay) return false;
      if (filter !== "all" && b.status !== filter) return false;
      if (!q) return true;

      const hay = [
        b.user?.full_name,
        b.ig_username,
        b.date,
        b.time,
        b.status,
        ...b.booking_services.flatMap((s) => [
          s.service?.name,
          s.design?.title,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sort === "created")
        return (b.created_at || "").localeCompare(a.created_at || "");
      const au = a.date >= today;
      const bu = b.date >= today;
      if (au !== bu) return au ? -1 : 1;
      const dir = au ? 1 : -1;
      const byDate = a.date.localeCompare(b.date) * dir;
      return byDate || (toMinutes(a.time) - toMinutes(b.time)) * dir;
    });
  }, [bookings, filter, query, sort, today, selectedDay]);

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "confirmed", label: "Confirmed" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
  ];

  const initialLoading = loading && bookings.length === 0;

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto w-full min-w-0 p-4 sm:p-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white sm:text-3xl xl:text-4xl">
            Admin overview
          </h1>
          <p className="mt-1 text-sm text-gray-400 sm:text-base">
            Review requests, confirm appointments, and keep the schedule moving.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className={`shrink-0 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50 transition-colors ${ring}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={loading ? "animate-spin" : ""}
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          <span className="hidden sm:inline">
            {loading ? "Refreshing…" : "Refresh"}
          </span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          <span>{error}</span>
          <button
            onClick={load}
            className="shrink-0 font-semibold text-white underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats */}
      <section
        aria-label="Summary"
        className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3 sm:gap-4"
      >
        <StatCard
          label="Needs approval"
          value={counts.pending}
          hint={counts.pending > 0 ? "Tap to review" : "All caught up"}
          accent
          loading={initialLoading}
          onClick={() => {
            setFilter("pending");
            setVisible(PAGE_SIZE);
            setSelectedDay(null);
          }}
        />
        <StatCard
          label="Today"
          value={todayCount}
          hint="Appointments"
          loading={initialLoading}
          onClick={() => handleDayClick(today)}
        />
        <StatCard
          label="Next 7 days"
          value={weekCount}
          hint="Excludes cancelled"
          loading={initialLoading}
        />
        <StatCard
          label="Total clients"
          value={totalUsers}
          hint={`${counts.all} bookings overall`}
          loading={usersLoading}
        />
      </section>

      {/* Calendar */}
      <section>
        <AdminCalendar onDayClick={handleDayClick} />

        {/* 👇 Active date filter banner */}
        {selectedDay && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1A1A] border border-[#FF007F]/30 rounded-2xl px-5 py-4 mt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FF007F]/15 text-[#FF007F] flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 font-bold">
                  Filtering by date
                </p>
                <p className="text-white font-bold">
                  {formatFullDate(selectedDay)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {selectedDay !== today && (
                <button
                  onClick={() => handleDayClick(today)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold text-[#FF007F] hover:bg-[#FF007F]/10 transition-colors ${ring}`}
                >
                  Jump to today
                </button>
              )}
              <button
                onClick={() => {
                  setSelectedDay(null);
                  setVisible(PAGE_SIZE);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold bg-white/5 hover:bg-white/10 text-white transition-colors ${ring}`}
              >
                Clear date filter
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Bookings */}
      <section
        ref={bookingsRef}
        aria-label="Bookings"
        className="space-y-4 scroll-mt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white">
            Bookings
            {selectedDay && (
              <span className="ml-2 text-sm font-normal text-gray-400">
                · {formatFullDate(selectedDay)}
              </span>
            )}
          </h2>

          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 basis-48 sm:w-64 sm:flex-none xl:w-80">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Search client, service, @handle"
                aria-label="Search bookings"
                className="w-full rounded-xl border border-white/10 bg-black py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort bookings"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-3 py-2.5 sm:flex-none text-sm text-white focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30 [color-scheme:dark]"
            >
              <option value="date">Upcoming first</option>
              <option value="created">Newest requests</option>
            </select>
          </div>
        </div>

        {/* Status tabs */}
        <div
          role="tablist"
          aria-label="Filter by status"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(t.key);
                  setVisible(PAGE_SIZE);
                }}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all ${ring} ${
                  active
                    ? "border-[#FF007F] bg-[#FF007F] text-white"
                    : "border-white/10 bg-[#1A1A1A] text-gray-400 hover:text-white"
                }`}
              >
                {t.label}
                <span
                  className={`ml-2 text-xs ${
                    active ? "text-white/80" : "text-gray-500"
                  }`}
                >
                  {counts[t.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* List */}
        {initialLoading ? (
          <ul
            className="space-y-4"
            aria-busy="true"
            aria-label="Loading bookings"
          >
            {[0, 1, 2].map((i) => (
              <li
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-white/5 bg-[#1A1A1A]"
              />
            ))}
          </ul>
        ) : shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#1A1A1A]/50 px-6 py-16 text-center">
            <p className="font-semibold text-white">
              {selectedDay
                ? "No bookings on this day"
                : bookings.length === 0
                  ? "No bookings yet"
                  : "No bookings match"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {selectedDay
                ? "Try a different date or clear the date filter."
                : bookings.length === 0
                  ? "New requests will show up here."
                  : "Try a different status or search."}
            </p>
            {(filter !== "all" || query || selectedDay) && (
              <button
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                  setSelectedDay(null);
                }}
                className={`mt-5 rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5 ${ring}`}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {shown.slice(0, visible).map((b) => (
                <li key={b.id}>
                  <BookingCard
                    booking={b}
                    today={today}
                    updating={updatingId === b.id}
                    confirmingCancel={confirmCancelId === b.id}
                    onStatus={updateStatus}
                    onAskCancel={setConfirmCancelId}
                    onPreview={setPreview}
                  />
                </li>
              ))}
            </ul>

            <div className="flex flex-col items-center gap-3 pt-2">
              <p className="text-xs text-gray-500 sm:text-sm">
                Showing {Math.min(visible, shown.length)} of {shown.length}
              </p>
              {visible < shown.length && (
                <button
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className={`rounded-full border border-white/10 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/5 ${ring}`}
                >
                  Show more
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {/* Toast */}
      {toast &&
        createPortal(
          <div
            role={toast.tone === "err" ? "alert" : "status"}
            className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[100] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border bg-[#1A1A1A] px-4 py-3 text-sm text-white shadow-2xl animate-in slide-in-from-bottom-4 fade-in duration-300 ${
              toast.tone === "err"
                ? "border-red-500/30"
                : "border-emerald-500/30"
            }`}
          >
            {toast.text}
          </div>,
          document.body,
        )}

      {/* Image preview */}
      {preview &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={preview.caption}
            onClick={() => setPreview(null)}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              onClick={() => setPreview(null)}
              aria-label="Close preview"
              className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 ${ring}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
            <img
              src={preview.src}
              alt={preview.caption}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80dvh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <p className="text-sm text-gray-300">{preview.caption}</p>
          </div>,
          document.body,
        )}
    </div>
  );
}