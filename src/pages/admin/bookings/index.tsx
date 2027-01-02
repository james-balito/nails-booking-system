import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  listAllBookings,
  updateBookingDetails,
  updateBookingStatus,
  deleteBooking,
} from "../../../api/bookings";
import TableList from "../../../components/data-table";
import { BookingTable } from "../../../tables/booking";
import ToastContainerBooking from "@/components/toast";
import type { ToastItem } from "@/interfaces/toast";
import AdminCalendar from "../../../components/admin/admin-calendar";
import type { Booking } from "@/interfaces/booking";
import type {
  ToastVariant,
  Sort,
  Filter,
  BookingStatus,
  BookingWithIg,
} from "../../../types/booking";
import { CalendarPlus, Calendar, RefreshCw, Search } from "lucide-react";
import Header from "../../../components/header";
import Modal from "../../../components/ui/modal";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import BookingViewModal from "./view-modal";
import BookingEditModal from "./edit-modal";
import DeleteConfirmationModal from "@/components/delete-confirm-dialog";
import {
  ring,
  labelCls,
  fieldCls,
  statusTone,
  headerButton,
  control,
} from "@/utils/tokens";
import { isISODate, formatFullDate, localISO } from "@/utils/date";
import { toMinutes } from "@/utils/time";
import { toastIcon } from "./toast-icon";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "cancellation_requested", label: "Cancellation requests" },
];

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  const [showCalendar, setShowCalendar] = useState(false);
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
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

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

  // ── Handlers ──
  const handleOpenEditModal = (booking: Booking) => {
    setEditForm({
      date: booking.date,
      time: booking.time,
      notes: booking.notes,
      status: booking.status,
    });
    setEditBooking(booking);
  };

  const handleSaveEdit = async () => {
    if (!editBooking) return;
    setIsSaving(true);
    const updates = {
      ...editForm,
      ...(editForm.status !== editBooking.status
        ? {
            cancellation_requested_at: null,
            cancellation_reason: null,
            cancellation_reason_details: null,
          }
        : {}),
    };
    try {
      await updateBookingDetails(editBooking.id, updates);
      setBookings((prev) =>
        prev.map((b) => (b.id === editBooking.id ? { ...b, ...updates } : b)),
      );
      setEditBooking(null);
      showToast("success", "Saved", "Booking details updated.");
    } catch (err: any) {
      showToast("error", "Save failed", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancellationRequest = async (
    booking: Booking,
    approve: boolean,
  ) => {
    setIsSaving(true);
    const updates = {
      cancellation_requested_at: null,
      cancellation_reason: null,
      cancellation_reason_details: null,
      ...(approve ? { status: "cancelled" } : {}),
    };
    try {
      await updateBookingDetails(booking.id, updates);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id ? { ...item, ...updates } : item,
        ),
      );
      setViewBooking((prev) =>
        prev && prev.id === booking.id ? { ...prev, ...updates } : prev,
      );
      showToast(
        "success",
        approve ? "Cancellation approved" : "Request declined",
        approve
          ? "The booking has been cancelled."
          : "The booking remains active.",
      );
    } catch (err: any) {
      showToast("error", "Update failed", err.message);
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

  const handleQuickStatus = async (b: Booking, status: BookingStatus) => {
    setIsSaving(true);
    try {
      await updateBookingStatus(b.id, status);
      setBookings((prev) =>
        prev.map((x) =>
          x.id === b.id
            ? {
                ...x,
                status,
                cancellation_requested_at: null,
                cancellation_reason: null,
                cancellation_reason_details: null,
              }
            : x,
        ),
      );
      setViewBooking((prev) =>
        prev && prev.id === b.id
          ? {
              ...prev,
              status,
              cancellation_requested_at: null,
              cancellation_reason: null,
              cancellation_reason_details: null,
            }
          : prev,
      );
      showToast("success", "Updated", `Booking marked ${status}.`);
    } catch (err: any) {
      showToast("error", "Update failed", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const pickDay = (date: string | null) => {
    updateParams(date ? { date, status: null } : { date: null });
    setShowCalendar(false);
  };

  // ── Derived data ──
  const today = useMemo(() => localISO(), []);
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
      cancellation_requested: 0,
    };
    dayScoped.forEach((b) => {
      if (b.status in c) c[b.status as BookingStatus] += 1;
      if (b.cancellation_requested_at) c.cancellation_requested += 1;
    });
    return c;
  }, [dayScoped]);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dayScoped.filter((b) => {
      if (statusFilter === "cancellation_requested") {
        if (!b.cancellation_requested_at) return false;
      } else if (statusFilter !== "all" && b.status !== statusFilter) {
        return false;
      }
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
      if (au !== bu) return au ? -1 : 1;
      const dir = au ? 1 : -1;
      return (
        a.date.localeCompare(b.date) * dir ||
        (toMinutes(a.time) - toMinutes(b.time)) * dir
      );
    });
  }, [dayScoped, statusFilter, query, sort, today]);

  const emptyMessage = `No bookings found${dateFilter ? " on this day" : ""}${statusFilter !== "all" ? ` with status "${statusFilter}"` : ""}.`;
  const hasFilters = statusFilter !== "all" || !!dateFilter || !!query;

  // ── Pagination ────────────────────────────────────────────────────────────────────────
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookings = filteredBookings.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [query, statusFilter, dateFilter, sort]);

  // Step back if deleting emptied the last page
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const getPageNumbers = () => {
    if (totalPages <= 5)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, "...", totalPages];
    if (currentPage >= totalPages - 2)
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const goTo = (page: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  return (
    <div className="mx-auto w-full space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Header
            icon={<CalendarPlus/>}
            header="Bookings"
            description="Manage client appointments and combos."
          />
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setShowCalendar(true)}
            aria-haspopup="dialog"
            className={`${headerButton} ${dateFilter ? "border-[#FF007F]" : "border-white/10"}`}
          >
            <Calendar size={16} aria-hidden="true" />
            Calendar
          </button>
          <button
            onClick={load}
            disabled={loading}
            aria-label="Refresh"
            className={`${headerButton} border-white/10`}
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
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

      <div className="min-w-0 space-y-4">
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
                  onClick={() => pickDay(today)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold text-[#FF007F] hover:bg-[#FF007F]/10 ${ring}`}
                >
                  Jump to today
                </button>
              )}
              <button
                onClick={() => pickDay(null)}
                className={`rounded-lg bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 ${ring}`}
              >
                Show all days
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-0 flex-1 basis-56">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client, service, @handle"
              aria-label="Search bookings"
              className={`${control} w-full py-2.5 pl-9 pr-3 placeholder:text-gray-600`}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort bookings"
            className={`${control} min-w-0 flex-1 px-3 py-2.5 sm:flex-none [color-scheme:dark]`}
          >
            <option value="date">Upcoming first</option>
            <option value="created">Newest requests</option>
          </select>
        </div>

        <div
          role="tablist"
          aria-label="Filter by status"
          className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((t) => {
            const active = statusFilter === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => updateParams({ status: t.key })}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all ${ring} ${active ? "border-[#FF007F] bg-[#FF007F] text-white" : "border-white/10 bg-[#1A1A1A] text-gray-400 hover:text-white"}`}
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

        <TableList
          {...BookingTable}
          data={paginatedBookings}
          onView={setViewBooking}
          onEdit={handleOpenEditModal}
          onDelete={setDeleteBookingTarget}
          useDropdown={true}
          emptyTableMessage={emptyMessage}
          showIndex={false}
        />

        {filteredBookings.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-4 sm:flex-row">
            <label className="flex items-center gap-2 text-sm text-gray-400">
              Show
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-white/10 bg-black px-2 py-1 text-white focus:border-[#FF007F] focus:outline-none"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              bookings
            </label>

            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={goTo(currentPage - 1)}
                    className={
                      currentPage === 1 ? "pointer-events-none opacity-50" : ""
                    }
                  />
                </PaginationItem>
                {getPageNumbers().map((page, index) => (
                  <PaginationItem key={index}>
                    {page === "..." ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        href="#"
                        isActive={currentPage === page}
                        className={
                          currentPage === page
                            ? "border-[#FF007F] bg-[#FF007F] text-white hover:bg-[#ff1a8c] hover:text-white" // Active
                            : "border-white/10 bg-black text-gray-400 hover:bg-white/10 hover:text-white" // Inactive
                        }
                        onClick={goTo(page as number)}
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={goTo(currentPage + 1)}
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : ""
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {showCalendar && (
        <Modal
          label="Filter by date"
          size="max-w-md"
          onClose={() => setShowCalendar(false)}
        >
          <AdminCalendar
            compact
            bookings={bookings}
            selectedDay={dateFilter}
            onDayClick={pickDay}
          />
          {dateFilter && (
            <button
              onClick={() => pickDay(null)}
              className={`mt-3 w-full rounded-xl border border-white/10 py-3 text-sm font-semibold text-white hover:bg-white/5 ${ring}`}
            >
              Show all days
            </button>
          )}
        </Modal>
      )}

      {viewBooking && (
        <BookingViewModal
          booking={viewBooking}
          isSaving={isSaving}
          onClose={() => setViewBooking(null)}
          onQuickStatus={handleQuickStatus}
          onResolveCancellation={handleCancellationRequest}
        />
      )}

      {editBooking && (
        <BookingEditModal
          editForm={editForm}
          setEditForm={setEditForm}
          isSaving={isSaving}
          onClose={() => setEditBooking(null)}
          onSave={handleSaveEdit}
          labelCls={labelCls}
          fieldCls={fieldCls}
          statusTone={statusTone}
          ring={ring}
        />
      )}

      {deleteBookingTarget && (
        <DeleteConfirmationModal
          label="Booking"
          itemName={deleteBookingTarget.user?.full_name || "Unknown user"}
          isSaving={isSaving}
          onClose={() => setDeleteBookingTarget(null)}
          onDelete={handleDelete}
        />
      )}

      <ToastContainerBooking toasts={toasts} onClose={closeToast} />
    </div>
  );
}
