import { useCallback, useEffect, useState } from "react";
import { CalendarDays, CalendarPlus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import ErrorBanner from "@/components/error-banner";
import TableList from "@/components/data-table";
import EmptyState from "@/components/empty-state";
import { useAuth } from "@/context/authContext";
import {
  cancelPendingBooking,
  listUserBookings,
  requestBookingCancellation,
} from "@/api/bookings";
import type { UserBooking } from "@/interfaces/booking";
import { userBookingColumns } from "@/tables/user-booking";
import { ring } from "@/utils/tokens";
import Header from "@/components/header";
import { ConfirmDialog } from "@/components/confirm-dialog";
import ImagePreviewModal from "@/components/image-preview-modal";
import {
  BOOKING_CANCELLATION_REASONS,
  cancellationRequestErrorMessage,
  isCancellationReasonValid,
  type BookingCancellationReason,
} from "@/utils/booking-cancellation";

export default function UserBookingsPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [cancellationTarget, setCancellationTarget] =
    useState<UserBooking | null>(null);
  const [cancellationReason, setCancellationReason] =
    useState<BookingCancellationReason | "">("");
  const [cancellationReasonDetails, setCancellationReasonDetails] =
    useState("");

  const openCancellationRequest = (booking: UserBooking) => {
    setCancellationReason("");
    setCancellationReasonDetails("");
    setCancellationTarget(booking);
  };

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

  const submitCancellationRequest = async () => {
    if (!cancellationTarget) return;
    const immediateCancellation = cancellationTarget.status === "pending";

    setRequestingId(cancellationTarget.id);
    setRequestError("");
    try {
      if (immediateCancellation) {
        await cancelPendingBooking(cancellationTarget.id);
        setBookings((current) =>
          current.map((booking) =>
            booking.id === cancellationTarget.id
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
        setCancellationTarget(null);
        setCancellationReason("");
        setCancellationReasonDetails("");
        return;
      }

      if (
        !isCancellationReasonValid(
          cancellationReason,
          cancellationReasonDetails,
        )
      ) {
        return;
      }
      const requestedAt = await requestBookingCancellation(
        cancellationTarget.id,
        cancellationReason,
        cancellationReasonDetails.trim(),
      );
      setBookings((current) =>
        current.map((booking) =>
          booking.id === cancellationTarget.id
            ? {
                ...booking,
                cancellation_requested_at: requestedAt,
                cancellation_reason: cancellationReason,
                cancellation_reason_details:
                  cancellationReason === "Other"
                    ? cancellationReasonDetails.trim()
                    : null,
              }
            : booking,
        ),
      );
      setCancellationTarget(null);
      setCancellationReason("");
      setCancellationReasonDetails("");
    } catch (requestError) {
      console.error("Failed to request booking cancellation:", requestError);
      setRequestError(cancellationRequestErrorMessage(requestError));
    } finally {
      setRequestingId(null);
    }
  };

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
      {requestError && (
        <ErrorBanner
          errorMessage={requestError}
          onLoad={() => setRequestError("")}
          buttonMessage="Dismiss"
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
              columns={userBookingColumns({
                onRequestCancellation: openCancellationRequest,
                onImageClick: (src, title) => setPreviewImage({ src, title }),
                requestingId,
              })}
              data={bookings}
              showIndex
              indexLabel="No."
              showActionColumn = {false}
            />
          )}
        </section>
      )}
      {cancellationTarget && (
        <ConfirmDialog
          tone="danger"
          icon="calendar"
          title={
            cancellationTarget.status === "pending"
              ? "Cancel booking?"
              : "Request cancellation?"
          }
          confirmLabel={
            requestingId === cancellationTarget.id
              ? cancellationTarget.status === "pending"
                ? "Cancelling…"
                : "Sending request…"
              : cancellationTarget.status === "pending"
                ? "Cancel booking"
                : "Send request"
          }
          confirmDisabled={
            requestingId === cancellationTarget.id ||
            (cancellationTarget.status !== "pending" &&
              !isCancellationReasonValid(
                cancellationReason,
                cancellationReasonDetails,
              ))
          }
          cancelLabel="Keep booking"
          onConfirm={() => void submitCancellationRequest()}
          onCancel={() => {
            setCancellationTarget(null);
            setCancellationReason("");
            setCancellationReasonDetails("");
          }}
        >
          <p>
            {cancellationTarget.status === "pending"
              ? "This pending booking will be cancelled immediately."
              : "Your confirmed booking stays active until the studio reviews your request."}
          </p>
          {cancellationTarget.status !== "pending" && (
            <label className="mt-4 block text-left">
              <span className="mb-2 block text-xs font-semibold text-gray-300">
                Reason for cancellation
              </span>
              <select
                required
                value={cancellationReason}
                onChange={(event) => {
                  const selectedReason = BOOKING_CANCELLATION_REASONS.find(
                    (reason) => reason === event.target.value,
                  );
                  setCancellationReason(selectedReason ?? "");
                  if (selectedReason !== "Other") {
                    setCancellationReasonDetails("");
                  }
                }}
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-3 text-sm text-white focus:border-[#FF007F] focus:outline-none"
              >
                <option value="">Choose a reason</option>
                {BOOKING_CANCELLATION_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </label>
          )}
          {cancellationTarget.status !== "pending" &&
            cancellationReason === "Other" && (
              <label className="mt-4 block text-left">
                <span className="mb-2 block text-xs font-semibold text-gray-300">
                  Please specify your reason
                </span>
                <textarea
                  required
                  maxLength={500}
                  rows={3}
                  value={cancellationReasonDetails}
                  onChange={(event) =>
                    setCancellationReasonDetails(event.target.value)
                  }
                  placeholder="Tell us why you need to cancel"
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-3 text-sm text-white placeholder:text-gray-500 focus:border-[#FF007F] focus:outline-none"
                />
              </label>
            )}
        </ConfirmDialog>
      )}
      {previewImage && (
        <ImagePreviewModal
          src={previewImage.src}
          alt={previewImage.title}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </div>
  );
}
