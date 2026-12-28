import type { Booking } from "@/interfaces/booking";
import type { Review } from "@/types/review";
import { useState } from "react";
import ReviewForm from "../../components/layout/form/review/review-form";
import { formatDate, todayISO, shortDate } from "@/utils/date";
import { STATUSWOUTLABEL } from "@/utils/booking";
import { ring, soft } from "@/utils/tokens";
import { Star, Hourglass } from "lucide-react";
import { serviceNames } from "@/utils/booking";

export default function BookingRow({ booking, userId, review, onCancel, onReviewed }: {
  booking: Booking;
  userId: string;
  review?: Review;
  onCancel: (id: string) => Promise<void>;
  onReviewed: () => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { status, date, time } = booking;
  const { badge, Icon } = STATUSWOUTLABEL[status] ?? { badge: "bg-white/5 text-gray-300 border-white/10", Icon: Hourglass };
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