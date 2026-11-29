import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import { useAuth } from "../context/authContext";
import { listUserBookings } from "../api/bookings";
import supabase from "../config/supabaseClient";
import type { Booking } from "../interfaces/interface";

// Your Booking type may not include ig_username; it's optional here.
type UserBooking = Booking & { ig_username?: string | null };

type Status = "pending" | "confirmed" | "completed" | "cancelled";
type Tab = "upcoming" | "past";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]";

const STATUS: Record<
  Status,
  { label: string; badge: string; dot: string; message: string }
> = {
  pending: {
    label: "Pending",
    badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20",
    dot: "bg-yellow-400",
    message: "Waiting for confirmation. We'll message you by DM or email.",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-400",
    message: "You're all set. See you then!",
  },
  completed: {
    label: "Completed",
    badge: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    dot: "bg-blue-400",
    message: "Thanks for visiting us.",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-500/10 text-red-300 border-red-500/20",
    dot: "bg-red-400",
    message: "This booking was cancelled.",
  },
};

const statusMeta = (s: string) =>
  STATUS[s as Status] ?? {
    label: s,
    badge: "bg-white/5 text-gray-300 border-white/10",
    dot: "bg-gray-400",
    message: "",
  };

const pad = (n: number) => String(n).padStart(2, "0");

// Local date (not UTC) so "today" is right in every timezone
const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parseDate = (iso: string) => new Date(iso + "T00:00:00");

const dayDiff = (iso: string, today: string) =>
  Math.round((parseDate(iso).getTime() - parseDate(today).getTime()) / 86400000);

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

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-3 sm:p-4 lg:flex lg:items-center lg:justify-between">
      <p className="text-xs font-semibold text-gray-400 sm:text-sm">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white sm:text-3xl lg:mt-0">{value}</p>
    </div>
  );
}

function UserBookingCard({
  booking,
  today,
  featured = false,
  isPast = false,
  confirming,
  cancelling,
  onAskCancel,
  onCancel,
  onPreview,
}: {
  booking: UserBooking;
  today: string;
  featured?: boolean;
  isPast?: boolean;
  confirming: boolean;
  cancelling: boolean;
  onAskCancel: (id: string | null) => void;
  onCancel: (id: string) => void;
  onPreview: (p: { src: string; caption: string }) => void;
}) {
  const d = parseDate(booking.date);
  const diff = dayDiff(booking.date, today);
  const status = booking.status as Status;
  const meta = statusMeta(booking.status);
  const canCancel = !isPast && (status === "pending" || status === "confirmed");
  const handle = booking.ig_username?.trim().replace(/^@+/, "");

  return (
    <article
      className={`rounded-2xl border p-4 sm:p-5 xl:p-6 transition-colors ${
        featured
          ? "border-[#FF007F]/40 bg-gradient-to-br from-[#FF007F]/10 to-[#1A1A1A] shadow-[0_0_40px_rgba(255,0,127,0.12)]"
          : "border-white/10 bg-[#1A1A1A] hover:border-white/20"
      } ${isPast ? "opacity-80 hover:opacity-100" : ""}`}
    >
      {featured && (
        <p className="mb-3 text-sm font-semibold text-[#FF007F]">
          Next up: {relLabel(diff).toLowerCase()}
        </p>
      )}

      <div className="flex flex-col gap-5 md:flex-row md:gap-6">
        {/* When */}
        <div className="flex items-start gap-4 md:w-60 md:shrink-0 xl:w-64">
          <div className="w-14 shrink-0 rounded-xl border border-[#FF007F]/20 bg-[#FF007F]/10 py-2 text-center">
            <p className="text-xs font-semibold leading-none text-[#FF007F]">
              {d.toLocaleDateString("en-US", { month: "short" })}
            </p>
            <p className="mt-1 text-xl font-bold leading-tight text-white">{d.getDate()}</p>
          </div>
          <div className="min-w-0">
            <p className="font-bold text-white">
              {d.toLocaleDateString("en-US", { weekday: "long" })}, {booking.time}
            </p>
            <p className="text-sm text-gray-400">
              {d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </p>
            <div className="mt-2">
              <StatusBadge status={booking.status} />
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1 md:border-l md:border-white/10 md:pl-6">
          <h3 className="mb-3 text-sm font-semibold text-white">
            Your services ({booking.booking_services.length})
          </h3>

          <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-1">
            {booking.booking_services.map((item, i) => {
              const src = item.design?.image_url || item.custom_image_url || null;
              const caption = item.design?.title || item.service?.name || "Your inspiration";
              return (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-2.5"
                >
                  {src ? (
                    <button
                      onClick={() => onPreview({ src, caption })}
                      aria-label={`View image: ${caption}`}
                      className={`shrink-0 overflow-hidden rounded-lg border border-white/10 ${ring}`}
                    >
                      <img src={src} alt="" className="h-14 w-12 object-cover" />
                    </button>
                  ) : (
                    <div className="grid h-14 w-12 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/50 text-gray-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {item.service?.name ?? "Service"}
                    </p>
                    {item.design && (
                      <p className="truncate text-xs text-gray-400">Design: {item.design.title}</p>
                    )}
                    {item.custom_image_url && !item.design && (
                      <p className="text-xs text-[#FF007F]">Your inspiration photo</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {booking.notes && (
            <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3">
              <p className="mb-1 text-xs font-semibold text-gray-400">Your notes</p>
              <p className="break-words text-sm text-gray-200">{booking.notes}</p>
            </div>
          )}

          <p className="mt-4 text-sm text-gray-400">
            {meta.message}
            {handle && !isPast && status !== "cancelled" && (
              <>
                {" "}
                We'll reach out at <span className="text-white">@{handle}</span>.
              </>
            )}
          </p>

          {/* Actions */}
          {(canCancel || (isPast && status === "completed")) && (
            <div className="mt-4 border-t border-white/5 pt-4">
              {confirming ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-gray-300">Cancel this appointment?</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onAskCancel(null)}
                      className={`flex-1 rounded-lg bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 sm:flex-none ${ring}`}
                    >
                      Keep it
                    </button>
                    <button
                      onClick={() => onCancel(booking.id)}
                      disabled={cancelling}
                      className={`flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 sm:flex-none ${ring}`}
                    >
                      {cancelling ? "Cancelling…" : "Yes, cancel"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex sm:justify-end">
                  {canCancel ? (
                    <button
                      onClick={() => onAskCancel(booking.id)}
                      className={`w-full rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 sm:w-auto ${ring}`}
                    >
                      Cancel appointment
                    </button>
                  ) : (
                    <Link
                      to="/"
                      className={`w-full rounded-lg bg-[#FF007F] px-5 py-2 text-center text-sm font-bold text-white hover:bg-[#ff1a8c] sm:w-auto ${ring}`}
                    >
                      Book again
                    </Link>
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

export default function UserDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<Tab>("upcoming");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ src: string; caption: string } | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const today = useMemo(() => localISO(), []);

  const showToast = useCallback((tone: "ok" | "err", text: string) => {
    setToast({ tone, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await listUserBookings(user.id);
      setBookings(data as unknown as UserBooking[]);
    } catch (err: any) {
      setError(err.message ?? "Couldn't load your bookings");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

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

  // Upcoming: soonest first. Past: most recent first.
  const { upcoming, past } = useMemo(() => {
    const up = bookings
      .filter((b) => b.date >= today && b.status !== "cancelled" && b.status !== "completed")
      .sort((a, b) => a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time));
    const pa = bookings
      .filter((b) => !(b.date >= today && b.status !== "cancelled" && b.status !== "completed"))
      .sort((a, b) => b.date.localeCompare(a.date) || toMinutes(b.time) - toMinutes(a.time));
    return { upcoming: up, past: pa };
  }, [bookings, today]);

  const completedCount = useMemo(
    () => bookings.filter((b) => b.status === "completed").length,
    [bookings],
  );

  const cancelBooking = async (id: string) => {
    if (!user) return;
    setCancellingId(id);
    const { error: err } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("user_id", user.id);
    setCancellingId(null);
    setConfirmId(null);
    if (err) {
      showToast("err", `Couldn't cancel: ${err.message}`);
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
    showToast("ok", "Your appointment was cancelled.");
  };

  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "there";
  const list = tab === "upcoming" ? upcoming : past;

  // ── Loading / error ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:py-8" aria-busy="true">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white/10" />
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#1A1A1A]" />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-2xl bg-[#1A1A1A]" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-lg font-bold text-white">We couldn't load your bookings</p>
        <p className="mt-1 text-sm text-red-300">{error}</p>
        <button
          onClick={load}
          className={`mt-5 rounded-xl bg-[#FF007F] px-6 py-3 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
        >
          Try again
        </button>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8 xl:max-w-6xl">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white sm:text-3xl xl:text-4xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-gray-400 sm:text-base">
            Track your appointments and book your next set.
          </p>
        </div>
        <Link
          to="/"
          className={`inline-flex items-center justify-center rounded-xl bg-[#FF007F] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF007F]/20 hover:bg-[#ff1a8c] active:scale-[0.98] transition-all lg:hidden ${ring}`}
        >
          Book a new set
        </Link>
      </header>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Summary: row on small screens, sticky sidebar on lg+ */}
        <aside aria-label="Summary" className="space-y-4 lg:order-2 lg:sticky lg:top-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-1 lg:gap-3">
            <Stat label="Upcoming" value={upcoming.length} />
            <Stat label="Completed" value={completedCount} />
            <Stat label="All bookings" value={bookings.length} />
          </div>

          <div className="hidden rounded-2xl border border-[#FF007F]/30 bg-[#FF007F]/10 p-5 lg:block">
            <p className="font-bold text-white">Ready for a fresh set?</p>
            <p className="mt-1 text-sm text-gray-300">
              Browse the gallery and request a time that works for you.
            </p>
            <Link
              to="/"
              className={`mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#FF007F] px-5 py-3 text-sm font-bold text-white hover:bg-[#ff1a8c] active:scale-[0.98] transition-all ${ring}`}
            >
              Book a new set
            </Link>
          </div>
        </aside>

        <div className="min-w-0 space-y-6 sm:space-y-8 lg:order-1">

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Appointments"
        className="inline-flex rounded-xl border border-white/10 bg-[#1A1A1A] p-1"
      >
        {(
          [
            ["upcoming", "Upcoming", upcoming.length],
            ["past", "Past", past.length],
          ] as [Tab, string, number][]
        ).map(([key, label, count]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => {
              setTab(key);
              setConfirmId(null);
            }}
            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all ${ring} ${
              tab === key ? "bg-[#FF007F] text-white" : "text-gray-400 hover:text-white"
            }`}
          >
            {label}
            <span className={`ml-2 text-xs ${tab === key ? "text-white/80" : "text-gray-500"}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#1A1A1A]/50 px-6 py-14 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#FF007F]/10 text-[#FF007F]">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>
          <p className="font-semibold text-white">
            {tab === "upcoming" ? "No upcoming appointments" : "No past appointments yet"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {tab === "upcoming"
              ? "Pick a design from the gallery and request a time."
              : "Your completed and cancelled bookings will appear here."}
          </p>
          {tab === "upcoming" && (
            <Link
              to="/"
              className={`mt-5 inline-block rounded-xl bg-[#FF007F] px-6 py-3 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
            >
              Browse designs
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-4">
          {list.map((b, i) => (
            <li key={b.id}>
              <UserBookingCard
                booking={b}
                today={today}
                featured={tab === "upcoming" && i === 0}
                isPast={tab === "past"}
                confirming={confirmId === b.id}
                cancelling={cancellingId === b.id}
                onAskCancel={setConfirmId}
                onCancel={cancelBooking}
                onPreview={setPreview}
              />
            </li>
          ))}
        </ul>
      )}
        </div>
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
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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