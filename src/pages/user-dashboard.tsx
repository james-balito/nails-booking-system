import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { listUserBookings } from "../api/bookings";
import ReviewForm from "../components/layout/form/review/review-form";
import supabase from "../config/supabaseClient";
import type { Booking } from "../interfaces/interface";

type Tab = "upcoming" | "past";
type MyReview = {
  booking_id: string;
  rating: number;
  comment: string;
  image_url: string | null;
};

const BADGE: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-300",
  confirmed: "bg-emerald-500/10 text-emerald-300",
  completed: "bg-blue-500/10 text-blue-300",
  cancelled: "bg-red-500/10 text-red-300",
};

const btn =
  "rounded-xl px-5 py-2.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] disabled:opacity-50";
const pink = `${btn} bg-[#FF007F] text-white hover:bg-[#ff1a8c]`;

const pad = (n: number) => String(n).padStart(2, "0");
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + Number(m[2]);
};

function BookingCard({
  booking,
  userId,
  review,
  onCancel,
  onReviewed,
  featured,
}: {
  featured: boolean;
  booking: Booking;
  userId: string;
  review?: MyReview;
  onCancel: (id: string) => Promise<void>;
  onReviewed: () => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { status } = booking;
  const canCancel =
    booking.date >= todayISO() &&
    (status === "pending" || status === "confirmed");
  const d = new Date(`${booking.date}T00:00:00`);
  const fmt = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", o);

  return (
    <article
      className={`space-y-4 rounded-3xl border p-5 sm:p-6 ${
        featured
          ? "border-[#FF007F]/50 bg-gradient-to-br from-[#FF007F]/15 to-[#1A1A1A]"
          : "border-white/10 bg-[#1A1A1A]"
      }`}
    >
      {featured && <p className="text-sm font-bold text-[#FF007F]">Your next appointment</p>}
      <header className="flex items-start gap-4">
        <div className="w-16 shrink-0 rounded-2xl bg-[#FF007F] py-2 text-center text-white">
          <p className="text-xs font-semibold">{fmt({ month: "short" })}</p>
          <p className="text-2xl font-bold leading-tight">{d.getDate()}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-white">{booking.time}</p>
          <p className="text-sm text-gray-400">{fmt({ weekday: "long", year: "numeric" })}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${BADGE[status] ?? "bg-white/5 text-gray-300"}`}
        >
          {status}
        </span>
      </header>

      <ul className="grid gap-2 sm:grid-cols-2">
        {booking.booking_services.map((item) => {
          const src = item.design?.image_url || item.custom_image_url;
          return (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-black/40 p-3">
              {src && (
                <a href={src} target="_blank" rel="noreferrer">
                  <img src={src} alt="View design" className="h-14 w-12 rounded-lg object-cover" />
                </a>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {item.service?.name ?? "Service"}
                </p>
                {item.design && (
                  <p className="text-xs text-gray-400">{item.design.title}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {booking.notes && (
        <p className="break-words border-l-2 border-[#FF007F] pl-3 text-sm text-gray-300">{booking.notes}</p>
      )}

      {canCancel && (
        <div className="flex flex-wrap gap-2">
          {confirming ? (
            <>
              <button
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await onCancel(booking.id);
                  setBusy(false);
                }}
                className={`${btn} bg-red-500 text-white`}
              >
                {busy ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button onClick={() => setConfirming(false)} className={`${btn} bg-white/5 text-white`}>
                Keep it
              </button>
            </>
          ) : (
            <button onClick={() => setConfirming(true)} className={`${btn} bg-red-500/10 text-red-400`}>
              Cancel appointment
            </button>
          )}
        </div>
      )}

      {/* Each completed booking shows its review, or the button to write one */}
      {status === "completed" && (
        <div className="border-t border-white/10 pt-4">
          {review ? (
            <div className="space-y-2 text-sm text-gray-300">
              <p className="text-[#FF007F]" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
              </p>
              <p className="break-words">{review.comment}</p>
              {review.image_url && (
                <img src={review.image_url} alt="Your review" className="h-20 w-20 rounded-lg object-cover" />
              )}
            </div>
          ) : (
            <>
              <button onClick={() => setShowForm(!showForm)} className={pink}>
                {showForm ? "Close" : "Leave a review"}
              </button>
              {showForm && (
                <div className="mt-4">
                  <ReviewForm
                    userId={userId}
                    bookingId={booking.id}
                    serviceId={booking.booking_services[0]?.service_id ?? ""}
                    onSuccess={onReviewed}
                  />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Record<string, MyReview>>({});
  const [tab, setTab] = useState<Tab>("upcoming");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id)
      .eq("user_id", userId);
    if (error) return alert(`Couldn't cancel: ${error.message}`);
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)),
    );
  };

  const today = todayISO();
  const isUpcoming = (b: Booking) =>
    b.date >= today && b.status !== "cancelled" && b.status !== "completed";
  const order = (a: Booking, b: Booking) =>
    a.date.localeCompare(b.date) || toMinutes(a.time) - toMinutes(b.time);
  const groups: Record<Tab, Booking[]> = {
    upcoming: bookings.filter(isUpcoming).sort(order),
    past: bookings.filter((b) => !isUpcoming(b)).sort((a, b) => order(b, a)),
  };

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading bookings" className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-[#1A1A1A]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="p-8 text-center">
        <p className="mb-4 text-red-300">{error}</p>
        <button onClick={load} className={pink}>Try again</button>
      </div>
    );
  }

  const stats = [
    ["Upcoming", groups.upcoming.length],
    ["Completed", bookings.filter((b) => b.status === "completed").length],
    ["All visits", bookings.length],
  ];

  return (
    <div className="space-y-6 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white">
            Welcome back, {user?.user_metadata?.full_name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-1 text-sm text-gray-400">Your appointments and reviews.</p>
        </div>
        <Link to="/" className={`${pink} rounded-full text-center shadow-lg shadow-[#FF007F]/30`}>
          Book a new set
        </Link>
      </header>

      <dl className="grid grid-cols-3 divide-x divide-white/10 rounded-3xl border border-white/10 bg-[#1A1A1A] py-4 text-center">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-gray-400">{label}</dt>
            <dd className="text-2xl font-bold text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-[#1A1A1A] p-1">
        {(["upcoming", "past"] as Tab[]).map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            aria-pressed={tab === key}
            className={`${btn} rounded-full capitalize ${tab === key ? "bg-[#FF007F] text-white" : "text-gray-400 hover:text-white"}`}
          >
            {key} ({groups[key].length})
          </button>
        ))}
      </div>

      {groups[tab].length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center">
          <p className="font-semibold text-white">No {tab} appointments</p>
          <Link to="/" className="mt-2 inline-block text-sm font-semibold text-[#FF007F] hover:underline">
            Browse designs
          </Link>
        </div>
      ) : (
        groups[tab].map((b, i) => (
          <BookingCard
            key={b.id}
            featured={tab === "upcoming" && i === 0}
            booking={b}
            userId={userId ?? ""}
            review={reviews[b.id]}
            onCancel={cancelBooking}
            onReviewed={loadReviews}
          />
        ))
      )}
    </div>
  );
}