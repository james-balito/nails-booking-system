import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import {
  listAllBookings,
  updateBookingDetails,
  deleteBooking,
} from "../../../api/bookings";
import { DataTable } from "../../../components/data-table";
import { getBookingColumns } from "../../../tables/booking";
import ToastContainer, { type ToastItem } from "../../../components/toast";
import AdminCalendar from "../../../components/admin/admin-calendar";
import type { Booking } from "../../../interfaces/interface";
import { CalendarPlus } from "../../../assets/icons";
import Header from "../../../components/header";

// ─────────────────────────────────────────────────────────────────────────────
// Constants & helpers
// ─────────────────────────────────────────────────────────────────────────────

type Status = "pending" | "confirmed" | "completed" | "cancelled";
type Filter = "all" | Status;
type Sort = "date" | "created";
type ToastVariant = "success" | "error" | "info" | "warning";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]";

const fieldCls =
  "w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";
const labelCls = "mb-2 block text-sm font-semibold text-gray-300";

const pad = (n: number) => String(n).padStart(2, "0");
const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isISODate = (s: string | null): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
const parseDate = (iso: string) => new Date(iso + "T00:00:00");
const formatFullDate = (iso: string) =>
  parseDate(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

const toMinutes = (time: string) => {
  const m = time?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + parseInt(m[2], 10);
};

const statusTone = (s: string) =>
  s === "pending"
    ? "border-yellow-500/50 text-yellow-400"
    : s === "confirmed"
      ? "border-emerald-500/50 text-emerald-400"
      : s === "completed"
        ? "border-blue-500/50 text-blue-400"
        : "border-red-500/50 text-red-400";

type BookingWithIg = Booking & { ig_username?: string | null };

// ─────────────────────────────────────────────────────────────────────────────
// Small components
// ─────────────────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

// Shared modal: bottom sheet on phones, centered card from sm, Escape closes
function Modal({
  label,
  onClose,
  size = "max-w-md",
  children,
}: {
  label: string;
  onClose: () => void;
  size?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center sm:p-4"
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative max-h-[92dvh] w-full ${size} overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1A1A1A] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl animate-in slide-in-from-bottom-8 duration-200 sm:rounded-2xl sm:p-6 sm:slide-in-from-bottom-0 sm:zoom-in-95`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Close"
      className={`grid h-9 w-9 place-items-center rounded-full text-gray-400 hover:bg-white/5 hover:text-white ${ring}`}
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
  );
}

const toastIcon = (variant: ToastVariant) => {
  const color = {
    success: "#10b981",
    error: "#ef4444",
    warning: "#eab308",
    info: "#FF007F",
  }[variant];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {variant === "success" ? (
        <path d="M20 6 9 17l-5-5" />
      ) : variant === "error" ? (
        <>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </>
      )}
    </svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actionLoading, setActionLoading] = useState<{
    type: "view" | "edit" | "delete";
    id: string;
  } | null>(null);

  // Filters live in the URL: ?status=pending&date=2026-12-05
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get("status");
  const statusFilter: Filter = FILTERS.some((f) => f.key === rawStatus)
    ? (rawStatus as Filter)
    : "all";
  const rawDate = params.get("date");
  const dateFilter = isISODate(rawDate) ? rawDate : null;

  const updateParams = useCallback(
    (changes: { status?: Filter | null; date?: string | null }) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if ("status" in changes) {
            if (changes.status && changes.status !== "all")
              next.set("status", changes.status);
            else next.delete("status");
          }
          if ("date" in changes) {
            if (changes.date) next.set("date", changes.date);
            else next.delete("date");
          }
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("date");
  const [showCalendar, setShowCalendar] = useState(false); // below lg only

  // Modal state
  const [viewBooking, setViewBooking] = useState<Booking | null>(null);
  const [editBooking, setEditBooking] = useState<Booking | null>(null);
  const [deleteBookingTarget, setDeleteBookingTarget] =
    useState<Booking | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    date: "",
    time: "",
    notes: "",
    status: "",
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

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

  // ── Toasts ──────────────────────────────────────────────────────────────
  const closeToast = (id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  const showToast = (
    variant: ToastVariant,
    header: string,
    description: string,
  ) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [
      ...prev,
      { id, variant, header, description, icon: toastIcon(variant) },
    ]);
    setTimeout(() => closeToast(id), 3000);
  };

  // ── Row actions ─────────────────────────────────────────────────────────
  const handleViewBooking = (booking: Booking) => {
    setActionLoading({ type: "view", id: booking.id });
    setTimeout(() => {
      setViewBooking(booking);
      setActionLoading(null);
    }, 400);
  };

  const handleOpenEditModal = (booking: Booking) => {
    setActionLoading({ type: "edit", id: booking.id });
    setTimeout(() => {
      setEditBooking(booking);
      setEditForm({
        date: booking.date,
        time: booking.time,
        notes: booking.notes,
        status: booking.status,
      });
      setActionLoading(null);
    }, 400);
  };

  const handleOpenDeleteModal = (booking: Booking) => {
    setActionLoading({ type: "delete", id: booking.id });
    setTimeout(() => {
      setDeleteBookingTarget(booking);
      setActionLoading(null);
    }, 400);
  };

  const handleSaveEdit = async () => {
    if (!editBooking) return;
    setIsSaving(true);
    try {
      await updateBookingDetails(editBooking.id, {
        date: editForm.date,
        time: editForm.time,
        notes: editForm.notes,
        status: editForm.status,
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === editBooking.id ? { ...b, ...editForm } : b)),
      );
      setEditBooking(null);
      showToast("success", "Saved", "Booking details updated.");
    } catch (err: any) {
      showToast("error", "Save failed", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteBookingTarget) return;
    setIsSaving(true);
    try {
      await deleteBooking(deleteBookingTarget.id);
      setBookings((prev) =>
        prev.filter((b) => b.id !== deleteBookingTarget.id),
      );
      setDeleteBookingTarget(null);
      showToast("success", "Deleted", "Booking removed permanently.");
    } catch (err: any) {
      showToast("error", "Delete failed", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // One-click status change from the details modal
  const handleQuickStatus = async (b: Booking, status: Status) => {
    setIsSaving(true);
    try {
      await updateBookingDetails(b.id, {
        date: b.date,
        time: b.time,
        notes: b.notes,
        status,
      });
      setBookings((prev) =>
        prev.map((x) => (x.id === b.id ? { ...x, status } : x)),
      );
      setViewBooking((prev) =>
        prev && prev.id === b.id ? { ...prev, status } : prev,
      );
      showToast("success", "Updated", `Booking marked ${status}.`);
    } catch (err: any) {
      showToast("error", "Update failed", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // ── Derived data ────────────────────────────────────────────────────────
  const today = useMemo(() => localISO(), []);

  // Bookings for the selected day (or all days); tab counts are based on this
  const dayScoped = useMemo(
    () =>
      dateFilter ? bookings.filter((b) => b.date === dateFilter) : bookings,
    [bookings, dateFilter],
  );

  const counts = useMemo(() => {
    const c = {
      all: dayScoped.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    dayScoped.forEach((b) => {
      if (b.status in c) c[b.status as Status] += 1;
    });
    return c;
  }, [dayScoped]);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dayScoped.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        b.user?.full_name,
        (b as BookingWithIg).ig_username,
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
        return ((b as any).created_at || "").localeCompare(
          (a as any).created_at || "",
        );
      const au = a.date >= today;
      const bu = b.date >= today;
      if (au !== bu) return au ? -1 : 1; // upcoming before past
      const dir = au ? 1 : -1; // upcoming: soonest first, past: latest first
      return (
        a.date.localeCompare(b.date) * dir ||
        (toMinutes(a.time) - toMinutes(b.time)) * dir
      );
    });
  }, [dayScoped, statusFilter, query, sort, today]);

  const columns = getBookingColumns({
    actionLoading,
    onView: handleViewBooking,
    onEdit: handleOpenEditModal,
    onDelete: handleOpenDeleteModal,
  });

  const emptyMessage = `No bookings found${dateFilter ? " on this day" : ""}${
    statusFilter !== "all" ? ` with status "${statusFilter}"` : ""
  }.`;

  const hasFilters = statusFilter !== "all" || !!dateFilter || !!query;

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto w-full p-8 space-y-6">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Header
            icon={<CalendarPlus className={`bg-red h-8 w-8`} />}
            header="Bookings"
            description="Manage client appointments and combos."
          />
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setShowCalendar((v) => !v)}
            aria-expanded={showCalendar}
            className={`inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 lg:hidden ${ring}`}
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
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Calendar
          </button>
          <button
            onClick={load}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50 ${ring}`}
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
        </div>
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

      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start xl:grid-cols-[24rem_minmax(0,1fr)]">
        {/* Calendar: sticky sidebar on lg+, collapsible panel below */}
        <aside
          aria-label="Booking calendar"
          className={`${showCalendar ? "block" : "hidden"} lg:sticky lg:top-24 lg:block`}
        >
          <AdminCalendar
            compact
            bookings={bookings}
            selectedDay={dateFilter}
            onDayClick={(day) => updateParams({ date: day, status: null })}
          />
        </aside>

        {/* List */}
        <div className="min-w-0 space-y-4">
          {/* Active day banner */}
          {dateFilter && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF007F]/30 bg-[#1A1A1A] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-500">
                  Showing one day
                </p>
                <p className="font-bold text-white">
                  {formatFullDate(dateFilter)}
                </p>
              </div>
              <div className="flex gap-2">
                {dateFilter !== today && (
                  <button
                    onClick={() => updateParams({ date: today, status: null })}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold text-[#FF007F] hover:bg-[#FF007F]/10 ${ring}`}
                  >
                    Jump to today
                  </button>
                )}
                <button
                  onClick={() => updateParams({ date: null })}
                  className={`rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`}
                >
                  Show all days
                </button>
              </div>
            </div>
          )}

          {/* Search + sort */}
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1 basis-56">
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
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search client, service, @handle"
                aria-label="Search bookings"
                className="w-full rounded-xl border border-white/10 bg-black py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-gray-600 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort bookings"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-3 py-2.5 text-sm text-white focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30 sm:flex-none [color-scheme:dark]"
            >
              <option value="date">Upcoming first</option>
              <option value="created">Newest requests</option>
            </select>
          </div>

          {/* Status tabs (counts follow the selected day) */}
          <div
            role="tablist"
            aria-label="Filter by status"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FILTERS.map((t) => {
              const active = statusFilter === t.key;
              return (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParams({ status: t.key })}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all ${ring} ${
                    active
                      ? "border-[#FF007F] bg-[#FF007F] text-white"
                      : "border-white/10 bg-[#1A1A1A] text-gray-400 hover:text-white"
                  }`}
                >
                  {t.label}
                  <span
                    className={`ml-2 text-xs ${active ? "text-white/80" : "text-gray-500"}`}
                  >
                    {counts[t.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-gray-500 sm:text-sm">
            <p aria-live="polite">
              {loading
                ? "Loading…"
                : `${filteredBookings.length} ${filteredBookings.length === 1 ? "booking" : "bookings"}`}
            </p>
            {hasFilters && (
              <button
                onClick={() => {
                  setQuery("");
                  updateParams({ status: null, date: null });
                }}
                className={`rounded font-semibold text-[#FF007F] hover:text-white ${ring}`}
              >
                Clear filters
              </button>
            )}
          </div>

          <DataTable
            data={filteredBookings}
            columns={columns}
            keyExtractor={(b) => b.id}
            isLoading={loading}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>

      {/* ── VIEW MODAL ─────────────────────────────────────────────────── */}
      {viewBooking && (
        <Modal
          label="Booking details"
          size="max-w-2xl"
          onClose={() => setViewBooking(null)}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">Booking details</h2>
            <CloseButton onClick={() => setViewBooking(null)} />
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                <p className="mb-1 text-xs text-gray-500">Client</p>
                <p className="text-sm font-bold text-white">
                  {viewBooking.user?.full_name || "Unknown"}
                </p>
                {(viewBooking as BookingWithIg).ig_username && (
                  <a
                    href={`https://instagram.com/${(viewBooking as BookingWithIg).ig_username!.replace(/^@+/, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-[#FF007F] hover:underline"
                  >
                    @
                    {(viewBooking as BookingWithIg).ig_username!.replace(
                      /^@+/,
                      "",
                    )}
                  </a>
                )}
              </div>
              <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                <p className="mb-1 text-xs text-gray-500">Date & time</p>
                <p className="text-sm font-bold text-white">
                  {formatFullDate(viewBooking.date)} at {viewBooking.time}
                </p>
                <p
                  className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusTone(viewBooking.status)}`}
                >
                  {viewBooking.status}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs text-gray-500">Booked services</p>
              <ul className="space-y-2">
                {viewBooking.booking_services.map((item, i) => {
                  const src =
                    item.design?.image_url || item.custom_image_url || null;
                  return (
                    <li
                      key={i}
                      className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/5 p-3"
                    >
                      {src ? (
                        <a
                          href={src}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Open image in a new tab"
                          className={`shrink-0 overflow-hidden rounded-lg ${ring}`}
                        >
                          <img
                            src={src}
                            alt=""
                            className="h-20 w-16 object-cover"
                          />
                        </a>
                      ) : (
                        <div className="grid h-20 w-16 shrink-0 place-items-center rounded-lg border border-white/10 bg-black/50 text-gray-500">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="22"
                            height="22"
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
                        <p className="font-bold text-white">
                          {item.service?.name}
                        </p>
                        {item.design && (
                          <p className="text-sm text-gray-400">
                            Design: {item.design.title}
                          </p>
                        )}
                        {item.custom_image_url && !item.design && (
                          <p className="text-sm text-[#FF007F]">
                            Custom inspiration photo
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {viewBooking.notes && (
              <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3">
                <p className="mb-1 text-xs font-semibold text-yellow-400">
                  Client notes
                </p>
                <p className="break-words text-sm text-yellow-100/80">
                  {viewBooking.notes}
                </p>
              </div>
            )}
          </div>

          {/* Quick actions */}
          {(viewBooking.status === "pending" ||
            viewBooking.status === "confirmed") && (
            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
              <button
                onClick={() => handleQuickStatus(viewBooking, "cancelled")}
                disabled={isSaving}
                className={`grow rounded-xl bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50 sm:grow-0 ${ring}`}
              >
                {viewBooking.status === "pending"
                  ? "Decline"
                  : "Cancel booking"}
              </button>
              <button
                onClick={() =>
                  handleQuickStatus(
                    viewBooking,
                    viewBooking.status === "pending"
                      ? "confirmed"
                      : "completed",
                  )
                }
                disabled={isSaving}
                className={`inline-flex grow items-center justify-center gap-2 rounded-xl bg-[#FF007F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] disabled:opacity-50 sm:grow-0 ${ring}`}
              >
                {isSaving && <Spinner />}
                {viewBooking.status === "pending"
                  ? "Confirm"
                  : "Mark completed"}
              </button>
            </div>
          )}
        </Modal>
      )}

      {/* ── EDIT MODAL ─────────────────────────────────────────────────── */}
      {editBooking && (
        <Modal label="Edit booking" onClose={() => setEditBooking(null)}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">Edit booking</h2>
            <CloseButton onClick={() => setEditBooking(null)} />
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="edit-date" className={labelCls}>
                Date
              </label>
              <input
                id="edit-date"
                type="date"
                value={editForm.date}
                onChange={(e) =>
                  setEditForm({ ...editForm, date: e.target.value })
                }
                className={`${fieldCls} [color-scheme:dark]`}
              />
            </div>
            <div>
              <label htmlFor="edit-time" className={labelCls}>
                Time
              </label>
              <input
                id="edit-time"
                type="text"
                value={editForm.time}
                placeholder="e.g., 2:00 PM"
                onChange={(e) =>
                  setEditForm({ ...editForm, time: e.target.value })
                }
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="edit-notes" className={labelCls}>
                Notes
              </label>
              <textarea
                id="edit-notes"
                rows={3}
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm({ ...editForm, notes: e.target.value })
                }
                className={`${fieldCls} resize-none`}
              />
            </div>
            <div>
              <label htmlFor="edit-status" className={labelCls}>
                Status
              </label>
              <select
                id="edit-status"
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({ ...editForm, status: e.target.value })
                }
                className={`${fieldCls} ${statusTone(editForm.status)}`}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              onClick={() => setEditBooking(null)}
              className={`flex-1 rounded-xl border border-white/10 py-3 font-semibold text-white hover:bg-white/5 ${ring}`}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={isSaving}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF007F] py-3 font-bold text-white hover:bg-[#ff1a8c] disabled:opacity-50 ${ring}`}
            >
              {isSaving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                "Save changes"
              )}
            </button>
          </div>
        </Modal>
      )}

      {/* ── DELETE MODAL ───────────────────────────────────────────────── */}
      {deleteBookingTarget && (
        <Modal
          label="Delete booking"
          size="max-w-sm"
          onClose={() => setDeleteBookingTarget(null)}
        >
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-red-500/10 text-red-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </div>
          <h3 className="mb-2 text-xl font-bold text-white">Delete booking?</h3>
          <p className="mb-6 text-sm text-gray-400">
            This permanently deletes the booking for{" "}
            <strong className="text-white">
              {deleteBookingTarget.user?.full_name || "Unknown user"}
            </strong>
            . This can't be undone.
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              onClick={() => setDeleteBookingTarget(null)}
              className={`flex-1 rounded-xl border border-white/10 py-3 font-semibold text-white hover:bg-white/5 ${ring}`}
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isSaving}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 py-3 font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
            >
              {isSaving ? (
                <>
                  <Spinner /> Deleting…
                </>
              ) : (
                "Yes, delete"
              )}
            </button>
          </div>
        </Modal>
      )}

      <ToastContainer toasts={toasts} onClose={closeToast} />
    </div>
  );
}
