import type { Booking } from "@/interfaces/booking";
import type { Review } from "@/types/review";
import { useState } from "react";
import ReviewForm from "../../components/layout/form/review/review-form";
import { formatDate, shortDate } from "@/utils/date";
import { businessTodayISO } from "@/utils/booking-date";
import { STATUSWOUTLABEL } from "@/utils/booking";
import { ring } from "@/utils/tokens";
import { Star, Hourglass } from "lucide-react";
import { serviceNames } from "@/utils/booking";
import {
  BOOKING_CANCELLATION_REASONS,
  isCancellationReasonValid,
  type BookingCancellationReason,
} from "@/utils/booking-cancellation";
import { ConfirmDialog } from "@/components/confirm-dialog";
import ImageZoomModal from "@/components/image-zoom-modal";

export default function BookingRow({ booking, userId, review, onCancelBooking, onReviewed }: {
  booking: Booking;
  userId: string;
  review?: Review;
  onCancelBooking: (
    id: string,
    immediate: boolean,
    reason?: BookingCancellationReason,
    reasonDetails?: string,
  ) => Promise<void>;
  onReviewed: () => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cancellationReason, setCancellationReason] =
    useState<BookingCancellationReason | "">("");
  const [cancellationReasonDetails, setCancellationReasonDetails] =
    useState("");
  const { status, date, time } = booking;
  const { badge, Icon } = STATUSWOUTLABEL[status] ?? { badge: "bg-white/5 text-gray-300 border-white/10", Icon: Hourglass };
  const canCancelOrRequest =
    date >= businessTodayISO() &&
    (status === "pending" || status === "confirmed") &&
    (status === "pending" || !booking.cancellation_requested_at);
  const images = booking.booking_services
    .map((s) => ({ id: s.id, src: s.design?.image_url || s.custom_image_url, title: s.design?.title ?? "Your design" }))
    .filter((i) => i.src);

  const submitCancellation = async () => {
    const immediateCancellation = status === "pending";
    let reason: BookingCancellationReason | undefined;
    if (!immediateCancellation) {
      if (
        !isCancellationReasonValid(
          cancellationReason,
          cancellationReasonDetails,
        )
      ) {
        return;
      }
      reason = cancellationReason;
    }
    setBusy(true);
    try {
      await onCancelBooking(
        booking.id,
        immediateCancellation,
        reason,
        cancellationReasonDetails.trim(),
      );
    } finally {
      setBusy(false);
      setConfirming(false);
      setCancellationReason("");
      setCancellationReasonDetails("");
    }
  };

  return (
    <li className="space-y-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex gap-1">
          {images.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => setPreviewImage({ src: i.src!, title: i.title })}
              aria-label={`View ${i.title} image`}
              className={`rounded-lg ${ring}`}
            >
              <img
                src={i.src!}
                alt={i.title}
                className="h-12 w-12 rounded-lg object-cover"
              />
            </button>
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
        {booking.cancellation_requested_at && (
          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
            Cancellation requested
          </span>
        )}
        {canCancelOrRequest && !confirming && (
          <button
            onClick={() => {
              setCancellationReason("");
              setConfirming(true);
            }}
            className={`rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20 ${ring}`}
          >
            {status === "pending" ? "Cancel booking" : "Request cancellation"}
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

      {confirming && canCancelOrRequest && (
        <ConfirmDialog
          tone="danger"
          icon="calendar"
          title={status === "pending" ? "Cancel booking?" : "Request cancellation?"}
          confirmLabel={
            busy
              ? status === "pending"
                ? "Cancelling…"
                : "Sending request…"
              : status === "pending"
                ? "Cancel booking"
                : "Send request"
          }
          confirmDisabled={
            busy ||
            (status !== "pending" &&
              !isCancellationReasonValid(
                cancellationReason,
                cancellationReasonDetails,
              ))
          }
          cancelLabel="Keep booking"
          onConfirm={() => void submitCancellation()}
          onCancel={() => {
            setConfirming(false);
            setCancellationReason("");
            setCancellationReasonDetails("");
          }}
        >
          <p>
            {status === "pending"
              ? "This pending booking will be cancelled immediately."
              : "Your confirmed booking stays active until the studio reviews your request."}
          </p>
          {status !== "pending" && (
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
          {status !== "pending" && cancellationReason === "Other" && (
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

      {previewImage && (
        <ImageZoomModal
          src={previewImage.src}
          alt={previewImage.title}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </li>
  );
}