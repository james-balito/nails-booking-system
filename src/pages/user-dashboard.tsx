import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, RefreshCw } from "lucide-react";
import { useAuth } from "../context/authContext";
import {
  cancelPendingBooking,
  listUserBookings,
  requestBookingCancellation,
} from "../api/bookings";
import supabase from "../config/supabaseClient";
import type { Booking } from "@/interfaces";
import type { Review } from "@/types";
import { ring, toMinutes } from "@/utils";
import { businessTodayISO } from "@/utils/booking-date";
import {
  cancellationRequestErrorMessage,
  type BookingCancellationReason,
} from "@/utils/booking-cancellation";
import StatCard from "@/components/stat-card";
import Panel from "@/components/panel";
import DashboardHeader from "@/components/dashboard-header";
import BookingList from "@/features/booking/booking-list";
import NextAppointment from "@/features/booking/next-appointment";
import ErrorBanner from "@/components/error-banner";

export default function UserDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellationError, setCancellationError] = useState("");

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
      const [data] = await Promise.all([
        listUserBookings(userId),
        loadReviews(),
      ]);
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

  const cancelOrRequestBooking = async (
    id: string,
    immediate: boolean,
    reason?: BookingCancellationReason,
    reasonDetails = "",
  ) => {
    if (!userId) return;
    setCancellationError("");
    try {
      if (immediate) {
        await cancelPendingBooking(id);
        setBookings((prev) =>
          prev.map((booking) =>
            booking.id === id
              ? {
                  ...booking,
                  status: "cancelled",
                  cancellation_requested_at: null,
                  cancellation_reason: null,
                  cancellation_reason_details: null,
                }
              : booking,
          ),
        );
        return;
      }
      if (!reason) return;

      const requestedAt = await requestBookingCancellation(
        id,
        reason,
        reasonDetails,
      );
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                cancellation_requested_at: requestedAt,
                cancellation_reason: reason,
                cancellation_reason_details:
                  reason === "Other" ? reasonDetails : null,
              }
            : booking,
        ),
      );
    } catch (requestError) {
      console.error("Failed to request booking cancellation:", requestError);
      setCancellationError(
        cancellationRequestErrorMessage(requestError),
      );
    }
  };

  const today = businessTodayISO();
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
  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <DashboardHeader
          header={`Welcome back, ${user?.user_metadata?.full_name?.split(" ")[0] || "there"}`}
          description="Your next fresh set starts here."
        />
        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            aria-label="Refresh"
            className={`inline-flex items-center rounded-xl border border-white/10 px-3 py-2.5 text-white hover:bg-white/5 disabled:opacity-50 ${ring}`}
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
          </button>
          <Link
            to="/"
            className={`inline-flex items-center gap-2 rounded-xl bg-[#FF007F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
          >
            <CalendarPlus aria-hidden="true" className="h-4 w-4" />
            Book a new set
          </Link>
        </div>
      </header>

      {(error || cancellationError) && (
        <ErrorBanner
          errorMessage={error || cancellationError}
          onLoad={() => {
            setCancellationError("");
            void load();
          }}
          buttonMessage={cancellationError ? "Dismiss" : "Retry"}
        />
      )}

      <section
        aria-label="Summary"
        className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3 sm:gap-4"
      >
        <StatCard
          label="Upcoming"
          value={groups.upcoming.length}
          hint="Appointments"
          accent
          onClick={() => jump("upcoming")}
        />
        <StatCard
          label="Completed"
          value={completed.length}
          hint={toReview ? `${toReview} to review` : "Visits"}
          onClick={() => jump("past")}
        />
        <StatCard
          label="All bookings"
          value={bookings.length}
          hint="Includes cancelled"
          onClick={() => jump("past")}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
        <div className="min-w-0 space-y-6">
          <Panel
            id="upcoming"
            title="Upcoming appointments"
            count={groups.upcoming.length}
          >
            <BookingList
              items={groups.upcoming}
              loading={initialLoading}
              emptyTitle="Nothing booked yet"
              emptyText="Pick a design and save your spot."
              userId={userId ?? ""}
              reviews={reviews}
              onCancelBooking={cancelOrRequestBooking}
              onReviewed={loadReviews}
            />
          </Panel>
          <Panel id="past" title="Past bookings" count={groups.past.length}>
            <BookingList
              items={groups.past}
              loading={initialLoading}
              emptyTitle="No history yet"
              emptyText="Your visits will show up here."
              userId={userId ?? ""}
              reviews={reviews}
              onCancelBooking={cancelOrRequestBooking}
              onReviewed={loadReviews}
            />
          </Panel>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24">
          <Panel title="Next appointment">
            <NextAppointment booking={next} />
          </Panel>
        </aside>
      </div>
    </div>
  );
}
