import { useMemo } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import AdminCalendar from "@/components/admin/admin-calendar";
import DashboardHeader from "@/components/dashboard-header";
import StatCard from "@/components/stat-card";
import Panel from "@/components/panel";
import EmptyState from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { RequestRow } from "@/components/booking/admin/request-row";
import { useAdminBookings } from "@/hooks/useAdminBookings";
import { useUserCount } from "@/hooks/useUserCount";
import { useLocalToast } from "@/hooks/useLocalToast";
import {
  pendingRequests,
  todaysSchedule,
  upcomingWeekCount,
} from "@/utils/admin-selectors";
import {
  serviceNames,
  BOOKINGS_PATH,
  USERS_PATH,
  QUEUE_SIZE,
} from "@/utils/booking";
import { ring } from "@/utils/tokens";
import { localISO } from "@/utils/date";
import type { BookingStatus } from "@/types/booking";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const {
    bookings,
    loading,
    error,
    load,
    updateStatus,
    updatingId,
    confirmDeclineId,
    setConfirmDeclineId,
  } = useAdminBookings();
  const { count: totalUsers, loading: usersLoading } = useUserCount();
  const { notice, notify } = useLocalToast();

  const today = useMemo(() => localISO(), []);

  // ── Derived data ────────────────────────────────────────────────────────
  const pendingAll = useMemo(() => pendingRequests(bookings), [bookings]);
  const queue = pendingAll.slice(0, QUEUE_SIZE);
  const todayList = useMemo(
    () => todaysSchedule(bookings, today),
    [bookings, today],
  );
  const weekCount = useMemo(
    () => upcomingWeekCount(bookings, today),
    [bookings, today],
  );
  const initialLoading = loading && bookings.length === 0;

  // ── Status handler (toast lives in the page, not the hook) ──────────────
  const handleStatus = async (id: string, status: BookingStatus) => {
    const res = await updateStatus(id, status);
    if (!res.ok) {
      notify({
        tone: "error",
        title: "Update failed",
        message: `Couldn't update booking: ${res.message}`,
      });
    } else {
      notify({
        tone: "success",
        title:
          status === "confirmed" ? "Booking confirmed" : "Request declined",
        message:
          status === "confirmed"
            ? "The client's appointment is now confirmed."
            : "The request has been declined.",
      });
    }
  };

  return (
    <div className="mx-auto w-full min-w-0 p-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <DashboardHeader
          header="Admin Overview"
          description="What needs your attention today."
        />
        <button
          onClick={load}
          disabled={loading}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50 ${ring}`}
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
                  <li
                    key={i}
                    className="h-20 animate-pulse rounded-xl bg-white/5"
                  />
                ))}
              </ul>
            ) : queue.length === 0 ? (
              <EmptyState
                title="You're all caught up"
                text="New booking requests will show up here."
              />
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
                      onStatus={handleStatus}
                      onAskDecline={setConfirmDeclineId}
                    />
                  ))}
                </ul>
                {pendingAll.length > QUEUE_SIZE && (
                  <p className="px-2 pb-1 pt-3 text-center text-xs text-gray-500">
                    +{pendingAll.length - QUEUE_SIZE} more waiting.{" "}
                    <Link
                      to={`${BOOKINGS_PATH}?status=pending`}
                      className="font-semibold text-[#FF007F] hover:underline"
                    >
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
                  <li
                    key={i}
                    className="h-16 animate-pulse rounded-xl bg-white/5"
                  />
                ))}
              </ul>
            ) : todayList.length === 0 ? (
              <EmptyState
                title="No appointments today"
                text="Enjoy the breathing room."
              />
            ) : (
              <ul className="space-y-2">
                {todayList.map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4"
                  >
                    <p className="w-20 shrink-0 text-sm font-bold text-white">
                      {b.time}
                    </p>
                    <div className="min-w-0 grow basis-40">
                      <p className="truncate font-semibold text-white">
                        {b.user?.full_name || "Unknown client"}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        {serviceNames(b)}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <aside aria-label="Calendar" className="min-w-0 xl:sticky xl:top-24">
          <AdminCalendar
            compact
            bookings={bookings}
            onDayClick={(day) => navigate(`${BOOKINGS_PATH}?date=${day}`)}
          />
        </aside>
      </div>

      {/* Toast */}
      {notice &&
        createPortal(
          <div
            role={notice.tone === "error" ? "alert" : "status"}
            className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[100] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border bg-[#1A1A1A] px-4 py-3 text-sm text-white shadow-2xl animate-in slide-in-from-bottom-4 fade-in duration-300 ${
              notice.tone === "error"
                ? "border-red-500/30"
                : "border-emerald-500/30"
            }`}
          >
            {notice.title && <p className="font-semibold">{notice.title}</p>}
            <p className={notice.title ? "mt-0.5 text-gray-300" : ""}>
              {notice.message}
            </p>
          </div>,
          document.body,
        )}
    </div>
  );
}
