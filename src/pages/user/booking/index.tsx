import { useCallback, useEffect, useState } from "react";
import { CalendarDays, CalendarPlus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import ErrorBanner from "@/components/error-banner";
import TableList from "@/components/data-table";
import EmptyState from "@/components/empty-state";
import { useAuth } from "@/context/authContext";
import { listUserBookings } from "@/api/bookings";
import type { UserBooking } from "@/interfaces/booking";
import { UserBookingTable } from "@/tables/user-booking";
import { ring } from "@/utils/tokens";
import Header from "@/components/header";

export default function UserBookingsPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError("");
    try {
      setBookings(await listUserBookings(userId));
    } catch (loadError) {
      console.error("Failed to load user bookings:", loadError);
      setError("Couldn't load your bookings.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    listUserBookings(userId)
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((loadError: unknown) => {
        console.error("Failed to load user bookings:", loadError);
        if (active) setError("Couldn't load your bookings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <Header
          icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
          header="My bookings"
          description="View the status, appointment details, and designs for your bookings."
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={loading}
            aria-label="Refresh bookings"
            className={`inline-flex items-center rounded-xl border border-white/10 px-3 py-2.5 text-white hover:bg-white/5 disabled:opacity-50 ${ring}`}
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
          </button>
          <Link
            to="/#gallery"
            className={`inline-flex items-center gap-2 rounded-xl bg-[#FF007F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
          >
            <CalendarPlus aria-hidden="true" className="h-4 w-4" />
            Book a set
          </Link>
        </div>
      </header>

      {error && (
        <ErrorBanner
          errorMessage={error}
          onLoad={() => void loadBookings()}
          buttonMessage="Retry"
        />
      )}

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading bookings"
          className="h-40 animate-pulse rounded-xl border border-white/10 bg-white/5"
        />
      ) : (
        <section aria-label="Your bookings">
          {bookings.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] px-6 py-10 text-center">
              <EmptyState
                title="No bookings yet"
                text="Your appointments will appear here once you book."
              />
              <Link
                to="/#gallery"
                className={`mt-2 inline-flex items-center gap-2 rounded-xl bg-[#FF007F] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] ${ring}`}
              >
                <CalendarPlus aria-hidden="true" className="h-4 w-4" />
                Book a set
              </Link>
            </div>
          ) : (
            <TableList
              columns={UserBookingTable.columns}
              data={bookings}
              showIndex
              indexLabel="No."
            />
          )}
        </section>
      )}
    </div>
  );
}
