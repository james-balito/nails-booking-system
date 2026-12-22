import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarPlus, CircleCheck, CircleX, Hourglass,
  RefreshCw, Sparkles, Star,
} from "lucide-react";
import { useAuth } from "../context/authContext";
import { listUserBookings } from "../api/bookings";
import ReviewForm from "../components/layout/form/review/review-form";
import supabase from "../config/supabaseClient";
import type { Booking } from "../interfaces/booking";

type MyReview = {
  booking_id: string;
  rating: number;
  comment: string;
  image_url: string | null;
};

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]";

const STATUS: Record<string, { badge: string; Icon: typeof Star }> = {
  pending: { badge: "bg-yellow-500/10 text-yellow-300 border-yellow-500/20", Icon: Hourglass },
  confirmed: { badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", Icon: CircleCheck },
  completed: { badge: "bg-blue-500/10 text-blue-300 border-blue-500/20", Icon: Sparkles },
  cancelled: { badge: "bg-red-500/10 text-red-300 border-red-500/20", Icon: CircleX },
};

const soft = `rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`;
const shortDate = (iso: string) => formatDate(iso, { weekday: "short", month: "short", day: "numeric" });
const serviceNames = (b: Booking) =>
  b.booking_services.map((s) => s.service?.name).filter(Boolean).join(" + ") || "No services";

function StatCard({ label, value, hint, accent, onClick }: {
  label: string; value: number; hint: string; accent?: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition-all hover:border-[#FF007F]/60 sm:p-5 ${ring} ${
        accent ? "border-[#FF007F]/30 bg-[#FF007F]/10" : "border-white/10 bg-[#1A1A1A]"
      }`}
    >
      <p className="text-sm font-semibold text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold sm:text-3xl ${accent && value > 0 ? "text-[#FF007F]" : "text-white"}`}>{value}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </button>
  );
}

function Panel({ id, title, count, children }: {
  id?: string; title: string; count?: number; children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-white/10 bg-[#1A1A1A]">
      <h2 className="flex items-center gap-2 border-b border-white/5 px-4 py-4 text-lg font-bold text-white sm:px-5">
        {title}
        {!!count && <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-gray-300">{count}</span>}
      </h2>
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

function BookingRow({ booking, userId, review, onCancel, onReviewed }: {
  booking: Booking;
  userId: string;
  review?: MyReview;
  onCancel: (id: string) => Promise<void>;
  onReviewed: () => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { status, date, time } = booking;
  const { badge, Icon } = STATUS[status] ?? { badge: "bg-white/5 text-gray-300 border-white/10", Icon: Hourglass };
  const canCancel = date >= todayISO() && (status === "pending" || status === "confirmed");
  const images = booking.booking_services
    .map((s) => ({ id: s.id, src: s.design?.image_url || s.custom_image_url, title: s.design?.title ?? "Your design" }))
    .filter((i) => i.src);

  return (
    <li className="space-y-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex gap-1">
          {images.map((i) => (
            <a key={i.id} href={i.src!} target="_blank" rel="noreferrer" className={`rounded-lg ${ring}`}>
              <img src={i.src!} alt={`View ${i.title}`} className="h-12 w-12 rounded-lg object-cover" />
            </a>
          ))}
        </div>
        <div className="min-w-0 grow basis-44">
          <p className="text-sm font-semibold text-white">
            {shortDate(date)}, {formatDate(date, { year: "numeric" })} at {time}
          </p>
          <p className="break-words text-xs text-gray-400">{serviceNames(booking)}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${badge}`}>
          <Icon aria-hidden="true" className="h-3.5 w-3.5" />
          {status}
        </span>
        {canCancel && !confirming && (
          <button
            onClick={() => setConfirming(true)}
            className={`rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 ${ring}`}
          >
            Cancel
          </button>
        )}
        {status === "completed" && !review && (
          <button
            onClick={() => setShowForm(!showForm)}
            aria-expanded={showForm}
            className={`rounded-lg bg-[#FF007F] px-4 py-2 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
          >
            {showForm ? "Close" : "Leave a review"}
          </button>
        )}
      </div>

      {booking.notes && <p className="break-words text-xs text-gray-400">Note: {booking.notes}</p>}

      {confirming && canCancel && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="text-sm text-gray-300">Cancel this appointment?</span>
          <button disabled={busy} onClick={() => setConfirming(false)} className={soft}>Keep</button>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onCancel(booking.id);
              setBusy(false);
              setConfirming(false);
            }}
            className={`rounded-lg bg-red-500 px-3 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
          >
            {busy ? "Cancelling…" : "Yes, cancel"}
          </button>
        </div>
      )}

      {review && (
        <div className="flex items-start gap-3 border-t border-white/5 pt-3 text-sm text-gray-300">
          {review.image_url && <img src={review.image_url} alt="Your review" className="h-14 w-14 rounded-lg object-cover" />}
          <div className="min-w-0">
            <div role="img" aria-label={`${review.rating} out of 5 stars`} className="mb-1 flex text-[#FF007F]">
              {Array.from({ length: review.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            </div>
            <p className="break-words">{review.comment}</p>
          </div>
        </div>
      )}

      {showForm && !review && (
        <ReviewForm
          userId={userId}
          bookingId={booking.id}
          serviceId={booking.booking_services[0]?.service_id ?? ""}
          onSuccess={onReviewed}
        />
      )}
    </li>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const toDate = (iso: string) => new Date(`${iso}T00:00:00`);
const formatDate = (iso: string, o: Intl.DateTimeFormatOptions) =>
  toDate(iso).toLocaleDateString("en-US", o);

const countdown = (iso: string) => {
  const days = Math.round(
    (toDate(iso).getTime() - toDate(todayISO()).getTime()) / 86_400_000,
  );
  if (days === 0) return "It's today";
  if (days === 1) return "See you tomorrow";
  return `${days} days to go`;
};

const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + Number(m[2]);
};

export default function UserDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Record<string, MyReview>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");

  const loadReviews = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase
      .from("reviews")
      .select("booking_id, rating, comment, image_url")
      .eq("user_id", userId);
    if (error) throw error;
    setReviews(Object.fromEntries((data ?? []).map((r) => [r.booking_id, r])));
  }, [userId]);

  const load = useCallback(async () => {
    if (!userId) return setLoading(false);
    setLoading(true);
    setError("");
    try {
      const [data] = await Promise.all([listUserBookings(userId), loadReviews()]);
      setBookings(data as unknown as Booking[]);
    } catch (err) {
      console.error(err);
      setError("Couldn't load your bookings.");
    } finally {
      setLoading(false);
    }
  }, [userId, loadReviews]);

  useEffect(() => {
    load();
  }, [load]);

  const cancelBooking = async (id: string) => {
    if (!userId) return;
    setCancelError("");
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("user_id", userId);
    if (error) return setCancelError(`Couldn't cancel: ${error.message}`);
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)),
    );
  };

  const today = todayISO();
  const isUpcoming = (b: Booking) =>
    b.date >= today && b.status !== "cancelled" && b.status !== "completed";
  const order = (a: Booking, b: Booking) =>
    a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time);
  const groups = {
    upcoming: bookings.filter(isUpcoming).sort(order),
    past: bookings.filter((b) => !isUpcoming(b)).sort((a, b) => order(b, a)),
  };

  const next = groups.upcoming[0];
  const completed = bookings.filter((b) => b.status === "completed");
  const toReview = completed.filter((b) => !reviews[b.id]).length;
  const initialLoading = loading && bookings.length === 0;
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const list = (items: Booking[], title: string, text: string) =>
    initialLoading ? (
      <div aria-busy="true" className="h-20 animate-pulse rounded-xl bg-white/5" />
    ) : items.length === 0 ? (
      <EmptyState title={title} text={text} />
    ) : (
      <ul className="space-y-2">
        {items.map((b) => (
          <BookingRow
            key={b.id}
            booking={b}
            userId={userId ?? ""}
            review={reviews[b.id]}
            onCancel={cancelBooking}
            onReviewed={loadReviews}
          />
        ))}
      </ul>
    );

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl xl:text-4xl">
            Welcome back, {user?.user_metadata?.full_name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-gray-400 sm:text-base">Your next fresh set starts here.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            aria-label="Refresh"
            className={`inline-flex items-center rounded-xl border border-white/10 px-3 py-2.5 text-white hover:bg-white/5 disabled:opacity-50 ${ring}`}
          >
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link to="/" className={`inline-flex items-center gap-2 rounded-xl bg-[#FF007F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}>
            <CalendarPlus aria-hidden="true" className="h-4 w-4" />
            Book a new set
          </Link>
        </div>
      </header>

      {(error || cancelError) && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error || cancelError}</span>
          {error && <button onClick={load} className="font-semibold text-white underline">Retry</button>}
        </div>
      )}

      <section aria-label="Summary" className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3 sm:gap-4">
        <StatCard label="Upcoming" value={groups.upcoming.length} hint="Appointments" accent onClick={() => jump("upcoming")} />
        <StatCard label="Completed" value={completed.length} hint={toReview ? `${toReview} to review` : "Visits"} onClick={() => jump("past")} />
        <StatCard label="All bookings" value={bookings.length} hint="Includes cancelled" onClick={() => jump("past")} />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
        <div className="min-w-0 space-y-6">
          <Panel id="upcoming" title="Upcoming appointments" count={groups.upcoming.length}>
            {list(groups.upcoming, "Nothing booked yet", "Pick a design and save your spot.")}
          </Panel>
          <Panel id="past" title="Past bookings" count={groups.past.length}>
            {list(groups.past, "No history yet", "Your visits will show up here.")}
          </Panel>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24">
          <Panel title="Next appointment">
            {next ? (
              <div className="px-4 py-6 text-center">
                <p className="text-3xl font-bold text-[#FF007F]">{countdown(next.date)}</p>
                <p className="mt-2 font-semibold text-white">{shortDate(next.date)} at {next.time}</p>
                <p className="mt-1 text-sm text-gray-400">{serviceNames(next)}</p>
              </div>
            ) : (
              <EmptyState title="No date set" text="Your next visit will appear here." />
            )}
          </Panel>
        </aside>
      </div>
    </div>
  );
}