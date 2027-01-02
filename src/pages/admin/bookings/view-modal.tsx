import { useState } from "react";
import { XCircle } from "lucide-react";
import Modal from "../../../components/ui/modal"
import ImagePreviewModal from "@/components/image-preview-modal";
import type { Booking } from "@/interfaces/booking";
import type { BookingWithIg, BookingStatus } from "@/types/booking";
import { formatFullDate } from "@/utils/date";
import { ring, statusTone } from "@/utils/tokens";
import { Spinner } from "@/components/ui";
import { formatCancellationReason } from "@/utils/booking-cancellation";

interface BookingViewModalProps {
  booking: Booking;
  isSaving: boolean;
  onClose: () => void;
  onQuickStatus: (b: Booking, status: BookingStatus) => void;
  onResolveCancellation: (b: Booking, approve: boolean) => void;
}


export default function BookingViewModal({
  booking,
  isSaving,
  onClose,
  onQuickStatus,
  onResolveCancellation,
}: BookingViewModalProps) {
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    title: string;
  } | null>(null);

  return (
    <>
    <Modal label="Booking details" size="max-w-2xl" onClose={onClose}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Booking details</h2>
        <XCircle className ={`text-white hover:text-white/70 transition-all duration-300`} onClick={onClose} />
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/5 bg-black/40 p-3">
            <p className="mb-1 text-xs text-gray-500">Client</p>
            <p className="text-sm font-bold text-white">
              {booking.user?.full_name || "Unknown"}
            </p>
            {(booking as BookingWithIg).ig_username && (
              <a
                href={`https://instagram.com/${(booking as BookingWithIg).ig_username!.replace(/^@+/, "")}`}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#FF007F] hover:underline"
              >
                @{(booking as BookingWithIg).ig_username!.replace(/^@+/, "")}
              </a>
            )}
          </div>
          <div className="rounded-xl border border-white/5 bg-black/40 p-3">
            <p className="mb-1 text-xs text-gray-500">Date & time</p>
            <p className="text-sm font-bold text-white">
              {formatFullDate(booking.date)} at {booking.time}
            </p>
            <p
              className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusTone(booking.status)}`}
            >
              {booking.status}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs text-gray-500">Booked services</p>
          <ul className="space-y-2">
            {booking.booking_services.map((item, i) => {
              const src =
                item.design?.image_url || item.custom_image_url || null;
              return (
                <li
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/5 p-3"
                >
                  {src ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          src,
                          title:
                            item.design?.title ??
                            (item.custom_image_url
                              ? "Custom inspiration"
                              : "Booking design"),
                        })
                      }
                      aria-label="View booking image"
                      className={`shrink-0 overflow-hidden rounded-lg ${ring}`}
                    >
                      <img
                        src={src}
                        alt=""
                        className="h-20 w-16 object-cover"
                      />
                    </button>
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
                    <p className="font-bold text-white">{item.service?.name}</p>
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

        {booking.notes && (
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3">
            <p className="mb-1 text-xs font-semibold text-yellow-400">
              Client notes
            </p>
            <p className="break-words text-sm text-yellow-100/80">
              {booking.notes}
            </p>
          </div>
        )}
        {booking.cancellation_requested_at && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
            <p className="mb-1 text-xs font-semibold text-amber-300">
              Cancellation requested
            </p>
            <p className="text-sm text-amber-100/80">
              Requested{" "}
              {new Date(booking.cancellation_requested_at).toLocaleString()}
            </p>
            <p className="mt-2 text-sm text-amber-100/80">
              Reason:{" "}
              {formatCancellationReason(
                booking.cancellation_reason,
                booking.cancellation_reason_details,
              )}
            </p>
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button
                onClick={() => onResolveCancellation(booking, false)}
                disabled={isSaving}
                className={`rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-50 ${ring}`}
              >
                Decline request
              </button>
              <button
                onClick={() => onResolveCancellation(booking, true)}
                disabled={isSaving}
                className={`rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-50 ${ring}`}
              >
                {isSaving ? <Spinner /> : "Approve cancellation"}
              </button>
            </div>
          </div>
        )}
      </div>

      {!booking.cancellation_requested_at &&
        (booking.status === "pending" || booking.status === "confirmed") && (
        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
          <button
            onClick={() => onQuickStatus(booking, "cancelled")}
            disabled={isSaving}
            className={`grow rounded-xl bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50 sm:grow-0 ${ring}`}
          >
            {booking.status === "pending" ? "Decline" : "Cancel booking"}
          </button>
          <button
            onClick={() =>
              onQuickStatus(
                booking,
                booking.status === "pending" ? "confirmed" : "completed",
              )
            }
            disabled={isSaving}
            className={`inline-flex grow items-center justify-center gap-2 rounded-xl bg-[#FF007F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff1a8c] disabled:opacity-50 sm:grow-0 ${ring}`}
          >
            {isSaving && <Spinner />}
            {booking.status === "pending" ? "Confirm" : "Mark completed"}
          </button>
        </div>
      )}
    </Modal>
    {previewImage && (
      <ImagePreviewModal
        src={previewImage.src}
        alt={previewImage.title}
        onClose={() => setPreviewImage(null)}
      />
    )}
    </>
  );
}

