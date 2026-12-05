import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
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

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const BOOKINGS_PATH = "/admin/bookings";
const USERS_PATH = "/admin/users";
const QUEUE_SIZE = 5;

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]";

const STATUS: Record<Status, { label: string; badge: string; dot: string }> = {
  pending: { label: "Pending", badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20", dot: "bg-yellow-400" },
  confirmed: { label: "Confirmed", badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", dot: "bg-emerald-400" },
  completed: { label: "Completed", badge: "bg-blue-500/10 text-blue-300 border-blue-500/20", dot: "bg-blue-400" },
  cancelled: { label: "Cancelled", badge: "bg-red-500/10 text-red-300 border-red-500/20", dot: "bg-red-400" },
};

const statusMeta = (s: string) =>
  STATUS[s as Status] ?? { label: s, badge: "bg-white/5 text-gray-300 border-white/10", dot: "bg-gray-400" };

const pad = (n: number) => String(n).padStart(2, "0");
const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = (iso: string) => new Date(iso + "T00:00:00");
const dayDiff = (iso: string, today: string) =>
  Math.round((parseDate(iso).getTime() - parseDate(today).getTime()) / 86400000);

const relLabel = (diff: number) =>
  diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : diff > 1 ? `In ${diff} days` : `${-diff} days ago`;

const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + parseInt(m[2], 10);
};

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const serviceNames = (b: Booking) =>
  b.booking_services.map((s) => s.service?.name).filter(Boolean).join(" + ") || "No services";

// ─────────────────────────────────────────────────────────────────────────────
// Small components
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const m = statusMeta(status);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${m.badge}`}>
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
    accent ? "bg-[#FF007F]/10 border-[#FF007F]/30" : "bg-[#1A1A1A] border-white/10"
  } ${onClick ? `hover:border-[#FF007F]/60 active:scale-[0.99] ${ring}` : ""}`;

  const body = (
    <>
      <p className="text-sm font-semibold text-gray-400">{label}</p>
      {loading ? (
        <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-white/10" />
      ) : (
        <p className={`mt-1 text-2xl font-bold sm:text-3xl ${accent && value > 0 ? "text-[#FF007F]" : "text-white"}`}>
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

function Panel({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#1A1A1A]">
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-4 sm:px-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          {title}
          {count !== undefined && count > 0 && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-gray-300">{count}</span>
          )}
        </h2>
        {action}
      </div>
      <div className="p-2 sm:p-3">{children}</div>
    </section>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="px-4 py-10 text-center">
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-1 text-sm text-gray-500">{text}</p>
    </div>
  );
}

function RequestRow({
  booking,
  today,
  updating,
  confirming,
  onStatus,
  onAskDecline,
}: {
  booking: Booking;
  today: string;
  updating: boolean;
  confirming: boolean;
  onStatus: (id: string, status: Status) => void;
  onAskDecline: (id: string | null) => void;
}) {
  const name = booking.user?.full_name || "Unknown client";
  const handle = booking.ig_username?.trim().replace(/^@+/, "");
  const diff = dayDiff(booking.date, today);
  const d = parseDate(booking.date);
  const passed = diff < 0;

  return (
    <li className="rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex min-w-0 grow basis-56 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FF007F]/20 text-lg font-bold text-[#FF007F]">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-white">{name}</p>
            <p className="truncate text-xs text-gray-400">
              {handle ? `@${handle} · ` : ""}
              requested {timeAgo(booking.created_at)}
            </p>
          </div>
        </div>

        <div className="min-w-0 grow basis-44">
          <p className="text-sm font-semibold text-white">
            {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at {booking.time}
          </p>
          <p className="truncate text-xs text-gray-400">
            <span className={passed ? "text-red-300" : ""}>{passed ? "Date passed" : relLabel(diff)}</span> ·{" "}
            {serviceNames(booking)}
          </p>
        </div>

        {confirming ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto">
            <span className="text-sm text-gray-300">Decline this request?</span>
            <div className="flex gap-2">
              <button
                onClick={() => onAskDecline(null)}
                className={`rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`}
              >
                Keep
              </button>
              <button
                onClick={() => onStatus(booking.id, "cancelled")}
                disabled={updating}
                className={`rounded-lg bg-red-500 px-3 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
              >
                {updating ? "Working…" : "Yes, decline"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              onClick={() => onAskDecline(booking.id)}
              className={`grow rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 sm:grow-0 ${ring}`}
            >
              Decline
            </button>
            <button
              onClick={() => onStatus(booking.id, "confirmed")}
              disabled={updating}
              className={`grow rounded-lg bg-[#FF007F] px-5 py-2 text-sm font-bold text-white hover:bg-[#ff1a8c] active:scale-[0.98] disabled:opacity-50 sm:grow-0 ${ring}`}
            >
              {updating ? "Confirming…" : "Confirm"}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeclineId, setConfirmDeclineId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const today = useMemo(() => localISO(), []);

  const showToast = useCallback((tone: "ok" | "err", text: string) => {
    setToast({ tone, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // ── Data ────────────────────────────────────────────────────────────────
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

  useEffect(() => {
    (async () => {
      const { count } = await supabase.from("user_profiles").select("*", { count: "exact", head: true });
      if (count !== null) setTotalUsers(count);
      setUsersLoading(false);
    })();
  }, []);

  // ── Confirm / decline (optimistic) ──────────────────────────────────────
  const updateStatus = async (id: string, status: Status) => {
    const snapshot = bookings;
    setUpdatingId(id);
    setBookings((b) => b.map((x) => (x.id === id ? { ...x, status } : x)));
    const { error: err } = await supabase.from("bookings").update({ status }).eq("id", id);
    setUpdatingId(null);
    setConfirmDeclineId(null);
    if (err) {
      setBookings(snapshot);
      showToast("err", `Couldn't update booking: ${err.message}`);
    } else {
      showToast("ok", status === "confirmed" ? "Booking confirmed." : "Request declined.");
    }
  };

  // ── Derived data ────────────────────────────────────────────────────────
  const pendingAll = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "pending")
        .sort((a, b) => (a.created_at || "").localeCompare(b.created_at || "")), // oldest request first
    [bookings],
  );
  const queue = pendingAll.slice(0, QUEUE_SIZE);

  const todayList = useMemo(
    () =>
      bookings
        .filter((b) => b.date === today && b.status !== "cancelled")
        .sort((a, b) => toMinutes(a.time) - toMinutes(b.time)),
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

  const initialLoading = loading && bookings.length === 0;

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto w-full min-w-0 p-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white sm:text-3xl xl:text-4xl">Admin overview</h1>
          <p className="mt-1 text-sm text-gray-400 sm:text-base">
            What needs your attention today.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50 ${ring}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? "animate-spin" : ""} aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          <span className="hidden sm:inline">{loading ? "Refreshing…" : "Refresh"}</span>
        </button>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button onClick={load} className="shrink-0 font-semibold text-white underline underline-offset-2">
            Retry
          </button>
        </div>
      )}

      {/* Stats: each card opens the matching view on the Bookings page */}
      <section aria-label="Summary" className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3 sm:gap-4">
        <StatCard
          label="Needs approval"
          value={pendingAll.length}
          hint={pendingAll.length > 0 ? "Tap to review" : "All caught up"}
          accent
          loading={initialLoading}
          onClick={() => navigate(`${BOOKINGS_PATH}?status=pending`)}
        />
        <StatCard
          label="Today"
          value={todayList.length}
          hint="Appointments"
          loading={initialLoading}
          onClick={() => navigate(`${BOOKINGS_PATH}?date=${today}`)}
        />
        <StatCard
          label="Next 7 days"
          value={weekCount}
          hint="Excludes cancelled"
          loading={initialLoading}
          onClick={() => navigate(BOOKINGS_PATH)}
        />
        <StatCard
          label="Total clients"
          value={totalUsers}
          hint="Registered users"
          loading={usersLoading}
          onClick={() => navigate(USERS_PATH)}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
        {/* Main column: queue + today */}
        <div className="min-w-0 space-y-6">
          <Panel
            title="Needs approval"
            count={pendingAll.length}
            action={
              pendingAll.length > 0 && (
                <Link
                  to={`${BOOKINGS_PATH}?status=pending`}
                  className={`rounded text-sm font-semibold text-[#FF007F] hover:text-white ${ring}`}
                >
                  View all
                </Link>
              )
            }
          >
            {initialLoading ? (
              <ul className="space-y-2" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="h-20 animate-pulse rounded-xl bg-white/5" />
                ))}
              </ul>
            ) : queue.length === 0 ? (
              <EmptyState title="You're all caught up" text="New booking requests will show up here." />
            ) : (
              <>
                <ul className="space-y-2">
                  {queue.map((b) => (
                    <RequestRow
                      key={b.id}
                      booking={b}
                      today={today}
                      updating={updatingId === b.id}
                      confirming={confirmDeclineId === b.id}
                      onStatus={updateStatus}
                      onAskDecline={setConfirmDeclineId}
                    />
                  ))}
                </ul>
                {pendingAll.length > QUEUE_SIZE && (
                  <p className="px-2 pb-1 pt-3 text-center text-xs text-gray-500">
                    +{pendingAll.length - QUEUE_SIZE} more waiting.{" "}
                    <Link to={`${BOOKINGS_PATH}?status=pending`} className="font-semibold text-[#FF007F] hover:underline">
                      Review them all
                    </Link>
                  </p>
                )}
              </>
            )}
          </Panel>

          <Panel
            title="Today's schedule"
            count={todayList.length}
            action={
              todayList.length > 0 && (
                <Link
                  to={`${BOOKINGS_PATH}?date=${today}`}
                  className={`rounded text-sm font-semibold text-[#FF007F] hover:text-white ${ring}`}
                >
                  Open day
                </Link>
              )
            }
          >
            {initialLoading ? (
              <ul className="space-y-2" aria-busy="true">
                {[0, 1].map((i) => (
                  <li key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
                ))}
              </ul>
            ) : todayList.length === 0 ? (
              <EmptyState title="No appointments today" text="Enjoy the breathing room." />
            ) : (
              <ul className="space-y-2">
                {todayList.map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4"
                  >
                    <p className="w-20 shrink-0 text-sm font-bold text-white">{b.time}</p>
                    <div className="min-w-0 grow basis-40">
                      <p className="truncate font-semibold text-white">{b.user?.full_name || "Unknown client"}</p>
                      <p className="truncate text-xs text-gray-400">{serviceNames(b)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {/* Side column: compact calendar (clicking a day opens it on Bookings) */}
        <aside aria-label="Calendar" className="min-w-0 xl:sticky xl:top-24">
          <AdminCalendar
            compact
            bookings={bookings}
            onDayClick={(day) => navigate(`${BOOKINGS_PATH}?date=${day}`)}
          />
        </aside>
      </div>

      {/* Toast */}
      {toast &&
        createPortal(
          <div
            role={toast.tone === "err" ? "alert" : "status"}
            className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[100] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border bg-[#1A1A1A] px-4 py-3 text-sm text-white shadow-2xl animate-in slide-in-from-bottom-4 fade-in duration-300 ${
              toast.tone === "err" ? "border-red-500/30" : "border-emerald-500/30"
            }`}
          >
            {toast.text}
          </div>,
          document.body,
        )}
    </div>
  );
}